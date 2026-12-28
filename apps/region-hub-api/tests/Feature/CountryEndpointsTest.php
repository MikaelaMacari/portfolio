<?php

use App\Models\Country;
use App\Models\Region;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

it('lists countries grouped by continent in alphabetical order', function () {
    $europe = Region::factory()->create(['name' => 'Europe', 'slug' => 'europe']);
    $africa = Region::factory()->create(['name' => 'Africa', 'slug' => 'africa']);
    Country::factory()->for($europe)->create(['name' => 'Moldova', 'slug' => 'moldova', 'iso2_code' => 'MD']);
    Country::factory()->for($africa)->create(['name' => 'Kenya', 'slug' => 'kenya', 'iso2_code' => 'KE', 'is_popular' => true]);
    Country::factory()->for($africa)->create(['name' => 'Chad', 'slug' => 'chad', 'iso2_code' => 'TD']);

    $this->getJson('/api/countries')
        ->assertOk()
        ->assertJsonPath('data.*.name', ['Africa', 'Europe'])
        ->assertJsonPath('data.0.countries.*.name', ['Chad', 'Kenya'])
        ->assertJsonPath('data.0.countries.1', [
            'code' => 'KE',
            'slug' => 'kenya',
            'name' => 'Kenya',
            'flagUrl' => 'https://flagcdn.com/ke.svg',
            'isPopular' => true,
        ]);
});

it('returns one country with its continent and figures', function () {
    $europe = Region::factory()->create(['name' => 'Europe', 'slug' => 'europe']);
    Country::factory()->for($europe)->create([
        'name' => 'Moldova',
        'slug' => 'moldova',
        'iso2_code' => 'MD',
        'capital_city' => 'Chisinau',
        'income_level' => 'Upper middle income',
        'population' => 2377108,
        'gdp_per_capita' => 8561.58,
    ]);

    $this->getJson('/api/countries/moldova')
        ->assertOk()
        ->assertExactJson(['data' => [
            'code' => 'MD',
            'slug' => 'moldova',
            'name' => 'Moldova',
            'flagUrl' => 'https://flagcdn.com/md.svg',
            'isPopular' => false,
            'continent' => ['slug' => 'europe', 'name' => 'Europe'],
            'capitalCity' => 'Chisinau',
            'incomeLevel' => 'Upper middle income',
            'population' => 2377108,
            'gdpPerCapita' => 8561.58,
        ]]);
});

it('gives no flag for a country without one', function () {
    Country::factory()->create(['slug' => 'channel-islands', 'iso2_code' => 'JG']);

    $this->getJson('/api/countries/channel-islands')
        ->assertOk()
        ->assertJsonPath('data.flagUrl', null);
});

it('responds with 404 for an unknown country', function () {
    $response = $this->getJson('/api/countries/atlantis')
        ->assertNotFound()
        ->assertExactJson(['message' => 'Country not found']);

    expect($response->headers->get('Cache-Control'))->not->toContain('public');
});

it('lets browsers cache countries and revalidate them', function () {
    Country::factory()->create();

    $response = $this->getJson('/api/countries')->assertOk();

    expect($response->headers->get('Cache-Control'))->toContain('public')->toContain('max-age=3600');

    $this->getJson('/api/countries', ['If-None-Match' => $response->headers->get('ETag')])
        ->assertStatus(304);
});
