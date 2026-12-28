<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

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
    ];

    public function region(): BelongsTo
    {
        return $this->belongsTo(Region::class);
    }

    protected function casts(): array
    {
        return [
            'population' => 'integer',
            'gdp_per_capita' => 'decimal:2',
        ];
    }
}
