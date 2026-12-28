<?php

namespace App\Http\Controllers;

use App\Http\Resources\CountryResource;
use App\Http\Resources\RegionResource;
use App\Models\Country;
use App\Models\Region;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class CountryController extends Controller
{
    public function index(): AnonymousResourceCollection
    {
        $regions = Region::query()
            ->with(['countries' => fn ($query) => $query->orderBy('name')])
            ->orderBy('name')
            ->get();

        return RegionResource::collection($regions);
    }

    public function show(Country $country): CountryResource
    {
        return new CountryResource($country->load('region'));
    }
}
