<?php

namespace App\Http\Controllers;

use App\Http\Resources\CountryResource;
use App\Models\Country;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class CountryController extends Controller
{
    public function index(): AnonymousResourceCollection
    {
        $countries = Country::query()->with('region')->orderBy('name')->get();

        return CountryResource::collection($countries);
    }

    public function show(Country $country): CountryResource
    {
        return new CountryResource($country->load('region'));
    }
}
