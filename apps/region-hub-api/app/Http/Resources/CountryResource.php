<?php

namespace App\Http\Resources;

use App\Models\Country;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Str;

class CountryResource extends JsonResource
{
    private const FLAG_PATH = 'flags/%s.webp';

    private const MAP_PATH = 'maps/%s.svg';

    public function toArray(Request $request): array
    {
        $country = $this->country();

        return [
            'code' => $country->iso2_code,
            'slug' => $country->slug,
            'name' => $country->name,
            'flagUrl' => $this->mediaUrl(self::FLAG_PATH),
            'mapUrl' => $this->mediaUrl(self::MAP_PATH),
            'isPopular' => $country->is_popular,
            'region' => $country->region->only(['slug', 'name']),
            'capitalCity' => $country->capital_city,
            'incomeLevel' => $country->income_level,
            'population' => $country->population,
            'gdpPerCapita' => $country->gdp_per_capita === null ? null : (float) $country->gdp_per_capita,
        ];
    }

    protected function country(): Country
    {
        return $this->resource;
    }

    private function mediaUrl(string $pathPattern): ?string
    {
        $path = sprintf($pathPattern, Str::lower($this->country()->iso2_code));

        if (! is_file(public_path("media/{$path}"))) {
            return null;
        }

        return config('media.url')."/{$path}";
    }
}
