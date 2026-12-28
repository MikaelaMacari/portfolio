<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;

class CountryResource extends CountrySummaryResource
{
    public function toArray(Request $request): array
    {
        $country = $this->country();

        return [
            ...parent::toArray($request),
            'continent' => $country->region->only(['slug', 'name']),
            'capitalCity' => $country->capital_city,
            'incomeLevel' => $country->income_level,
            'population' => $country->population,
            'gdpPerCapita' => $country->gdp_per_capita === null ? null : (float) $country->gdp_per_capita,
        ];
    }
}
