## Batch Match Workflow

This service is triggered by an external workflow (e.g. n8n) that calls the `/batch-match` endpoint at a fixed interval.

1. The caller sends the last processed ship and cargo identifiers:
   ```json
   {
     "shipStartId": 128,
     "cargoStartId": 350
   }
   ```

2. The endpoint queries Supabase for records with IDs greater than the provided values. For example, if five new vessels (129-133) and three new cargoes (351-353) exist, the system will iterate 5 × 3 = 15 combinations.

3. Each candidate pair is passed through the matching engine, which returns fields such as `overall_result`, `missing_fields`, and `notes`.

4. Results are persisted to the `parsingdata` table. Existing rows are not reprocessed; only new records are inserted or updated.

5. The endpoint returns the latest processed identifiers so the workflow can store them and request the next batch on the subsequent run.

This incremental batch strategy keeps Supabase in sync with incoming data while avoiding expensive reprocessing of historical records.
