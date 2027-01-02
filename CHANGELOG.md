# Changelog

## 0.7.0

Four new read-only tools. The server now has twenty-two tools. No existing tool, argument, result or error changed, except for the fixes listed under Fixed.

- `sales_commission` works out what each rep is paid under a commission plan: tiers as multipliers of a base rate, paid marginally or retroactively, a threshold that works as a cliff, a cap as an amount or as a percent of target commission, a recoverable or non-recoverable draw, a balance brought forward, split credit, and clawbacks as deals with a negative amount. The plan is given as arguments. The deals come from a file under the root or from a list of at most 100 rows, one or the other. Every amount is held in whole cents, with one rounding rule, and the arithmetic of every band is shown. `tiers_pay` is never assumed: a plan with more than one tier is refused without it.
- `compare_exports` compares two exports of the same records by a record ID column: the records added, removed and changed, the cells that changed for each record as they were and as they are, how many records changed in each column, and the rows left out because they have no ID or repeat one. The newer export is `file` and the older one is `before`. Output is capped by `limit` with counts, and it prints the "Columns used" line like the other tools.
- `renewals` lays out the renewals in an export month by month for a window, with the amount in each month, the renewals inside a notice period you give with their notice dates, and the rows with a renewal date that is missing, cannot be read, is before the as-of date or is after the window. `as_of` is required and the tool never reads the clock, like `pipeline_coverage`. No notice period is assumed, and nothing is called late or at risk.
- `suggest_mapping` takes one file and proposes, for each of the fifteen tools that take a data file, which column the tool would use for each job, with up to three other headers that fit the same job, and says which tools the file does not fit and what is missing. It reads the headers only, runs no tool and writes nothing. The first column it proposes is the one the tool itself picks, and a test holds it to that on the samples.

`sales_commission` uses the rules of the Sales Commission Calculator, a browser tool in the same series. The math was written again for Node and is not a copy of the browser file. A test holds it to that tool's example: a total payout of $101,930 on $1,427,833.34 of bookings with marginal tiers, and $111,930 with retroactive tiers.

`sales_commission`, `compare_exports` and `renewals` each keep their logic in one file, `lib/commission-plan.js`, `lib/export-diff.js` and `lib/renewal-calendar.js`, which is the same file, byte for byte, in GTM Agent Skills. A new test, `shared-logic.test.js`, is the same in both repositories below its first lines and pins the hash of all three files and the same worked examples.

Also in this version:

- Four tools still read no file. `sales_commission` reads none when its deals are given as a list, and a test calls it that way with no root folder at all.
- `speed.js`, `score.js` and `utm.js` now export the header names they already used, so `suggest_mapping` reads the same lists and cannot drift from them. Nothing else in them changed. `lib/match.js` is unchanged.
- Four sample files: `commission-deals.csv`, `export-before.csv`, `export-after.csv` and `renewals.csv`. `list_files` on the sample folder now lists 14 data files.
- Security: the guard tests cover the four new files in `lib`, each with the files it may load. The three shared files load nothing. One guard test was widened by name: the check that a row in a list argument has exactly three known keys now also names the three lists of `sales_commission`, with 2 keys in a tier, 6 for a rep and 5 for a deal row, and still fails on any other list or key.

### Fixed

Fixes from a code review of this version. Some change what a result holds.

