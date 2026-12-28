<?php

namespace Database\Factories;

use App\Models\Region;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

class CountryFactory extends Factory
{
    public function definition(): array
    {
        $name = fake()->unique()->country();

        return [
            'region_id' => Region::factory(),
            'iso2_code' => fake()->unique()->countryCode(),
            'iso3_code' => fake()->unique()->countryISOAlpha3(),
            'slug' => Str::slug($name),
            'name' => $name,
        ];
    }
}
