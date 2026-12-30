<?php

namespace App\Console\Commands;

use App\Supervisors\ImportCountryDescriptionsSupervisor;
use Illuminate\Console\Command;
use Illuminate\Http\Client\HttpClientException;
use RuntimeException;

class ImportCountryDescriptionsCommand extends Command
{
    protected $signature = 'countries:import-descriptions';

    protected $description = 'Import country descriptions from Wikipedia';

    public function handle(ImportCountryDescriptionsSupervisor $importCountryDescriptionsSupervisor): int
    {
        try {
            $result = $importCountryDescriptionsSupervisor->handle();
        } catch (HttpClientException|RuntimeException $exception) {
            report($exception);
            $this->error("Import failed: {$exception->getMessage()}");

            return self::FAILURE;
        }

        $this->info("Imported {$result['importedCount']} descriptions");

        if ($result['missingCodes'] !== []) {
            $this->warn('No page for: '.implode(', ', $result['missingCodes']));
        }

        return self::SUCCESS;
    }
}
