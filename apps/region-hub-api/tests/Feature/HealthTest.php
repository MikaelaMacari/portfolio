<?php

use Illuminate\Support\Facades\DB;

it('reports that the API and database are healthy', function () {
    $this->getJson('/api/health')
        ->assertOk()
        ->assertExactJson(['status' => 'ok', 'database' => 'ok']);
});

it('responds with 503 when the database is unreachable', function () {
    DB::shouldReceive('select')->andThrow(new PDOException('connection refused'));

    $this->getJson('/api/health')
        ->assertServiceUnavailable()
        ->assertExactJson(['status' => 'error', 'database' => 'unreachable']);
});
