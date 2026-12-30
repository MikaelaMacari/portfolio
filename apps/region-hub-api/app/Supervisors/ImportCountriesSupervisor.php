<?php

namespace App\Supervisors;

use App\Hydrators\CountryHydrator;
use App\Hydrators\CountryYearlyFigureHydrator;
use App\Models\Country;
use App\Models\CountryYearlyFigure;
use App\Models\Region;
use App\Services\WorldBank\WorldBankClient;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Str;

class ImportCountriesSupervisor
{
    private const POPULATION_INDICATOR = 'SP.POP.TOTL';

    private const GDP_PER_CAPITA_INDICATOR = 'NY.GDP.PCAP.CD';

    private const FIRST_HISTORY_YEAR = 2005;

    public function __construct(
        private readonly WorldBankClient $worldBank,
        private readonly CountryHydrator $countryHydrator,
        private readonly CountryYearlyFigureHydrator $yearlyFigureHydrator,
    ) {}

    public function handle(): array
    {
        $countries = $this->worldBank->fetchCountries();
        $population = $this->worldBank->fetchLatestIndicator(self::POPULATION_INDICATOR);
        $gdpPerCapita = $this->worldBank->fetchLatestIndicator(self::GDP_PER_CAPITA_INDICATOR);
        $populationHistory = $this->worldBank->fetchIndicatorHistory(self::POPULATION_INDICATOR, self::FIRST_HISTORY_YEAR);
        $gdpPerCapitaHistory = $this->worldBank->fetchIndicatorHistory(self::GDP_PER_CAPITA_INDICATOR, self::FIRST_HISTORY_YEAR);
        $data = File::json(database_path('data/countries.json'));
        $regions = $this->mapRegionsByCode($data['regions']);
        $skippedCodes = [];
        $importedCount = 0;

        DB::transaction(function () use ($countries, $population, $gdpPerCapita, $populationHistory, $gdpPerCapitaHistory, $data, $regions, &$skippedCodes, &$importedCount) {
            foreach ($countries as $row) {
                $code = $row['iso2Code'];

                if (! isset($regions[$code])) {
                    $skippedCodes[] = $code;

                    continue;
                }

                $region = Region::query()->firstOrCreate(
                    ['slug' => Str::slug($regions[$code])],
                    ['name' => $regions[$code]],
                );
                $country = $this->countryHydrator->hydrate(
                    Country::query()->firstOrNew(['iso2_code' => $code]),
                    $row,
                    name: $data['names'][$code] ?? $row['name'],
                    capitalCity: $data['capitals'][$code] ?? ($row['capitalCity'] ?: null),
                    population: $population[$row['id']] ?? null,
                    gdpPerCapita: $gdpPerCapita[$row['id']] ?? null,
                    isPopular: in_array($code, $data['popular'], true),
                );
                $country->region()->associate($region);
                $country->save();
                $this->saveYearlyFigures(
                    $country,
                    $populationHistory[$row['id']] ?? [],
                    $gdpPerCapitaHistory[$row['id']] ?? [],
                );
                $importedCount++;
            }
        });

        return ['importedCount' => $importedCount, 'skippedCodes' => $skippedCodes];
    }

    private function saveYearlyFigures(Country $country, array $population, array $gdpPerCapita): void
    {
        $savedFigures = CountryYearlyFigure::query()
            ->where('country_id', $country->id)
            ->get()
            ->keyBy('year');

        $years = array_keys($population + $gdpPerCapita);

        foreach ($years as $year) {
            $figure = $this->yearlyFigureHydrator->hydrate(
                $savedFigures->get($year) ?? new CountryYearlyFigure(['country_id' => $country->id]),
                $year,
                population: $population[$year] ?? null,
                gdpPerCapita: $gdpPerCapita[$year] ?? null,
            );
            $figure->save();
        }

        if ($years !== []) {
            $country->yearlyFigures()->whereNotIn('year', $years)->delete();
        }
    }

    private function mapRegionsByCode(array $regions): array
    {
        $regionsByCode = [];

        foreach ($regions as $region => $codes) {
            $regionsByCode += array_fill_keys($codes, $region);
        }

        return $regionsByCode;
    }
}
