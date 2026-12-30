<?php

use App\Models\Country;
use App\Models\Region;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

it('lists every country in alphabetical order with its region and figures', function () {
    $africa = Region::factory()->create(['name' => 'Africa', 'slug' => 'africa']);
    Country::factory()->for($africa)->create(['name' => 'Kenya', 'slug' => 'kenya', 'iso2_code' => 'KE', 'is_popular' => true, 'population' => 57532493]);
    Country::factory()->for($africa)->create(['name' => 'Chad', 'slug' => 'chad', 'iso2_code' => 'TD']);

    $this->getJson('/api/countries')
        ->assertOk()
        ->assertJsonPath('data.*.name', ['Chad', 'Kenya'])
        ->assertJsonPath('data.1', [
            'code' => 'KE',
            'slug' => 'kenya',
            'name' => 'Kenya',
            'flagUrl' => '/region-intelligence/media/flags/ke.webp',
            'mapUrl' => '/region-intelligence/media/maps/ke.svg',
            'isPopular' => true,
            'region' => ['slug' => 'africa', 'name' => 'Africa'],
            'capitalCity' => null,
            'incomeLevel' => null,
            'population' => 57532493,
            'gdpPerCapita' => null,
        ]);
});

it('returns one country with its region and figures', function () {
    $europe = Region::factory()->create(['name' => 'Europe', 'slug' => 'europe']);
    $moldova = Country::factory()->for($europe)->create([
        'name' => 'Moldova',
        'slug' => 'moldova',
        'iso2_code' => 'MD',
        'capital_city' => 'Chisinau',
        'income_level' => 'Upper middle income',
        'population' => 2377108,
        'gdp_per_capita' => 8561.58,
        'description' => "A country.\nIts capital is Chisinau.",
        'description_url' => 'https://en.wikipedia.org/wiki/Moldova',
    ]);
    $moldova->yearlyFigures()->create(['year' => 2025, 'population' => 2377108]);
    $moldova->yearlyFigures()->create(['year' => 2005, 'population' => 2900000, 'gdp_per_capita' => 1050.5]);

    $this->getJson('/api/countries/moldova')
        ->assertOk()
        ->assertExactJson(['data' => [
            'code' => 'MD',
            'slug' => 'moldova',
            'name' => 'Moldova',
            'flagUrl' => '/region-intelligence/media/flags/md.webp',
            'mapUrl' => '/region-intelligence/media/maps/md.svg',
            'isPopular' => false,
            'region' => ['slug' => 'europe', 'name' => 'Europe'],
            'capitalCity' => 'Chisinau',
            'incomeLevel' => 'Upper middle income',
            'population' => 2377108,
            'gdpPerCapita' => 8561.58,
            'description' => "A country.\nIts capital is Chisinau.",
            'descriptionUrl' => 'https://en.wikipedia.org/wiki/Moldova',
            'history' => [
                ['year' => 2005, 'population' => 2900000, 'gdpPerCapita' => 1050.5],
                ['year' => 2025, 'population' => 2377108, 'gdpPerCapita' => null],
            ],
        ]]);
});

it('gives a map but no flag for a country without one', function () {
    Country::factory()->create(['slug' => 'channel-islands', 'iso2_code' => 'JG']);

    $this->getJson('/api/countries/channel-islands')
        ->assertOk()
        ->assertJsonPath('data.flagUrl', null)
        ->assertJsonPath('data.mapUrl', '/region-intelligence/media/maps/jg.svg')
        ->assertJsonPath('data.description', null)
        ->assertJsonPath('data.descriptionUrl', null)
        ->assertJsonPath('data.history', []);
});

it('gives no address for files that do not exist', function () {
    Country::factory()->create(['slug' => 'atlantis', 'iso2_code' => 'ZZ']);

    $this->getJson('/api/countries/atlantis')
        ->assertOk()
        ->assertJsonPath('data.flagUrl', null)
        ->assertJsonPath('data.mapUrl', null);
});

it('has a map and a flag for every listed country', function () {
    $data = json_decode(file_get_contents(database_path('data/countries.json')), true);
    $codes = collect($data['regions'])->flatten()->map(fn (string $code) => strtolower($code));

    expect($codes->reject(fn (string $code) => is_file(public_path("media/maps/{$code}.svg")))->values()->all())->toBe([])
        ->and($codes->reject(fn (string $code) => is_file(public_path("media/flags/{$code}.webp")))->values()->all())->toBe(['jg']);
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
