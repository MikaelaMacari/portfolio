<?php

namespace App\Http\Resources;

use App\Models\Country;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Str;

class CountryResource extends JsonResource
{
    private const FLAG_URL = 'https://flagcdn.com';

    private const CODES_WITHOUT_FLAG = ['JG'];

    public function toArray(Request $request): array
    {
        $country = $this->country();

        return [
            'code' => $country->iso2_code,
            'slug' => $country->slug,
            'name' => $country->name,
            'flagUrl' => $this->flagUrl(),
            'isPopular' => $country->is_popular,
            'region' => $country->region->only(['slug', 'name']),
            'capitalCity' => $country->capital_city,
            'incomeLevel' => $country->income_level,
            'population' => $country->population,
            'gdpPerCapita' => $country->gdp_per_capita === null ? null : (float) $country->gdp_per_capita,
        ];
    }

    private function country(): Country
    {
        return $this->resource;
    }

    private function flagUrl(): ?string
    {
        $code = $this->country()->iso2_code;

        if (in_array($code, self::CODES_WITHOUT_FLAG, true)) {
            return null;
        }

        return self::FLAG_URL.'/'.Str::lower($code).'.svg';
    }
}
