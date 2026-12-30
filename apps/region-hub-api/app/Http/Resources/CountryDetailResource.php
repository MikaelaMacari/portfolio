<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;

class CountryDetailResource extends CountryResource
{
    public function toArray(Request $request): array
    {
        $country = $this->country();

        return [
            ...parent::toArray($request),
            'description' => $country->description,
            'descriptionUrl' => $country->description_url,
            'history' => CountryYearlyFigureResource::collection($country->yearlyFigures),
        ];
    }
}
