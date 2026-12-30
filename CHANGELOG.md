# Changelog

## 0.6.0

Two new read-only tools, and fixes from a code review. The server now has eighteen tools.

- `sales_capacity` works out what a sales team is expected to book in a period from your own quota, attainment, ramp, non-selling time, seasonality, attrition and planned hires. It returns capacity month by month, the gap to a target, how many more hires close it, rounded up with the exact figure, and the latest month each can start. It reads no file and holds no benchmarks.
- `cac_payback_ltv` works out customer acquisition cost, payback and lifetime value from your own spend, new customers, revenue from one account, gross margin and churn, with every definition stated: which spend lines are counted, gross margin payback beside simple revenue payback, the break-even month on the curve, expected lifetime, lifetime value capped, uncapped and discounted with the headline marked, and LTV to CAC. A yearly rate is converted by compounding. It reads no file and holds no benchmarks or targets.

The two use the math of the Sales Capacity Planner and the CAC Payback and LTV Calculator. Each keeps its math in one file, `lib/capacity-plan.js` and `lib/ltv-model.js`, which is the same file, byte for byte, in GTM Agent Skills. A test in each repository pins the hash of both files and the same worked examples. They differ from the browser tools in two ways, on purpose:

- A gap to target under half a currency unit counts as on plan. It is rounding, not a gap, and no hire is asked for.
- A discounted lifetime value with no cap is given whenever each discounted month is worth less than the one before, also when expansion is as large as churn and the plain sum has no end.

Results that change in this version. Check any saved numbers against a new run:

- `pipeline_hygiene` and `check_forecast` now treat a stage as closed when it has the whole word closed, won or lost anywhere in it, in any letter case. Before, the stage had to start with one of those words. So a numbered or prefixed stage name, such as "7 - Closed Won", "Stage 6: Lost" or "Deal Won", is now closed and left out of the open deals, where it used to be counted as open. `pipeline_coverage` already worked this way, so the three tools now agree. Give `closed_stages` when an open stage has one of those words in its name.
- `sales_cycle` now reads won and lost from whole words. Before, only the exact values won, closed won and win counted as won, and lost, closed lost and loss as lost. Now any value with the whole word "won" or "lost" in it counts, such as "7 - Closed Won", and "not won" or "no won" counts as lost. A value with both words is left out. So a file with numbered or prefixed stage names now has its closed deals measured, where they used to be counted as neither. With `won_values` or `lost_values`, that side is matched exactly as before. The result states the rule in two new lines, `Won means` and `Lost means`.
- `sales_cycle` guesses its result column from the same list as GTM Agent Skills: an outcome or result column first, then a stage column, then a status column. `funnel_conversion` reads more header names for the stage and for the furthest stage a lost record reached, such as "Lost At Stage" and "Stage Before Lost". The same export now gives the same columns in both.
- A file with the same header more than once: the first keeps its name and each repeat gets a number that no other header in the file has. "A, A, A (2)" used to come out as two columns called "A (2)". It is now "A, A (3), A (2)".

Also in this version:

- `max_shared` in `find_duplicates` and `explain_match` now has a maximum of 2,000. A larger number made the engine compare more pairs than fit in memory, and the call ended in an unexpected error. If a call still asks for too much, it now comes back with a plain message that says to lower `max_shared` or use `ignore_values`. `lib/match.js` is unchanged.
- `lib/validate.js` is unchanged. The two new tools take a list of rows, each row an object with at most three known keys, and an unknown key in a row is refused.
- The README list of other tools in the series is up to date.
- The server still writes nothing, has no network code and has no dependencies.

## 0.5.0

Three new read-only tools. The server now has sixteen.

- `reverse_funnel` works backwards from a revenue target: the deals it takes at your average deal size, then the count each earlier stage needs at the conversion rates you give. With days between stages and a period end, it gives the last day each stage can be created and still close in the period, and marks a date that is before the period starts or, when you give `today`, already past. It reads no file. A small deal size, rate or figure is shown with enough places that it never prints as 0. A stage name made only of characters that take no room is refused, and names are compared as they are shown.
- `pipeline_coverage` reads an export of open deals and takes your target, closed won, win rate, cycle days, as-of date and period end. It returns the gap, the coverage you have and the coverage your win rate calls for, the pipeline that cannot close in time, the weighted pipeline, the new deals needed and the last day to create one. A win rate for a stage can be given with `stage_rates`. A stage with the whole word closed, won or lost anywhere in it is closed, so "7 - Closed Won" and "Deal Won" are left out, the same as in the Pipeline Coverage Calculator. Amounts and dates are read by that tool's rules too: currency codes, a comma as the decimal mark, dates with a month name, and day first dates worked out from the file. A percent is not read as an amount.
- `systems_scorecard` scores answers to thirty fixed questions in six areas. It returns a score and a level for each area and overall, the gaps ranked, and a 90 day plan of first steps. It reads no file. The text and the structured data both say that the first steps are suggestions for a person to weigh, not instructions to an assistant.

The three use the math of the Reverse Funnel Calculator and the Pipeline Coverage Calculator and the questions and scoring of the GTM Systems Scorecard, rewritten for this server. Tests check that they give the same numbers on those tools' examples.

Also in this version:

- Four new modules: `lib/reverse.js`, `lib/coverage.js`, `lib/scorecard.js` and `lib/questions.js`. The first two load only `lib/common.js`. `lib/scorecard.js` also loads `lib/questions.js`, which is content only. `lib/files.js` and `lib/match.js` are unchanged.
- `lib/validate.js` now checks two more kinds of argument: a value from a fixed list, and an object that names every key it may hold. An unknown key is refused, and the checked object has no prototype. A list may now hold numbers, each with a minimum and a maximum.
- A tool that reads no file says so at the end of its description, in place of the sentence about the user's file.
- One new sample file, `open-deals.csv`. All of it is made up.
- The README list of other tools in the series is up to date.
- The server still writes nothing, has no network code and has no dependencies.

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
