<?php

use App\Models\Country;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Sleep;

uses(RefreshDatabase::class);

function wikipediaResponse(array $pages, array $redirects = []): array
{
    return ['query' => ['redirects' => $redirects, 'pages' => $pages]];
}

function wikipediaPage(string $title, string $text): array
{
    return ['title' => $title, 'extract' => $text, 'fullurl' => "https://en.wikipedia.org/wiki/{$title}"];
}

beforeEach(function () {
    Http::preventStrayRequests();
    Sleep::fake();
});

it('saves the introduction without pronunciation brackets', function () {
    $country = Country::factory()->create(['name' => 'Lesotho', 'iso2_code' => 'LS']);
    Http::fake(['*' => Http::response(wikipediaResponse([wikipediaPage(
        'Lesotho',
        "Lesotho (  lih-SOO-too; Sotho: [lɪˈsʊːtʰʊ]), officially the Kingdom of Lesotho (LS), is a country ().\n\n\nIts capital is Maseru.",
    )]))]);

    $this->artisan('countries:import-descriptions')->assertSuccessful();

    expect($country->refresh()->description)
        ->toBe("Lesotho, officially the Kingdom of Lesotho (LS), is a country.\nIts capital is Maseru.")
        ->and($country->description_url)->toBe('https://en.wikipedia.org/wiki/Lesotho');
});

it('asks for the listed title and follows redirects', function () {
    $georgia = Country::factory()->create(['name' => 'Georgia', 'iso2_code' => 'GE']);
    $macao = Country::factory()->create(['name' => 'Macao', 'iso2_code' => 'MO']);
    Http::fake(['*' => Http::response(wikipediaResponse(
        [wikipediaPage('Georgia (country)', 'A country.'), wikipediaPage('Macau', 'A region.')],
        [['from' => 'Macao', 'to' => 'Macau']],
    ))]);

    $this->artisan('countries:import-descriptions')->assertSuccessful();

    expect($georgia->refresh()->description)->toBe('A country.')
        ->and($macao->refresh()->description)->toBe('A region.');
    Http::assertSent(fn ($request) => str_contains(urldecode($request->url()), 'titles=Georgia (country)|Macao'));
});

it('reports countries without a page and keeps their saved text', function () {
    $country = Country::factory()->create(['name' => 'Atlantis', 'iso2_code' => 'ZZ', 'description' => 'Saved.']);
    Http::fake(['*' => Http::response(wikipediaResponse([['title' => 'Atlantis', 'missing' => true]]))]);

    $this->artisan('countries:import-descriptions')
        ->expectsOutputToContain('No page for: ZZ')
        ->assertSuccessful();

    expect($country->refresh()->description)->toBe('Saved.');
});

it('asks for twenty countries at a time and pauses between requests', function () {
    foreach (range('A', 'U') as $letter) {
        Country::factory()->create(['name' => "Country {$letter}", 'iso2_code' => "Q{$letter}"]);
    }
    Http::fake(['*' => Http::response(wikipediaResponse([wikipediaPage('Country U', 'The last one.')]))]);

    $this->artisan('countries:import-descriptions')
        ->expectsOutputToContain('Imported 1 descriptions')
        ->assertSuccessful();

    Http::assertSentCount(2);
    Sleep::assertSlept(fn ($duration) => (int) $duration->totalSeconds === 2);
});

it('waits as long as Wikipedia asks before trying again', function () {
    Country::factory()->create(['name' => 'Kenya', 'iso2_code' => 'KE']);
    Http::fake(['*' => Http::sequence()
        ->push(status: 429, headers: ['Retry-After' => '16'])
        ->push(wikipediaResponse([wikipediaPage('Kenya', 'A country.')]))]);

    $this->artisan('countries:import-descriptions')->assertSuccessful();

    Sleep::assertSlept(fn ($duration) => (int) $duration->totalSeconds === 16);
    Http::assertSentCount(2);
});

it('fails at once when Wikipedia asks for a long wait', function () {
    Country::factory()->create(['name' => 'Kenya', 'iso2_code' => 'KE']);
    Http::fake(['*' => Http::response(status: 429, headers: ['Retry-After' => '3600'])]);

    $this->artisan('countries:import-descriptions')
        ->expectsOutputToContain('Import failed')
        ->assertFailed();

    Sleep::assertNeverSlept();
    Http::assertSentCount(1);
});

it('treats redirects that point at each other as a missing page', function () {
    Country::factory()->create(['name' => 'Kenya', 'iso2_code' => 'KE']);
    Http::fake(['*' => Http::response(wikipediaResponse(
        [['title' => 'Other', 'missing' => true]],
        [['from' => 'Kenya', 'to' => 'Other'], ['from' => 'Other', 'to' => 'Kenya']],
    ))]);

    $this->artisan('countries:import-descriptions')
        ->expectsOutputToContain('No page for: KE')
        ->assertSuccessful();
});

it('says which project is asking', function () {
    Country::factory()->create(['name' => 'Kenya', 'iso2_code' => 'KE']);
    Http::fake(['*' => Http::response(wikipediaResponse([wikipediaPage('Kenya', 'A country.')]))]);

    $this->artisan('countries:import-descriptions')->assertSuccessful();

    Http::assertSent(fn ($request) => str_contains($request->header('User-Agent')[0], 'github.com'));
});

it('fails with a message when Wikipedia stays unavailable', function () {
    Country::factory()->create(['name' => 'Kenya', 'iso2_code' => 'KE']);
    Http::fake(['*' => Http::response(status: 503)]);

    $this->artisan('countries:import-descriptions')
        ->expectsOutputToContain('Import failed')
        ->assertFailed();
});
