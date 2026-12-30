<?php

namespace App\Hydrators;

use App\Models\Country;

class CountryDescriptionHydrator
{
    private const PRONUNCIATION_IN_BRACKETS = '/ *\((?=[\s,;)]|[^()]*(?: {2}|\[|pronunciation))[^()]*\)/u';

    public function hydrate(Country $country, string $text, string $url): Country
    {
        return $country->fill([
            'description' => $this->clean($text),
            'description_url' => $url,
        ]);
    }

    private function clean(string $text): string
    {
        do {
            $text = preg_replace(self::PRONUNCIATION_IN_BRACKETS, '', $text, -1, $removedCount);
        } while ($removedCount > 0);

        $paragraphs = array_map(
            fn (string $paragraph) => trim(preg_replace('/ {2,}/', ' ', $paragraph)),
            explode("\n", $text),
        );

        return implode("\n", array_filter($paragraphs));
    }
}
