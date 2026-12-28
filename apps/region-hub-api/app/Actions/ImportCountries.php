<?php

namespace App\Actions;

use App\Models\Country;
use App\Models\Region;
use App\Services\WorldBank\WorldBankClient;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Str;

class ImportCountries
{
    public function __construct(private readonly WorldBankClient $worldBank) {}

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

                $name = $data['names'][$code] ?? $row['name'];
                $region = Region::query()->firstOrCreate(
                    ['slug' => Str::slug($continents[$code])],
                    ['name' => $continents[$code]],
                );

                Country::query()->updateOrCreate(['iso2_code' => $code], [
                    'region_id' => $region->id,
                    'iso3_code' => $row['id'],
                    'slug' => Str::slug($name),
                    'name' => $name,
                    'capital_city' => $row['capitalCity'] ?: null,
                    'income_level' => $row['incomeLevel']['value'] === 'Not classified' ? null : $row['incomeLevel']['value'],
                    'population' => $population[$row['id']] ?? null,
                    'gdp_per_capita' => isset($gdpPerCapita[$row['id']]) ? round($gdpPerCapita[$row['id']], 2) : null,
                    'is_popular' => in_array($code, $data['popular'], true),
                ]);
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