- Row numbers are the rows of the file. Blank rows were dropped before rows were numbered, so "row N" was not row N of a file with blank rows. Every row number in a result is now the row a spreadsheet program shows, blank rows counted, in every tool. `explain_match` takes its `row` the same way and says so when the row is a blank one. A file with no blank rows gives the same numbers as before.
- Hidden characters. Zero width characters (U+200B to U+200D), the invisible operators U+2060 to U+2064, the soft hyphen and the tag characters U+E0000 to U+E007F are now taken out of everything that goes into a result, in the text and in the structured content, and a reply is written with them escaped.
- `sales_commission`, below the threshold with bookings below zero. The rule is unchanged and is the Sales Commission Calculator's: commission is zero whatever the bookings are, including below zero, and nothing is carried forward. The result printed "-$500 not paid" and a band row of +$500 for such a rep. It now says there is nothing to pay and nothing carried forward, and the Clawbacks line states the rule when the plan has a threshold. No figure changed.
- `sales_commission`, the team's amount not paid. A rep below the threshold with bookings below zero lowered it: $8,000 not paid for one rep and -$20 from the tiers for such a rep gave "$7,980 not paid". The amount is now added rep by rep, only where the threshold or the cap took commission off, so it stays $8,000. What such a rep was not charged is named beside it, as in "$8,000 not paid. -$20 below the threshold not charged", and the structured content has the new key `team.notCharged` next to `team.notPaid`. This is what the Sales Commission Calculator shows. No payout changed. The shared file `lib/commission-plan.js` changed for this, with its pinned hash, and is still the same file, byte for byte, in GTM Agent Skills.
- Documents. The README said the Sales Commission Calculator reads `1.200` as 1.20. It refuses such an amount, as the tool does, and the README now says so.
- `sales_commission`, thousands written with a dot. Zeros at the end of an amount in a file were dropped before the decimal places were counted, so `1.200` was read as 1.20 and `45.000` as 45 while `1.234` was left out. The places are now counted as written: an amount with more than two digits after the decimal point is left out and named. The same holds for a split percent.
- `sales_commission`, a result too large to hold exactly. A plan and deals whose commission or payout would pass 90,071,992,547,409.91 are refused with a plain message. Before, the structured content could carry a rounded figure such as 9.9999999999999e+25 while the text was exact.
- `sales_commission`, the first tier. `from` was required on every tier, while the script in GTM Agent Skills lets the first tier leave it out. The tool now takes the same plan: the first tier starts at 0 and its `from` may be left out.
- `sales_commission`, the date and the deal name. They are accepted and checked but not used in the result. The argument descriptions and the "Dates not kept" line said a date was shown.
- `compare_exports`, an ID header that is all digits. With both files headed `7,name` and `id_column` 1, the older export's ID column was looked up as position 7 and not found. The newer export's ID header is now matched in the older export as text. A position is only for a value the caller gives.
- `compare_exports`, two sides shown the same. A change past character 40, or a tab against a space, gave the same text on both sides. The line now says where the two first differ, with a short piece of each side, or that they differ only in spacing or in characters that do not show. The structured content carries the same in a `difference` key on such a cell.
- `compare_exports`, a column named like the other file's ID column. When the two ID headers differ, a column in one file with the header of the other file's ID column was neither compared nor listed. It is now listed as not compared, with the reason, and the structured content has it under `notComparedBecauseOfAnIdHeader`.
- `renewals`, amounts with more than two decimal places. They were rounded without a word, and unevenly: 1.005 to 1.00 and 2.675 to 2.68. Cents are now read from the text, and such an amount counts as one that could not be read.
- Documents. "What a result holds" said every cap is a line that starts with `Capped:`. Short lists inside one line end with ", and N more", and it now says so. The sentence about "the four analysis tools" now names them.
- A link inside the root told whether a path outside the root exists. With `linkdir` a link to a folder outside the root, `linkdir/secret.csv` was answered "is outside the root folder" and `linkdir/nope.csv` "Cannot find", and a link to a missing file outside the root was answered "Cannot find" too. Both now get "is outside the root folder": when a path cannot be resolved, the real path of its deepest parent that exists is checked, and a link whose target is missing is followed by its text. `files.js` now calls a sixth file system function, `readlinkSync`, which reads where a link points and opens nothing, and the guard test names it. A broken link that stays inside the root is still "Cannot find".
- `explain_match`, a blank row before the first record. With the column names on row 1, a blank row 2 and the records from row 3, `row` 2 was answered "there is no row 2". It now says that row 2 is a blank row, as for a blank row between two records.
- `sales_commission`, a figure that did not hold every cent. The limit on a result was 90,071,992,547,409.91, but a number in the structured content stops holding every cent at about 70 million million: $74,992,500,012,349.76 in the text was 74992500012349.77 in the structured content. The limit is now 50,000,000,000,000.00, and up to it every number is the figure in the text. A commission, a payout or a team total past it is refused with a plain message that names the new amount. This replaces the limit in "a result too large to hold exactly" above.
- `sales_commission`, below the threshold with bookings below zero, again. The lines said "nothing to pay and nothing carried forward" and "nothing is paid and nothing is carried forward". That was false for a rep with a draw or a balance brought forward, whose draw top-up, balance carried forward and payout are in the same result. The lines and the description of `threshold` now speak of commission only: "no commission is paid and no commission below zero is carried forward". No number changed. This replaces the wording in the entry above.
- `renewals`, a total too large to hold. Amounts were added as plain numbers with no check, so a very large file of very large amounts could give a total that was not exact. Amounts that add up to more than 50,000,000,000,000 are now refused with a plain message.
- `compare_exports`, two IDs that look the same. IDs are compared exactly and shown cleaned, so `A1` and `A1` with a zero width character in it were listed as one changed and one added record with nothing to tell them apart. A listed ID that holds characters that do not show now says how many, and an ID shown as the same text as another ID says so. The structured content carries `idCharactersNotShown` and `idShownLikeAnother` on such a record and on no other.
- The five shared files changed, and the hashes pinned in `shared-logic.test.js` and `calculators.test.js` moved with them. They are still the same files, byte for byte, in GTM Agent Skills. `lib/match.js` is unchanged.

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
