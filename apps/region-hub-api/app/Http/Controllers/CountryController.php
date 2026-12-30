<?php

namespace App\Http\Controllers;

use App\Http\Resources\CountryDetailResource;
use App\Http\Resources\CountryResource;
use App\Models\Country;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class CountryController extends Controller
{
    public function index(): AnonymousResourceCollection
    {
        $countries = Country::query()->with('region')->orderBy('name')->get();

        return CountryResource::collection($countries);
    }

    public function show(Country $country): CountryDetailResource
    {
        return new CountryDetailResource($country->load([
            'region',
            'yearlyFigures' => fn (HasMany $figures) => $figures->orderBy('year'),
        ]));
    }
}
