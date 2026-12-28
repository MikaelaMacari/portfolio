<?php

namespace App\Console\Commands;

use App\Actions\ImportCountries;
use Illuminate\Console\Command;
use Illuminate\Http\Client\HttpClientException;
use RuntimeException;

class ImportCountriesCommand extends Command
{
    protected $signature = 'countries:import';

    protected $description = 'Import countries from the World Bank';

    public function handle(ImportCountries $importCountries): int
    {
        try {
            $result = $importCountries->handle();
        } catch (HttpClientException|RuntimeException $exception) {
            report($exception);
            $this->error("Import failed: {$exception->getMessage()}");

            return self::FAILURE;
        }

        $this->info("Imported {$result['importedCount']} countries");

        if ($result['skippedCodes'] !== []) {
            $this->warn('No continent for: '.implode(', ', $result['skippedCodes']));
        }

        return self::SUCCESS;
    }
}
