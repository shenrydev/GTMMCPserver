# Changelog

## 0.2.0

Three new read-only tools. The server now has ten.

- `audit_lead_routing` checks an export of leads against routing rules you write as a JSON file under the root. It reports leads whose owner is not one the rules name for their territory, leads with no owner, and leads no rule covers.
- `check_forecast` checks that open commit and best case deals are supported by their own records: close date in the past or after the period, no recent activity, no amount or next step, and a commit deal in an early stage. `today` is a required argument, so the same file and arguments always give the same result.
- `data_health` measures every column of any CSV: share filled, distinct values, placeholder values, emails and phone numbers that cannot be read, and spaces around a value, with the least clean columns first.

Also in this version:

- Three new modules, `lib/routing.js`, `lib/forecast.js` and `lib/health.js`. Each loads only `lib/common.js`.
- `lib/files.js` reads a routing rules file through the same root guard and the same 64 KB limit as a rubric. It still calls the same five read functions and nothing else.
- New sample files: `routed-leads.csv`, `routing-rules.json`, `forecast.csv` and `contacts.csv`. All of it is made up.
- The server still writes nothing, has no network code and has no dependencies.

## 0.1.0

The first version: `list_files`, `preview_file`, `pipeline_hygiene`, `speed_to_lead`, `score_accounts`, `audit_utms` and `find_duplicates`.
