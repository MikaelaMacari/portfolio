<?php

use App\Models\Country;
use App\Models\Region;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\Factory;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Sleep;

uses(RefreshDatabase::class);

function worldBankCountry(string $iso2, string $iso3, string $name, string $regionId = 'SSF', string $income = 'Lower middle income', string $capital = ''): array
{
    return [
        'id' => $iso3,
        'iso2Code' => $iso2,
        'name' => $name,
        'region' => ['id' => $regionId],
        'incomeLevel' => ['value' => $income],
        'capitalCity' => $capital,
    ];
}

function worldBankPage(array $rows): array
{
    return [['page' => 1, 'pages' => 1], $rows];
}

function fakeWorldBank(array $countries, array $population = ['KEN' => 1], array $gdp = ['KEN' => 1]): void
{
    $toRows = fn (array $values) => collect($values)
        ->flatMap(fn ($value, $iso3) => collect(is_array($value) ? $value : [2024 => $value])
            ->map(fn ($yearValue, $year) => ['countryiso3code' => $iso3, 'date' => (string) $year, 'value' => $yearValue])
            ->values())
        ->all();

    Http::fake([
        '*/indicator/SP.POP.TOTL*' => Http::response(worldBankPage($toRows($population))),
        '*/indicator/NY.GDP.PCAP.CD*' => Http::response(worldBankPage($toRows($gdp))),
        '*/v2/country?*' => Http::response(worldBankPage($countries)),
    ]);
}

beforeEach(function () {
    Http::preventStrayRequests();
    Sleep::fake();
});

it('imports countries with their region and figures', function () {
    fakeWorldBank(
        [worldBankCountry('KE', 'KEN', 'Kenya'), worldBankCountry('EG', 'EGY', 'Egypt, Arab Rep.')],
        ['KEN' => 56432944],
        ['KEN' => 2206.1349],
    );

    $this->artisan('countries:import')->assertSuccessful();

    $kenya = Country::query()->where('iso2_code', 'KE')->sole();

    expect($kenya->region->name)->toBe('Africa')
        ->and($kenya->slug)->toBe('kenya')
        ->and($kenya->population)->toBe(56432944)
        ->and($kenya->gdp_per_capita)->toBe('2206.13')
        ->and($kenya->capital_city)->toBeNull()
        ->and($kenya->is_popular)->toBeTrue()
        ->and(Country::query()->where('iso2_code', 'EG')->sole()->name)->toBe('Egypt');
});

it('corrects outdated capital names and keeps the others', function () {
    fakeWorldBank([
        worldBankCountry('UA', 'UKR', 'Ukraine', capital: 'Kiev'),
        worldBankCountry('KE', 'KEN', 'Kenya', capital: 'Nairobi'),
    ]);

    $this->artisan('countries:import')->assertSuccessful();

    expect(Country::query()->orderBy('iso2_code')->pluck('capital_city', 'iso2_code')->all())
        ->toBe(['KE' => 'Nairobi', 'UA' => 'Kyiv']);
});

it('stores the yearly figures and skips years without any', function () {
    fakeWorldBank(
        [worldBankCountry('KE', 'KEN', 'Kenya')],
        ['KEN' => [2005 => 36000000, 2006 => null, 2007 => 38000000]],
        ['KEN' => [2005 => 520.4567, 2007 => null]],
    );

    $this->artisan('countries:import')->assertSuccessful();

    $figures = Country::query()->sole()->yearlyFigures()->orderBy('year')->get();

    expect($figures->map->only(['year', 'population', 'gdp_per_capita'])->all())->toBe([
        ['year' => 2005, 'population' => 36000000, 'gdp_per_capita' => '520.46'],
        ['year' => 2007, 'population' => 38000000, 'gdp_per_capita' => null],
    ]);
    Http::assertSent(fn ($request) => str_contains(urldecode($request->url()), 'date=2005:'.now()->year));
});

it('updates saved yearly figures instead of duplicating them', function () {
    fakeWorldBank([worldBankCountry('KE', 'KEN', 'Kenya')], ['KEN' => [2005 => 36000000]]);
    $this->artisan('countries:import')->assertSuccessful();

    Http::swap(new Factory);
    fakeWorldBank([worldBankCountry('KE', 'KEN', 'Kenya')], ['KEN' => [2005 => 36500000]]);
    $this->artisan('countries:import')->assertSuccessful();

    expect(Country::query()->sole()->yearlyFigures()->where('year', 2005)->sole()->population)->toBe(36500000);
});

