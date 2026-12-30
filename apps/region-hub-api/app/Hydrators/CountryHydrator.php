<?php

namespace App\Hydrators;

use App\Models\Country;
use Illuminate\Support\Str;

class CountryHydrator
{
    private const UNCLASSIFIED_INCOME_LEVEL = 'Not classified';

    public function hydrate(
        Country $country,
        array $row,
        string $name,
        ?string $capitalCity,
        ?int $population,
        ?float $gdpPerCapita,
        bool $isPopular,
    ): Country {
        $incomeLevel = $row['incomeLevel']['value'];

        return $country->fill([
            'iso3_code' => $row['id'],
            'slug' => Str::slug($name),
            'name' => $name,
            'capital_city' => $capitalCity,
            'income_level' => $incomeLevel === self::UNCLASSIFIED_INCOME_LEVEL ? null : $incomeLevel,
            'population' => $population,
            'gdp_per_capita' => $gdpPerCapita === null ? null : round($gdpPerCapita, 2),
            'is_popular' => $isPopular,
        ]);
    }
}
