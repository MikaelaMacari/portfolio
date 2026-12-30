<?php

namespace App\Services\Wikipedia;

use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\RequestException;
use Illuminate\Support\Facades\Http;
use RuntimeException;
use Throwable;

class WikipediaClient
{
    public const TITLES_PER_REQUEST = 20;

    private const API_URL = 'https://en.wikipedia.org/w/api.php';

    private const USER_AGENT = 'RegionHubImport/1.0 (https://github.com/MikaelaMacari/portfolio)';

    private const ATTEMPTS = 5;

    private const DEFAULT_WAIT_SECONDS = 30;

    private const MAXIMUM_WAIT_SECONDS = 60;

    public function fetchIntroductions(array $titles): array
    {
        $query = Http::timeout(60)
            ->withUserAgent(self::USER_AGENT)
            ->retry(
                self::ATTEMPTS,
                fn (int $attempt, Throwable $exception) => $this->waitSeconds($exception) * 1000,
                fn (Throwable $exception) => $this->isTemporary($exception)
                    && $this->waitSeconds($exception) <= self::MAXIMUM_WAIT_SECONDS,
            )
            ->get(self::API_URL, [
                'action' => 'query',
                'format' => 'json',
                'formatversion' => 2,
                'prop' => 'extracts|info|pageprops',
                'inprop' => 'url',
                'ppprop' => 'disambiguation',
                'exintro' => 1,
                'explaintext' => 1,
                'exlimit' => 'max',
                'redirects' => 1,
                'titles' => implode('|', $titles),
            ])
            ->json('query');

        if (empty($query['pages'])) {
            throw new RuntimeException('Unexpected Wikipedia response');
        }

        return $this->matchPages($titles, $query);
    }

    private function matchPages(array $titles, array $query): array
    {
        $renamed = array_column([...$query['normalized'] ?? [], ...$query['redirects'] ?? []], 'to', 'from');
        $pages = array_column($query['pages'], null, 'title');
        $introductions = [];

        foreach ($titles as $title) {
            $finalTitle = $this->followRenames($title, $renamed);
            $page = $pages[$finalTitle] ?? null;

            if (empty($page['extract']) || isset($page['pageprops']['disambiguation'])) {
                continue;
            }

            $introductions[$title] = ['text' => $page['extract'], 'url' => $page['fullurl']];
        }

        return $introductions;
    }

    private function followRenames(string $title, array $renamed): string
    {
        $visited = [];

        while (isset($renamed[$title]) && ! isset($visited[$title])) {
            $visited[$title] = true;
            $title = $renamed[$title];
        }

        return $title;
    }

    private function waitSeconds(Throwable $exception): int
    {
        $seconds = $exception instanceof RequestException
            ? (int) $exception->response->header('Retry-After')
            : 0;

        return $seconds ?: self::DEFAULT_WAIT_SECONDS;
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