it('removes saved years that World Bank no longer returns', function () {
    fakeWorldBank([worldBankCountry('KE', 'KEN', 'Kenya')], ['KEN' => [2005 => 36000000, 2006 => 37000000]], ['KEN' => [2006 => 500]]);
    $this->artisan('countries:import')->assertSuccessful();

    Http::swap(new Factory);
    fakeWorldBank([worldBankCountry('KE', 'KEN', 'Kenya')], ['KEN' => [2006 => 37000000]], ['KEN' => [2006 => 500]]);
    $this->artisan('countries:import')->assertSuccessful();

    expect(Country::query()->sole()->yearlyFigures()->pluck('year')->all())->toBe([2006]);
});

it('keeps saved years when World Bank returns no history for a country', function () {
    fakeWorldBank([worldBankCountry('KE', 'KEN', 'Kenya')], ['KEN' => [2005 => 36000000]], ['KEN' => [2005 => 500]]);
    $this->artisan('countries:import')->assertSuccessful();

    Http::swap(new Factory);
    fakeWorldBank([worldBankCountry('KE', 'KEN', 'Kenya')], ['EGY' => 1], ['EGY' => 1]);
    $this->artisan('countries:import')->assertSuccessful();

    expect(Country::query()->sole()->yearlyFigures()->pluck('year')->all())->toBe([2005]);
});

it('stores no income level for an unclassified country', function () {
    fakeWorldBank([worldBankCountry('KE', 'KEN', 'Kenya', income: 'Not classified')]);

    $this->artisan('countries:import')->assertSuccessful();

    expect(Country::query()->sole()->income_level)->toBeNull();
});

it('skips group entries and reports countries without a region', function () {
    fakeWorldBank([
        worldBankCountry('KE', 'KEN', 'Kenya'),
        worldBankCountry('1W', 'WLD', 'World', regionId: 'NA'),
        worldBankCountry('ZZ', 'ZZZ', 'Atlantis'),
    ]);

    $this->artisan('countries:import')
        ->expectsOutputToContain('No region for: ZZ')
        ->assertSuccessful();

    expect(Country::query()->pluck('iso2_code')->all())->toBe(['KE']);
});

it('updates existing countries instead of duplicating them', function () {
    fakeWorldBank([worldBankCountry('KE', 'KEN', 'Kenya', income: 'Low income')]);
    $this->artisan('countries:import')->assertSuccessful();

    Http::swap(new Factory);
    fakeWorldBank([worldBankCountry('KE', 'KEN', 'Kenya', income: 'Upper middle income')]);
    $this->artisan('countries:import')->assertSuccessful();

    expect(Country::query()->sole()->income_level)->toBe('Upper middle income')
        ->and(Region::query()->count())->toBe(1);
});

it('changes nothing when World Bank answers with an error message', function () {
    Http::fake(['*' => Http::response([['message' => [['value' => 'Invalid value']]]])]);

    $this->artisan('countries:import')->assertFailed();

    expect(Country::query()->count())->toBe(0);
});

it('changes nothing when World Bank is down', function () {
    Http::fake(['*' => Http::response(status: 500)]);

    $this->artisan('countries:import')
        ->expectsOutputToContain('Import failed')
        ->assertFailed();

    expect(Country::query()->count())->toBe(0);
    Http::assertSentCount(3);
});

it('does not retry a request that will fail again', function () {
    Http::fake(['*' => Http::response(status: 404)]);

    $this->artisan('countries:import')->assertFailed();

    Http::assertSentCount(1);
});

it('changes nothing when World Bank cannot be reached', function () {
    Http::fake(['*' => Http::failedConnection()]);

    $this->artisan('countries:import')
        ->expectsOutputToContain('Import failed')
        ->assertFailed();

    expect(Country::query()->count())->toBe(0);
});

it('keeps saved figures when an indicator comes back empty', function () {
    fakeWorldBank([worldBankCountry('KE', 'KEN', 'Kenya')], ['KEN' => 56432944], ['KEN' => 2206.13]);
    $this->artisan('countries:import')->assertSuccessful();

    Http::swap(new Factory);
    fakeWorldBank([worldBankCountry('KE', 'KEN', 'Kenya')], population: [], gdp: []);
    $this->artisan('countries:import')->assertFailed();

    expect(Country::query()->sole()->population)->toBe(56432944);
});

it('assigns every listed country to exactly one region', function () {
    $data = json_decode(file_get_contents(database_path('data/countries.json')), true);
    $codes = collect($data['regions'])->flatten();

    expect($codes->duplicates()->all())->toBe([])
        ->and($codes)->toHaveCount(217);
});
