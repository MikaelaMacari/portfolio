<?php

namespace App\Http\Resources;

use App\Models\Region;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ContinentResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $region = $this->region();

        return [
            'slug' => $region->slug,
            'name' => $region->name,
            'countries' => CountrySummaryResource::collection($region->countries),
        ];
    }

    private function region(): Region
    {
        return $this->resource;
    }
}
