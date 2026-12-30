<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Country extends Model
{
    use HasFactory, HasUuids;

    protected $fillable = [
        'region_id',
        'iso2_code',
        'iso3_code',
        'slug',
        'name',
        'capital_city',
        'income_level',
        'population',
        'gdp_per_capita',
        'is_popular',
        'description',
        'description_url',
    ];

    public function region(): BelongsTo
    {
        return $this->belongsTo(Region::class);
    }

    public function yearlyFigures(): HasMany
    {
        return $this->hasMany(CountryYearlyFigure::class);
    }

    protected function casts(): array
    {
        return [
            'population' => 'integer',
            'is_popular' => 'boolean',
            'gdp_per_capita' => 'decimal:2',
        ];
    }
}
