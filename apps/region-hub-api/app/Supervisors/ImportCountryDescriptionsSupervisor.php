<?php

namespace App\Supervisors;

use App\Hydrators\CountryDescriptionHydrator;
use App\Models\Country;
use App\Services\Wikipedia\WikipediaClient;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Sleep;

class ImportCountryDescriptionsSupervisor
{
    private const SECONDS_BETWEEN_REQUESTS = 2;

    public function __construct(
        private readonly WikipediaClient $wikipedia,
        private readonly CountryDescriptionHydrator $descriptionHydrator,
    ) {}

    public function handle(): array
    {
        $titleOverrides = File::json(database_path('data/countries.json'))['wikipediaTitles'];
        $batches = Country::query()->orderBy('name')->get()->chunk(WikipediaClient::TITLES_PER_REQUEST);
        $missingCodes = [];
        $importedCount = 0;

        foreach ($batches->values() as $index => $countries) {
            if ($index > 0) {
                Sleep::for(self::SECONDS_BETWEEN_REQUESTS)->seconds();
            }

            $titles = $countries->mapWithKeys(fn (Country $country) => [
                $country->iso2_code => $titleOverrides[$country->iso2_code] ?? $country->name,
            ]);
            $introductions = $this->wikipedia->fetchIntroductions($titles->values()->all());

            foreach ($countries as $country) {
                $introduction = $introductions[$titles[$country->iso2_code]] ?? null;

                if ($introduction === null) {
                    $missingCodes[] = $country->iso2_code;

                    continue;
                }

                $this->descriptionHydrator
                    ->hydrate($country, $introduction['text'], $introduction['url'])
                    ->save();
                $importedCount++;
            }
        }

        return ['importedCount' => $importedCount, 'missingCodes' => $missingCodes];
    }
}
