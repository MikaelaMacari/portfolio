<?php

namespace App\Services\WorldBank;

use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\RequestException;
use Illuminate\Support\Facades\Http;
use RuntimeException;
use Throwable;

class WorldBankClient
{
    private const BASE_URL = 'https://api.worldbank.org/v2';

    private const AGGREGATE_REGION_ID = 'NA';

    private const HISTORY_ROWS_PER_PAGE = 20000;

    public function fetchCountries(): array
    {
        return array_values(array_filter(
            $this->fetchRows('country'),
            fn (array $row) => $row['region']['id'] !== self::AGGREGATE_REGION_ID,
        ));
    }

    public function fetchLatestIndicator(string $indicator): array
    {
        $rows = $this->fetchRows("country/all/indicator/{$indicator}", ['mrnev' => 1]);

        return array_column($rows, 'value', 'countryiso3code');
    }

    public function fetchIndicatorHistory(string $indicator, int $firstYear): array
    {
        $rows = $this->fetchRows("country/all/indicator/{$indicator}", [
            'date' => $firstYear.':'.now()->year,
            'per_page' => self::HISTORY_ROWS_PER_PAGE,
        ]);
        $history = [];

        foreach ($rows as $row) {
            if ($row['value'] !== null) {
                $history[$row['countryiso3code']][(int) $row['date']] = $row['value'];
            }
        }

        return $history;
    }

    private function fetchRows(string $path, array $query = []): array
    {
        $body = Http::timeout(60)
            ->retry(3, 1000, fn (Throwable $exception) => $this->isTemporary($exception))
            ->get(self::BASE_URL."/{$path}", ['format' => 'json', 'per_page' => 400, ...$query])
            ->json();

        if (empty($body[1]) || $body[0]['pages'] > 1) {
            throw new RuntimeException("Unexpected World Bank response for {$path}");
        }

        return $body[1];
    }

    private function isTemporary(Throwable $exception): bool
    {
        if ($exception instanceof ConnectionException) {
            return true;
        }

        return $exception instanceof RequestException
            && ($exception->response->serverError() || $exception->response->tooManyRequests());
    }
}
