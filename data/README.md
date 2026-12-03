# Data

Simulated datasets from the lab notebooks. The site uses the same data as the labs.

| File | Rows | Columns |
| --- | --- | --- |
| `prints.csv` | 308 | print_id, filament_colour, layer_height_mm, nozzle_temp_c, print_speed_mm_s, infill_pct, strength_mpa, roughness_um, result |
| `print_jobs.csv` | 180 | job_id, layer_height_mm, print_speed_mm_s, infill_pct |
| `nozzle_temperature_log.csv` | 2,160 | time_min, nozzle_temp_c, fault |

`prints.csv` is the raw log that Lab 1 cleans, so it has empty and repeated rows on purpose.

`npm run data` (`scripts/build-data.ts`) checks every value against its column type and writes typed JSON to `src/lib/data/generated/`. It runs on install and before `dev`, `check` and `build`, so the generated files are not committed. Empty cells become `null`.
