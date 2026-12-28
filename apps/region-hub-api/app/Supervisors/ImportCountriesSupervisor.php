<?php

namespace App\Supervisors;

use App\Hydrators\CountryHydrator;
use App\Models\Country;
use App\Models\Region;
use App\Services\WorldBank\WorldBankClient;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Str;

class ImportCountriesSupervisor
{
    public function __construct(
        private readonly WorldBankClient $worldBank,
        private readonly CountryHydrator $countryHydrator,
    ) {}

    public function handle(): array
    {
        $countries = $this->worldBank->fetchCountries();
        $population = $this->worldBank->fetchLatestIndicator('SP.POP.TOTL');
        $gdpPerCapita = $this->worldBank->fetchLatestIndicator('NY.GDP.PCAP.CD');
        $data = File::json(database_path('data/countries.json'));
        $continents = $this->mapContinentsByCode($data['continents']);
        $skippedCodes = [];
        $importedCount = 0;

        DB::transaction(function () use ($countries, $population, $gdpPerCapita, $data, $continents, &$skippedCodes, &$importedCount) {
            foreach ($countries as $row) {
                $code = $row['iso2Code'];

                if (! isset($continents[$code])) {
                    $skippedCodes[] = $code;

                    continue;
                }

                $region = Region::query()->firstOrCreate(
                    ['slug' => Str::slug($continents[$code])],
                    ['name' => $continents[$code]],
                );
                $country = $this->countryHydrator->hydrate(
                    Country::query()->firstOrNew(['iso2_code' => $code]),
                    $row,
                    name: $data['names'][$code] ?? $row['name'],
                    population: $population[$row['id']] ?? null,
                    gdpPerCapita: $gdpPerCapita[$row['id']] ?? null,
                    isPopular: in_array($code, $data['popular'], true),
                );
                $country->region()->associate($region);
                $country->save();
                $importedCount++;
            }
        });

        return ['importedCount' => $importedCount, 'skippedCodes' => $skippedCodes];
    }

    private function mapContinentsByCode(array $continents): array
    {
        $continentsByCode = [];

        foreach ($continents as $continent => $codes) {
            $continentsByCode += array_fill_keys($codes, $continent);
        }

        return $continentsByCode;
    }
}
