<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class BarangaySeeder extends Seeder
{
    public function run(): void
    {
        // Safe to rerun on its own — clears old rows before inserting. FK checks are
        // disabled around the truncate for the same reason as MunicipalitySeeder.
        Schema::disableForeignKeyConstraints();
        DB::table('barangays')->truncate();
        Schema::enableForeignKeyConstraints();

        $municipalityIds = DB::table('municipalities')->pluck('id', 'name');

        $barangaysByMunicipality = require __DIR__.'/data/barangays.php';

        $records = [];
        foreach ($barangaysByMunicipality as $municipalityName => $barangays) {
            $municipalityId = $municipalityIds[$municipalityName] ?? null;

            if (! $municipalityId) {
                continue; // municipality wasn't seeded — skip instead of violating the FK
            }

            foreach ($barangays as $name) {
                $records[] = [
                    'municipality_id' => $municipalityId,
                    'name' => $name,
                    'created_at' => now(),
                    'updated_at' => now(),
                ];
            }
        }

        // Chunk the insert — 541 rows in one statement risks the driver's max placeholder/packet size
        foreach (array_chunk($records, 200) as $chunk) {
            DB::table('barangays')->insert($chunk);
        }
    }
}
