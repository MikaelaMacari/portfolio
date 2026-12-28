<?php

use App\Models\Country;
use App\Models\Region;
use Illuminate\Database\QueryException;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Str;

uses(RefreshDatabase::class);

it('belongs to a region that lists its countries', function () {
    $region = Region::factory()->create();
    $country = Country::factory()->for($region)->create();

    expect(Str::isUuid($country->id, 7))->toBeTrue()
        ->and($country->region->is($region))->toBeTrue()
        ->and($region->countries)->toHaveCount(1);
});

it('rejects a second country with the same ISO code', function () {
    Country::factory()->create(['iso2_code' => 'MD']);

    Country::factory()->create(['iso2_code' => 'MD']);
})->throws(QueryException::class);

it('keeps a region that still has countries', function () {
    $country = Country::factory()->create();

    $country->region->delete();
})->throws(QueryException::class);
