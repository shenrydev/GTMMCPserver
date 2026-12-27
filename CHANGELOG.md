# Changelog

## 0.4.0

Two new read-only tools. The server now has thirteen.

- `funnel_conversion` counts how many records reached each stage in an export of opportunities, in the stage order you give, and the share that went on from each stage to the next. A rate that starts from fewer than `min_records` records, 30 unless you change it, is marked as too few to trust. A record whose stage is not in the order is placed by a furthest stage column when the file has one. Otherwise it is counted, listed and left out.
- `sales_cycle` measures the median and 90th percentile days from the created date to the close date for won and lost deals, overall and by one column you name. Rows whose close date is before the created date are counted, left out and listed by row.

Also in this version:

- Two new modules, `lib/funnel.js` and `lib/cycle.js`. Each loads only `lib/common.js`. `lib/files.js` and `lib/match.js` are unchanged.
- One new sample file, `deal-history.csv`. All of it is made up.
- The README list of other tools in the series now has eight tools.
- The server still writes nothing, has no network code and has no dependencies.

## 0.3.0

One new read-only tool and an ignore list. The server now has eleven tools.

- `explain_match` explains why one record is, or is not, in a duplicate group. Give it a file and a row. It returns the cleaned values the record is matched on, the rows it is tied to and on which values, and whether each tie is strong on its own. It takes the same matching arguments as `find_duplicates`.
- `find_duplicates` and `explain_match` take `ignore_values`: up to 100 values that must never link records, such as a switchboard number or a shared mailbox. Each is cleaned the way its column is. A listed website also stops its email domain from linking. The result says how many values were used and how many matched nothing in the file.

Also in this version:

- `lib/match.js` is now the same file, byte for byte, as the matching engine in the Dedupe CLI and the CRM Dedupe Auditor. A test pins its hash. It holds functions this server does not call, such as the one that picks a record to keep. They are pure logic and touch no file. Results on the sample files are unchanged.
- The server still writes nothing, has no network code and has no dependencies.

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
