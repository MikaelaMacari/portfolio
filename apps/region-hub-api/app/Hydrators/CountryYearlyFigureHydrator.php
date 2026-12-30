<?php

namespace App\Hydrators;

use App\Models\CountryYearlyFigure;

class CountryYearlyFigureHydrator
{
    public function hydrate(
        CountryYearlyFigure $figure,
        int $year,
        ?int $population,
        ?float $gdpPerCapita,
    ): CountryYearlyFigure {
        return $figure->fill([
            'year' => $year,
            'population' => $population,
            'gdp_per_capita' => $gdpPerCapita === null ? null : round($gdpPerCapita, 2),
        ]);
    }
}
