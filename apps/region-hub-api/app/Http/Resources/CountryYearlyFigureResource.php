<?php

namespace App\Http\Resources;

use App\Models\CountryYearlyFigure;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class CountryYearlyFigureResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $figure = $this->figure();

        return [
            'year' => $figure->year,
            'population' => $figure->population,
            'gdpPerCapita' => $figure->gdp_per_capita === null ? null : (float) $figure->gdp_per_capita,
        ];
    }

    private function figure(): CountryYearlyFigure
    {
        return $this->resource;
    }
}
