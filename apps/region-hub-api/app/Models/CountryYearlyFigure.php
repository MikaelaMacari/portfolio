<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class CountryYearlyFigure extends Model
{
    use HasUuids;

    protected $fillable = [
        'country_id',
        'year',
        'population',
        'gdp_per_capita',
    ];

    protected function casts(): array
    {
        return [
            'year' => 'integer',
            'population' => 'integer',
            'gdp_per_capita' => 'decimal:2',
        ];
    }
}
