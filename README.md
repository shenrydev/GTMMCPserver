# GTM MCP Server

[![Tests](https://github.com/shenrydev/gtmmcpserver/actions/workflows/test.yml/badge.svg)](https://github.com/shenrydev/gtmmcpserver/actions/workflows/test.yml)

A read-only MCP server for go-to-market operations files.

Point it at one folder of CSV exports. An MCP client can then ask it to check pipeline hygiene, measure speed to lead, score accounts with your rubric, audit UTM tags, find duplicate records, audit lead routing against your rules, check the records behind a forecast, measure how clean each column of a file is, count how many deals reached each stage, measure how long deals took to close, work out pipeline coverage, work out commission under your plan, compare two exports of the same records and lay renewals out on a calendar. One tool looks at a file and says which of the others it fits and which column each would use. Four more tools need no file: one works backwards from a revenue target to the volume each funnel stage needs, one scores your answers to thirty questions about your go-to-market systems, one works out sales capacity and the hires that close a gap to target, and one works out CAC, payback and lifetime value with every definition stated. The server does the arithmetic with tested code and returns a short summary, so the assistant reports real numbers and does not make them up.

It is built to be safe to run next to customer data:

- It reads files inside the one folder you name with `--root`, and nowhere else.
- It writes nothing. Version 0.7.0 has no code that creates, changes or deletes a file.
- It has no network code. Nothing is sent anywhere.
- It has no dependencies. What is in this repository is what runs.

MCP is the Model Context Protocol, an open standard that lets an AI application call tools on your machine. An MCP client is any application that speaks it.

## Who it is for

- RevOps, sales ops and marketing ops people who already use an MCP client and keep exports from their CRM or ad tools in a folder.
- Teams that want an assistant to work on that data without giving it a shell, a write path or a network path.
- Anyone who wants to read a small MCP server from end to end. The protocol layer is written by hand in one file.

## The twenty-two tools

| Tool | What it does |
|---|---|
| `list_files` | Lists the CSV, TSV and TXT files under the root, with size and modified date. |
| `preview_file` | Shows the headers, the row count and the first rows of one file. |
| `pipeline_hygiene` | Finds open deals that are stale, past their close date, stuck in a stage, or missing an amount, a next step or an owner. |
| `speed_to_lead` | Measures how long leads waited for a first response, with breakdowns by day, hour and any column. |
| `score_accounts` | Scores accounts with a points rubric you write, and shows the reason for every point. |
| `audit_utms` | Checks campaign links for missing, repeated and inconsistently written UTM tags. Never opens a link. |
| `find_duplicates` | Finds likely duplicate records and says why each group matched. Takes a list of values to ignore. Merges nothing. |
| `audit_lead_routing` | Checks leads against routing rules you write: wrong owner, no owner, and leads no rule covers. Reassigns nothing. |
| `check_forecast` | Checks that commit and best case deals are supported by their own records. Record keeping only, no prediction. |
| `data_health` | Measures how complete and clean each column of any CSV is, least clean first. |
| `explain_match` | Explains why one record is, or is not, in a duplicate group: its cleaned values, the rows it is tied to and on which values. |
| `funnel_conversion` | Counts how many records reached each stage, in the stage order you give, and the share that went on to the next. Marks a rate that starts from too few records. |
| `sales_cycle` | Measures the median and 90th percentile days to close for won and lost deals, overall and by one column. Counts rows whose close date is before the created date. |
| `reverse_funnel` | Works backwards from a revenue target to the count each funnel stage needs at your rates, and the last day each can be created. Reads no file. |
| `pipeline_coverage` | Works out the gap to target, the coverage you have and the coverage your win rate calls for, the pipeline that cannot close in time, the weighted pipeline, the new deals needed and the last day to create one. |
| `systems_scorecard` | Scores your answers to thirty questions in six areas, with a level, the gaps ranked and a 90 day plan. Reads no file. |
| `sales_capacity` | Works out what a team is expected to book month by month from your quota, attainment, ramp, attrition and hiring plan, the gap to a target, the hires that close it and the latest month each can start. Reads no file. |
| `cac_payback_ltv` | Works out CAC, payback and lifetime value from your own numbers, each definition stated: what is counted in CAC, payback on margin and on revenue, the break-even month, and lifetime value capped, uncapped and discounted. Reads no file. |
| `sales_commission` | Works out what each rep is paid under a commission plan you give, from deals in a file or a short list of rows, in exact cents: tiers paid marginally or retroactively, a threshold, a cap, draws, a balance brought forward and clawbacks, with the arithmetic of every band. |
| `compare_exports` | Compares two exports of the same records by a record ID column: the records added, removed and changed, with the cells that changed as they were and as they are. Merges nothing. |
| `renewals` | Lays out renewals month by month for a window, with the amount in each month, the renewals inside a notice period you give, and the rows with a missing or unreadable renewal date. |
| `suggest_mapping` | Proposes which column each tool would use in one file, with the other headers that fit, and says which tools the file does not fit and what is missing. Reads the headers only. |

`pipeline_hygiene`, `speed_to_lead`, `score_accounts` and `audit_utms` use the same logic as the scripts of the same jobs in [GTM Agent Skills](https://github.com/shenrydev/gtm-agent-skills). `find_duplicates` and `explain_match` use the matching engine of the [Dedupe CLI](https://github.com/shenrydev/dedupe-cli) and the [CRM Dedupe Auditor](https://github.com/shenrydev/crm-dedupe-auditor). `lib/match.js` is the same file in all three, byte for byte, and a test in each pins its hash. The logic is copied into `lib/`, so this server needs none of them. `audit_lead_routing` and `check_forecast` are based on the lead routing and forecast scripts in GTM Agent Skills, rewritten for this server with a narrower set of checks. `data_health`, `funnel_conversion` and `sales_cycle` were written for this server. `reverse_funnel`, `pipeline_coverage` and `systems_scorecard` use the math of the Reverse Funnel Calculator and the Pipeline Coverage Calculator and the questions and scoring of the GTM Systems Scorecard, three browser tools in the same series, rewritten for this server. They give the same numbers on the same inputs. `sales_capacity` and `cac_payback_ltv` use the math of the Sales Capacity Planner and the CAC Payback and LTV Calculator, two more browser tools in the series. Each keeps its math in one file, `lib/capacity-plan.js` and `lib/ltv-model.js`, that is the same file, byte for byte, in GTM Agent Skills, and a test in each repository pins its hash. They differ from the browser tools in two documented ways: a gap under half a currency unit counts as on plan, and a discounted lifetime value with no cap is given whenever the discount outruns the growth. `sales_commission` uses the rules of the Sales Commission Calculator, one more browser tool in the series, written again for this server, and gives that tool's example figures to the cent. `sales_commission`, `compare_exports` and `renewals` each keep their logic in one file, `lib/commission-plan.js`, `lib/export-diff.js` and `lib/renewal-calendar.js`, that is the same file, byte for byte, in GTM Agent Skills, and a test in each repository pins its hash. `suggest_mapping` was written for this server and reads the column names the other tools already use.

Every sample company, person, link and number in this repository is made up.

## Install

You need [Node.js](https://nodejs.org) 20 or newer. Nothing else.

Add the server to your MCP client's configuration. Most clients use this shape. Replace `/path/to/exports` with the folder that holds your files:

```json
{
  "mcpServers": {
    "gtm": {
      "command": "npx",
      "args": ["-y", "github:shenrydev/gtmmcpserver", "--root", "/path/to/exports"]
    }
  }
}
```

To run one exact commit, so that a later change to this repository cannot change what runs on your machine, name the commit in place of the repository:

```json
"args": ["-y", "https://github.com/shenrydev/gtmmcpserver/archive/d75fdee64b69c4ef7a64e28b07775451e8565d3f.tar.gz", "--root", "/path/to/exports"]
```

That is the commit just before this note was added. Use any commit you have read.

`npx` downloads this repository from GitHub the first time it runs, which needs `git` and a network connection. The server itself never uses the network. To skip the download, or to run code you have read, keep your own copy:

```bash
git clone https://github.com/shenrydev/gtmmcpserver.git
```

```json
{
  "mcpServers": {
    "gtm": {
      "command": "node",
      "args": ["/path/to/gtmmcpserver/bin/gtm-mcp.js", "--root", "/path/to/exports"]
    }
  }
}
```

`--root` is required. The server will not start without it, and it takes one folder only. Choose the smallest folder that holds what you want checked. Do not point it at your home folder.

On Windows, write the folder with forward slashes or doubled backslashes inside the JSON, such as `C:/Users/you/exports`.

Restart your MCP client after you change its configuration. Then ask in plain words, such as "check the pipeline in opportunities.csv as of today" or "which accounts in crm-accounts.csv look like duplicates".

## Try it with the samples

The `sample` folder holds a small made-up file for each tool. Clone the repository and use its `sample` folder as the root:

```json
{
  "mcpServers": {
    "gtm": {
      "command": "node",
      "args": ["/path/to/gtmmcpserver/bin/gtm-mcp.js", "--root", "/path/to/gtmmcpserver/sample"]
    }
  }
}
```

Each result below is what the server returns for that sample, copied from a real run. The figures are examples from made-up data and say nothing about any real team.

## The tools in detail

Seventeen of the tools take a `file`: a path relative to the root, such as `leads.csv` or `q4/leads.csv`. Data files must end in `.csv`, `.tsv` or `.txt`. For `sales_commission` the file can be left out and the deals given as a short list. `compare_exports` takes a second file, `before`. `list_files` takes a folder. `reverse_funnel`, `systems_scorecard`, `sales_capacity` and `cac_payback_ltv` take no path and read no file.

A column argument takes a header (`"Owner"`), a position (`"1"` is the first column) or `"none"` to switch a guessed column off. Columns are guessed from the headers when you do not name them, and every result says which columns were used.

Unknown arguments are refused. So are values of the wrong type or out of range.

### list_files

| Argument | Type | Meaning |
|---|---|---|
| `folder` | text | A folder inside the root to list. Default: the whole root. |
| `limit` | whole number | Most files to list. Default 100, at most 500. |

```json
{ "name": "list_files", "arguments": {} }
```

```
Folder: .
Data files: 14 (.csv, .tsv and .txt)

Path                  Bytes  Modified (UTC)
accounts.csv          1,489  2026-12-22T06:32:02Z
commission-deals.csv    718  2026-12-31T07:04:06Z
contacts.csv          2,324  2026-12-23T05:07:26Z
crm-accounts.csv      1,222  2026-12-22T06:32:02Z
deal-history.csv      5,024  2026-12-27T02:08:37Z
export-after.csv      1,185  2026-12-31T07:04:06Z
export-before.csv       958  2026-12-31T07:04:06Z
forecast.csv          2,995  2026-12-23T05:07:26Z
leads.csv             2,336  2026-12-22T06:32:02Z
links.csv             2,179  2026-12-22T06:32:02Z
open-deals.csv        2,463  2026-12-29T00:33:15Z
opportunities.csv     2,409  2026-12-22T06:32:02Z
renewals.csv            946  2026-12-31T07:04:06Z
routed-leads.csv      2,182  2026-12-23T05:07:26Z
```

The dates are when each file was last changed on the machine that ran this, so yours will differ. Links and hidden folders are skipped. `rubric.json` and `routing-rules.json` are not listed because they are not data files.

### preview_file

| Argument | Type | Meaning |
|---|---|---|
| `file` | text | The file to look at. Required. |
| `rows` | whole number | Rows to show. Default 5, at most 20. |

```json
{ "name": "preview_file", "arguments": { "file": "leads.csv", "rows": 3 } }
```

```
File: leads.csv
Rows: 28 (not counting the header row)
Columns: 6, separated by comma
Headers: Lead ID | Company | Source | Owner | Created At | First Response At

First 3 rows
  row 2    L-5001 | Copperleaf Freight | Web form | Juniper Vale | 2026-12-07 09:02 | 2026-12-07 09:05
  row 3    L-5002 | Tidewater Looms | Web form | Otto Fenwick | 2026-12-07 09:40 | 2026-12-07 10:55
  row 4    L-5003 | Bluefin Cabinetry | Webinar | Marisol Quince | 2026-12-07 11:15 | 2026-12-07 11:19
Capped: 25 more rows are not shown.
```

At most 30 columns are shown, and each cell is cut at 60 characters.

### pipeline_hygiene

| Argument | Type | Meaning |
|---|---|---|
| `file` | text | An export of opportunities. Required. |
| `today` | text | The date to measure from, as `YYYY-MM-DD`. Default: this machine's date. |
| `stale_days` | whole number | Days without activity before a deal is stale. Default 30. |
| `stage_days` | whole number | Days in one stage before a deal is stuck. Default 60. |
| `closed_stages` | list of text | Stage names that mean a deal is closed. Default: any stage with the whole word closed, won or lost anywhere in it, in any letter case, such as "7 - Closed Won" or "Deal Won". Give this list when an open stage has one of those words. |
| `day_first` | true or false | Read 3/4/2026 as 3 April, not March 4. Default false. |
| `limit` | whole number | Worst rows to list. Default 10, at most 50. |
| `name_column`, `stage_column`, `amount_column`, `close_date_column`, `last_activity_column`, `next_step_column`, `owner_column`, `stage_date_column` | text | Name a column yourself. |

```json
{ "name": "pipeline_hygiene", "arguments": { "file": "opportunities.csv", "today": "2026-12-15", "limit": 3 } }
```

```
File: opportunities.csv
Deals: 18 (15 open, 3 closed)
Today: 2026-12-15
Columns used: Opportunity Name (name), Stage (stage), Amount (amount), Close Date (close date), Last Activity (last activity), Next Step (next step), Owner (owner), Stage Changed (stage date)
Closed stages: any stage with the whole word "closed", "won" or "lost" in it, such as "7 - Closed Won"

Open deals with a problem: 8 of 15 (53.3%)
Amount on those deals: 142,500 of 317,750.5 open

Problem                      Deals   Amount
No activity in over 30 days      4  108,500
No activity date                 1   22,000
Close date in the past           3   68,500
No close date                    1   12,000
No amount                        2        0
No next step                     3   68,500
No owner                         1   27,500
In one stage over 60 days        4  108,500
A deal with two problems is counted in both lines.
Could not read: 1 close date on open deals. Those cells were not checked.

Owner           Open  Flagged  Amount flagged
Bram Thistle       3        2          62,000
Otto Fenwick       3        2          41,000
Juniper Vale       5        2          12,000
(no owner)         1        1          27,500
Marisol Quince     3        1               0

Worst rows (most problems first, then largest amount)
  row 6      Larkspur Print Works upgrade | Proposal | (no owner) | 27,500
             No activity in 87 days; Close date 2026-11-14 is in the past; No next step; No owner; In this stage for 167 days
  row 3      Tidewater Looms expansion | Proposal | Otto Fenwick | 32,000
             No activity in 74 days; Close date 2026-10-31 is in the past; No next step; In this stage for 123 days
  row 13     Thimbleberry Cafe Group | Discovery | Otto Fenwick | 9,000
             No activity in 56 days; Close date 2026-12-05 is in the past; No next step; In this stage for 75 days
Capped: 5 more flagged rows are not shown.
```

Pass `today` so the same file gives the same answer later. The defaults of 30 and 60 days are settings, not standards.

### speed_to_lead

| Argument | Type | Meaning |
|---|---|---|
| `file` | text | An export of leads. Required. |
| `created_column` | text | When the lead arrived. |
| `responded_column` | text | When someone first responded. Empty means never. |
| `minutes_column` | text | A ready-made response time in minutes, used in place of the two dates. |
| `target_minutes` | number | The response time you are aiming for. Default 5. |
| `business_hours` | text | Count only these hours on a 24 hour clock, such as `9-17`. |
| `weekdays_only` | true or false | Count only Monday to Friday. Default false. |
| `day_first` | true or false | Read 3/4/2026 as 3 April, not March 4. Default false. |
| `group_by` | list of text | Up to 5 columns to break the numbers down by. |
| `limit` | whole number | Slowest and unanswered rows to list. Default 5, at most 50. |

```json
{ "name": "speed_to_lead", "arguments": { "file": "leads.csv", "group_by": ["Owner"], "limit": 3 } }
```

```
File: leads.csv
Leads: 28
Columns used: Created At (created), First Response At (first response)
Clock: every hour of every day
Dates: read as written, month first for dates like 3/4/2026. No time zone change.
Left out: 1 row (1 with a response time that could not be read). Every number below is for the other 27.

Answered: 24 of 27 (88.9%)
Never answered: 3
Median response: 31 min
90th percentile: 1 d 17 h
Within 5 minutes: 10 of 27 leads (37.0%)
Median and 90th percentile are for answered leads. The share within target counts every lead, answered or not.

By Owner        Leads  Answered  Never       Median  Within 5 min
Bram Thistle        7         4      3  17 h 16 min      0 (0.0%)
Juniper Vale        7         7      0        3 min     6 (85.7%)
Otto Fenwick        7         7      0   1 h 15 min      0 (0.0%)
Marisol Quince      6         6      0        4 min     4 (66.7%)

By day of arrival  Leads  Answered  Never      Median  Within 5 min
Monday                 8         8      0      50 min     3 (37.5%)
Tuesday                6         5      1       4 min     3 (50.0%)
Wednesday              4         3      1       4 min     2 (50.0%)
Thursday               3         3      0  2 h 45 min     1 (33.3%)
Friday                 3         3      0       8 min     1 (33.3%)
Saturday               2         1      1    1 d 22 h      0 (0.0%)
Sunday                 1         1      0  22 h 2 min      0 (0.0%)

By hour of arrival  Leads  Answered  Never       Median  Within 5 min
06:00 to 08:59          2         2      0      3.5 min    2 (100.0%)
09:00 to 11:59         11        10      1       16 min     4 (36.4%)
12:00 to 14:59          6         6      0       21 min     3 (50.0%)
15:00 to 17:59          6         5      1  18 h 10 min     1 (16.7%)
18:00 to 20:59          1         1      0  13 h 25 min      0 (0.0%)
21:00 to 23:59          1         0      1          n/a      0 (0.0%)

Slowest answered leads
  row 23     2 d 16 h    2026-12-11 16:40 | Otto Fenwick
  row 24     1 d 22 h    2026-12-12 10:05 | Marisol Quince
  row 13     1 d 17 h    2026-12-08 17:55 | Bram Thistle
Capped: 21 more answered leads are not shown.

Never answered (oldest first)
  row 10     2026-12-08 10:50 | Bram Thistle
  row 17     2026-12-09 22:10 | Bram Thistle
  row 25     2026-12-12 15:30 | Bram Thistle
```

Dates are read as written. No time zone is applied. The 5 minute default is a setting you can change, not a rule.

### score_accounts

| Argument | Type | Meaning |
|---|---|---|
| `file` | text | An export of accounts. Required. |
| `rubric` | text | Path of your rubric, a `.json` file under the root. Required. At most 64 KB. |
| `name_column` | text | The column that names each account. |
| `limit` | whole number | Top accounts to list. Default 10, at most 50. |

```json
{ "name": "score_accounts", "arguments": { "file": "accounts.csv", "rubric": "rubric.json", "limit": 3 } }
```

```
File: accounts.csv
Accounts: 16
Rubric: rubric.json ("Example fit score"), 8 rules, 3 tiers
Name column: Account Name
The points and cutoffs come from the rubric. They are the judgment of whoever wrote it, not a prediction.

Tier     Score           Accounts  Share
A        80 or more             5  31.3%
B        50 to under 80         4  25.0%
C        0 to under 50          6  37.5%
No tier  under 0                1   6.3%
Scores: lowest -10, median 57.5, highest 100

Rule                          Points  Accounts that met it
Industry we sell to most         +30             7 (43.8%)
Has crews on the road            +25             8 (50.0%)
50 to 500 employees              +20             9 (56.3%)
Over 500 employees               +10             2 (12.5%)
In a country we serve            +10            13 (81.3%)
Notes mention route planning     +10             3 (18.8%)
Has a website on file             +5            14 (87.5%)
Fewer than 20 employees          -15             2 (12.5%)
Could not read Employees as a number in 1 row. The number rules on that column gave those rows no points.

Top accounts (highest score first)
  row 8       100  A        Embergate Kitchens
             Industry we sell to most (+30); Has crews on the road (+25); 50 to 500 employees (+20); In a country we serve (+10); Notes mention route planning (+10); Has a website on file (+5)
  row 2        90  A        Copperleaf Freight
             Industry we sell to most (+30); Has crews on the road (+25); 50 to 500 employees (+20); In a country we serve (+10); Has a website on file (+5)
  row 17       90  A        Marrowfield Joinery
             Industry we sell to most (+30); Has crews on the road (+25); 50 to 500 employees (+20); In a country we serve (+10); Has a website on file (+5)
Capped: 13 more accounts are not shown.
```

The rubric is a JSON file you write. See [sample/rubric.json](sample/rubric.json):

```json
{
  "name": "Example fit score",
  "rules": [
    { "column": "Industry", "test": "one_of", "values": ["Logistics", "Retail"], "points": 30 },
    { "column": "Employees", "test": "between", "min": 50, "max": 500, "points": 25 },
    { "column": "Website", "test": "is_filled", "points": 5 }
  ],
  "tiers": [ { "name": "A", "min": 50 }, { "name": "B", "min": 25 }, { "name": "C", "min": 0 } ]
}
```

The tests are `equals`, `one_of`, `contains`, `at_least`, `at_most`, `between`, `is_filled` and `is_empty`. Text is compared without regard to letter case. Points may be negative. A rule may carry a `label` in your own words. Any other key is refused.

The score is the sum of the points of the rules an account meets. The weights are your judgment. This is not a model and it predicts nothing.

### audit_utms

| Argument | Type | Meaning |
|---|---|---|
| `file` | text | One link per line, or a CSV with a column of links. Required. |
| `column` | text | The column that holds the links. |
| `mediums` | list of text | Your allowed `utm_medium` values. This replaces the default list. |
| `limit` | whole number | Links with problems to list. Default 10, at most 50. |

```json
{ "name": "audit_utms", "arguments": { "file": "links.csv", "limit": 3 } }
```

```
File: links.csv
Links: 17 (column URL)
Links are read as text only. None was opened.

Links with a problem: 12 of 17 (70.6%)

Problem                                    Links
No UTM tags at all                             1
Missing utm_source                             1
Missing utm_medium                             1
Missing utm_campaign                           2
A tag appears more than once                   1
Tag name not in lower case                     1
Value has a space or an unusual character      1
Value written differently on other links       3
utm_medium not on the allowed list             2
Not a web link                                 1
A link with two problems is counted in both lines.

Values written more than one way
  utm_source: "newsletter" (5), "Newsletter" (1). They differ by letter case.
  utm_medium: "email" (5), "Email" (1). They differ by letter case.
  utm_medium: "paid_social" (2), "paid-social" (1). They differ by separator.
  utm_campaign: "welcome_series" (1), "welcome-series" (1). They differ by separator.

Values in use
  utm_source: newsletter (5), social_ads (3), search_ads (2), Newsletter (1), banner (1), flyer (1), tidewater (1)
  utm_medium: email (5), cpc (2), paid_social (2), Email (1), banner (1), paid-social (1), partner (1), qr (1)
  utm_campaign: demo_q4 (3), spring_show (2), winter_guide_2026 (2), brand (1), customer_stories (1), route_webinar (1), routes (1), welcome-series (1), welcome_series (1)
Allowed utm_medium values (the default list): email, cpc, paid_social, organic_social, social, display, affiliate, referral, partner, video, sms, event, print, qr

Rows with problems
  row 4      https://www.copperleaf.example/start?utm_source=Newsletter&utm_medium=Email&utm_campaign=welcome_series
             utm_source "Newsletter" is written "newsletter" on other links; utm_medium "Email" is written "email" on other links
  row 5      https://www.copperleaf.example/start?utm_source=newsletter&utm_medium=email&utm_campaign=welcome-series
             utm_campaign "welcome-series" is written "welcome_series" on other links
  row 7      https://www.copperleaf.example/demo?utm_source=social_ads&utm_medium=paid-social&utm_campaign=demo_q4
             utm_medium "paid-social" is written "paid_social" on other links; utm_medium "paid-social" is not on the allowed list
Capped: 9 more links with a problem are not shown.
```

Links are read as text. The server has no code that could open one.

### find_duplicates

| Argument | Type | Meaning |
|---|---|---|
| `file` | text | An export of accounts, contacts or leads. Required. |
| `limit` | whole number | Groups to list. Default 10, at most 50. |
| `close_names` | true or false | Also link names that are spelled almost the same. Default false. |
| `email_domains` | true or false | Also link records whose emails share a company domain. Default false. |
| `max_shared` | whole number | A value on more records than this is too common to mean a duplicate. Default 25, at most 2,000. The engine compares every pair of records that share a value, so a higher number could not be held in memory. |
| `ignore_values` | list of text | Values that must never link records, such as a switchboard number or a shared mailbox. At most 100 values of at most 200 characters each. |
| `name_column`, `website_column`, `email_column`, `phone_column`, `first_name_column`, `last_name_column`, `company_column`, `address_column`, `city_column`, `postal_column` | text | Name a column yourself. |

```json
{ "name": "find_duplicates", "arguments": { "file": "crm-accounts.csv", "limit": 3 } }
```

```
File: crm-accounts.csv
Records: 12
Matching on: Account Name (name), Website (website), Billing Email (email), Phone (phone)

Duplicate groups: 3 (2 strong, 1 to review)
Records in a group: 6 (50.0% of the file)
Extra records if every group were merged: 3
A strong match shares an email, or two different kinds of signal. A group to review shares one.

Group 1. Strong match. 2 records
  Why: Same website: copperleaf.example; Same phone: 5550100141; Same name: copperleaf freight
  row 2      Copperleaf Freight | https://www.copperleaf.example | accounts@copperleaf.example | (555) 010-0141
  row 4      Copperleaf Freight, Inc. | copperleaf.example/about | 555.010.0141

Group 2. Strong match. 2 records
  Why: Same email: office@tidewaterlooms.example; Same name: tidewater looms
  row 3      Tidewater Looms | tidewaterlooms.example | office@tidewaterlooms.example | 555-010-0142
  row 7      Tidewater Looms LLC | OFFICE@tidewaterlooms.example

Group 3. Needs review. 2 records
  Why: Same phone: 5550100148
  row 9      Hollowbrook Dairy Co-op | hollowbrook.example | ap@hollowbrook.example | 555-010-0148
  row 12     Hollowbrook Feed and Seed | 555-010-0148
```

`ignore_values` is for a value many unrelated records share, such as a switchboard number, a shared mailbox or a parent company's website. Each value is cleaned the way its column is, so `(555) 010-0148` on the list also covers `555.010.0148` in the file. An email address is only an email. Digits and phone punctuation are a phone number. Anything else is tried as a website, a name and a street address, and a listed website also stops its email domain from linking when `email_domains` is on. The result says how many values were used and how many matched nothing in the file.

```json
{ "name": "find_duplicates", "arguments": { "file": "crm-accounts.csv", "limit": 1, "ignore_values": ["(555) 010-0148", "frontdesk@nowhere.example"] } }
```

```
File: crm-accounts.csv
Records: 12
Matching on: Account Name (name), Website (website), Billing Email (email), Phone (phone)

Duplicate groups: 2 (2 strong, 0 to review)
Records in a group: 4 (33.3% of the file)
Extra records if every group were merged: 2
A strong match shares an email, or two different kinds of signal. A group to review shares one.
Ignored values: 2 values used, 1 matched nothing in the file. A listed value links no records.

Group 1. Strong match. 2 records
  Why: Same website: copperleaf.example; Same phone: 5550100141; Same name: copperleaf freight
  row 2      Copperleaf Freight | https://www.copperleaf.example | accounts@copperleaf.example | (555) 010-0141
  row 4      Copperleaf Freight, Inc. | copperleaf.example/about | 555.010.0141

Capped: 1 more group is not shown.
```

Without the list this file has 3 groups. The third was two different companies on one phone number.

A group is a set of records that are likely the same company or person. Likely is not certain. Look at a group before you merge anything. This tool only reports. To merge, use the [Dedupe CLI](https://github.com/shenrydev/dedupe-cli) yourself.

A cell that starts with `=` or `+` is shown as the plain text it is. Nothing is written to a file, so there is nothing for a spreadsheet to run.

### audit_lead_routing

| Argument | Type | Meaning |
|---|---|---|
| `file` | text | An export of leads. Required. |
| `rules` | text | Path of your routing rules, a `.json` file under the root. Required. At most 64 KB. |
| `unassigned` | list of text | Owner values that mean no owner, such as `"Unassigned"` or the name of a queue. An empty cell always does. |
| `limit` | whole number | Rows with problems to list. Default 10, at most 50. |
| `owner_column`, `territory_column`, `name_column` | text | Name a column yourself. |

```json
{ "name": "audit_lead_routing", "arguments": { "file": "routed-leads.csv", "rules": "routing-rules.json", "unassigned": ["Lead Queue"], "limit": 4 } }
```

```
File: routed-leads.csv
Leads: 30
Rules: routing-rules.json ("Example territories"), 4 owners, 4 territories
Columns used: Owner (owner), Territory (territory), Company (name)
Read as no owner: an empty cell, Lead Queue
The rules are the ones in the rules file. This tool checks leads against them and does not judge the rules.

Leads with a problem: 12 of 30 (40.0%)
Leads with an owner the rules name for their territory: 18 of 30 (60.0%)

Problem                          Leads
Owner is not one the rules name      6
No owner                             4
No rule covers the lead              3
A lead with two problems is counted in both lines.

Owner           Leads  As the rules say  Wrong owner  No rule
Juniper Vale        7                 5            2        0
Otto Fenwick        7                 5            2        0
Marisol Quince      6                 3            1        2
Pia Hollis          1                 0            1        0
Bram Thistle        5                 5            0        0

Territories no rule covers: Overseas (2), (empty) (1)

Rows with problems (most problems first)
  row 23     Quillfeather Schools | Overseas | (no owner)
             No owner; No rule covers the territory Overseas
  row 7      Embergate Kitchens | East | Juniper Vale
             The rules give East to Marisol Quince, Bram Thistle, not to Juniper Vale
  row 9      Hollowbrook Dairy Co-op | West | (no owner)
             No owner. The rules give West to Juniper Vale
  row 11     Windlass Marine Parts | Overseas | Marisol Quince
             No rule covers the territory Overseas
Capped: 8 more rows with a problem are not shown.
```

The rules are a JSON file you write. See [sample/routing-rules.json](sample/routing-rules.json):

```json
{
  "name": "Example territories",
  "owners": [
    { "owner": "Juniper Vale", "territories": ["West"] },
    { "owner": "Bram Thistle", "territories": ["North", "East"] }
  ]
}
```

Each owner is listed once with the territories they cover. Two owners may share a territory, and then either is right. Names are compared without regard to letter case. A file may also carry a `name` and `notes`. Any other key is refused.

A lead is checked by its territory column and its owner column:

- **Owner is not one the rules name.** Some owner in the rules covers the territory, and the lead sits with someone else.
- **No owner.** The owner cell is empty or holds a value you listed in `unassigned`.
- **No rule covers the lead.** The territory is empty, or no owner in the rules covers it.

The tool checks leads against the rules as written. It does not judge the rules, and it reassigns nothing.

### check_forecast

| Argument | Type | Meaning |
|---|---|---|
| `file` | text | An export of opportunities with a forecast category column. Required. |
| `today` | text | The date to measure from, as `YYYY-MM-DD`. Required. |
| `period_end` | text | The last day of the forecast period, as `YYYY-MM-DD`. Without it, close dates after the period are not checked. |
| `stale_days` | whole number | Days without activity before a deal is stale. Default 30. |
| `stages` | list of text | Your open stages in order, earliest first. The first half counts as early for a commit deal. |
| `commit_from` | text | With `stages`: the earliest stage that supports commit. |
| `commit_probability` | whole number | Without `stages`, when the file has a probability column: a stage whose median probability is under this is early. Default 50. |
| `closed_stages` | list of text | Stage names that mean closed. Default: any stage with the whole word closed, won or lost anywhere in it, in any letter case, such as "7 - Closed Won" or "Deal Won". Give this list when an open stage has one of those words. |
| `commit_values` | list of text | Category values that mean commit. Default: commit, committed, commitment. |
| `best_case_values` | list of text | Category values that mean best case. Default: best case, bestcase, best, upside. |
| `day_first` | true or false | Read `3/4/2026` as 3 April, not March 4. Default false. |
| `limit` | whole number | Worst rows to list. Default 10, at most 50. |
| `category_column`, `name_column`, `stage_column`, `amount_column`, `close_date_column`, `last_activity_column`, `next_step_column`, `owner_column`, `probability_column` | text | Name a column yourself. |

`today` is required and has no default. The tool never reads the clock, so the same file and the same arguments give the same result on any day and any machine. A test checks this.

```json
{ "name": "check_forecast", "arguments": { "file": "forecast.csv", "today": "2026-12-15", "period_end": "2026-12-31", "limit": 3 } }
```

```
File: forecast.csv
Deals: 22 (20 open, 2 closed)
Today: 2026-12-15
Period ends: 2026-12-31
Columns used: Forecast Category (forecast category), Opportunity Name (name), Stage (stage), Amount (amount), Close Date (close date), Last Activity (last activity), Next Step (next step), Owner (owner), Probability (probability)
Closed stages: any stage with the whole word "closed", "won" or "lost" in it, such as "7 - Closed Won"
Early stages for a commit deal: Qualification, Discovery (stages whose median probability is under 50)
This checks record keeping only. It does not predict which deals will close.

Commit and best case deals with a problem: 8 of 15 (53.3%)

Category                  Open deals    Amount  With a problem  Amount with a problem
Commit                             9   293,000               5                135,000
Best case                          6  87,750.5               3                 40,000
Other value, not checked           4    57,500
No category, not checked           1     8,000
Other values: Pipeline (2), Omitted (1), Stretch (1)

Problem                           Commit  Best case
Close date in the past                 1          1
Close date after the period ends       1          1
No close date                          1          0
Commit in an early stage               2
No activity in over 30 days            1          1
No activity date                       0          0
No next step                           1          1
No amount                              0          1
A deal with two problems is counted in both lines.
Could not read: 1 close date. Those cells were not checked.

Owner           Commit and best case  With a problem  Amount with a problem
Otto Fenwick                       3               3                 55,000
Bram Thistle                       5               2                 63,000
Juniper Vale                       4               2                 31,000
Marisol Quince                     3               1                 26,000

Worst rows (commit first, then most problems, then largest amount)
  row 3      Tidewater Looms expansion | Commit | Proposal | Otto Fenwick | 32,000
             Close date 2026-11-30 is in the past; No activity in 74 days; No next step
  row 10     Hollowbrook Dairy renewal | Commit | Negotiation | Bram Thistle | 40,000
             Close date 2027-01-15 is after the period ends on 2026-12-31
  row 4      Bluefin Cabinetry new logo | Commit | Discovery | Marisol Quince | 26,000
             Commit in an early stage (Discovery)
Capped: 5 more flagged rows are not shown.
```

Only open deals in commit and best case are checked. Deals in any other category are counted and left alone. Category values are compared without regard to letter case or punctuation, so `Best Case` and `best-case` are one value.

The early stage check applies to commit deals only. It runs when you give `stages`, or when the file has a probability column to order the stages by. Otherwise the result says it was not checked.

This tool checks record keeping. It does not predict which deals will close, and a deal with no problem listed is not a deal that will close.

### data_health

| Argument | Type | Meaning |
|---|---|---|
| `file` | text | Any CSV, TSV or TXT table under the root. Required. |
| `limit` | whole number | Columns to list, least clean first. Default 20, at most 50. |
| `placeholders` | list of text | The values to count as placeholders. This replaces the default list. |
| `email_columns` | list of text | Columns to check as email addresses, each a header or a position. This replaces the guess. An empty list turns the check off. |
| `phone_columns` | list of text | Columns to check as phone numbers, each a header or a position. This replaces the guess. An empty list turns the check off. |

```json
{ "name": "data_health", "arguments": { "file": "contacts.csv" } }
```

```
File: contacts.csv
Rows: 20 (not counting the header row)
Columns: 10
Checked as email: Email
Checked as phone: Phone, Fax
Placeholder values looked for (the default list): n/a, na, #n/a, none, null, nil, undefined, unknown, tbd, todo, test, testing, asdf, xxx, -, --, ?, .

Cells filled: 174 of 200 (87.0%)
Clean cells: 155 of 200 (77.5%)
A clean cell is filled, is not a placeholder, has no spaces around it, and reads as an email or phone number where the column is one.
Placeholder cells: 10
Emails and phone numbers that could not be read: 6
Cells with spaces around the value: 3
Columns with at least one cell that is not clean: 8 of 10
Columns with no value at all: Fax

Columns, least clean first
Column       Checked as       Filled  Distinct  Placeholder  Not valid  Spaces        Clean
Fax          phone          0 (0.0%)         0            0          0       0     0 (0.0%)
Email        email        19 (95.0%)        19            1          4       1   13 (65.0%)
Title        text         19 (95.0%)        17            4                  0   15 (75.0%)
Phone        phone        19 (95.0%)        19            1          2       0   16 (80.0%)
Country      text         17 (85.0%)         2            0                  0   17 (85.0%)
Lead Source  text        20 (100.0%)         6            2                  1   17 (85.0%)
First Name   text        20 (100.0%)        20            1                  1   18 (90.0%)
Last Name    text        20 (100.0%)        20            1                  0   19 (95.0%)
Contact ID   text        20 (100.0%)        20            0                  0  20 (100.0%)
Company      text        20 (100.0%)        20            0                  0  20 (100.0%)

Examples (up to 3 for each column)
  Email: row 5 "theo.larkin@" (not an email address); row 7 "ines.varga at embergate.example" (not an email address); row 11 "N/A" (placeholder)
  Title: row 5 "n/a" (placeholder); row 6 "TBD" (placeholder); row 10 "None" (placeholder)
  Phone: row 6 "555-01" (not a phone number); row 8 "call the front desk" (not a phone number); row 13 "unknown" (placeholder)
  Lead Source: row 6 "test" (placeholder); row 16 "-" (placeholder); row 19 "Referral" (spaces around the value)
  First Name: row 4 "Mina" (spaces around the value); row 6 "Test" (placeholder)
  Last Name: row 6 "Test" (placeholder)
```

What each number means:

- **Filled.** The cell holds something other than spaces.
- **Distinct.** Different values among the filled cells, after dropping spaces around each value. Letter case counts.
- **Placeholder.** The whole cell is one of the placeholder values, compared without regard to letter case. The default list is in the result.
- **Not valid.** In an email column, a cell that is not shaped like one address. In a phone column, a cell that does not hold 7 to 15 digits with only spaces, brackets, dots, hyphens, a leading plus sign and an extension such as `x12`. Other columns are not checked this way.
- **Spaces.** The cell has a space before or after its value.
- **Clean.** Filled, and none of the above.

A column is checked as an email when its header ends in "email" or "email address", and as a phone when it ends in "phone", "phone number", "mobile", "mobile number", "telephone", "tel", "fax" or "cell". Name the columns yourself when the guess is wrong.

The email check looks at the shape of the text only. Nothing is looked up and no message is sent, so a well-shaped address can still be one that does not exist. The phone check does not know any country's numbering plan.

### explain_match

| Argument | Type | Meaning |
|---|---|---|
| `file` | text | An export of accounts, contacts or leads. Required. |
| `row` | whole number | The record to explain, by its row in the file. Row 1 holds the column names, so the first record is row 2, unless the file has blank rows: they are counted, as a spreadsheet program counts them. A blank row holds no record, and the tool says so, whether it is before the first record or between two. Required. |
| `close_names`, `email_domains`, `max_shared`, `ignore_values` | | The same as in `find_duplicates`. Give the same ones to explain a group that tool reported. |
| `name_column`, `website_column`, `email_column`, `phone_column`, `first_name_column`, `last_name_column`, `company_column`, `address_column`, `city_column`, `postal_column` | text | Name a column yourself. |

```json
{ "name": "explain_match", "arguments": { "file": "crm-accounts.csv", "row": 4 } }
```

```
File: crm-accounts.csv
Records: 12
Matching on: Account Name (name), Website (website), Billing Email (email), Phone (phone)

Row 4: Copperleaf Freight, Inc. | copperleaf.example/about | 555.010.0141

Cleaned values on this row
  Website  copperleaf.example  On 2 rows. Links this row.
  Phone    5550100141          On 2 rows. Links this row.
  Name     copperleaf freight  On 2 rows. Links this row.

Group 1. Strong match. 2 records, on rows 2, 4.

Tied to
  row 2      Copperleaf Freight | https://www.copperleaf.example | accounts@copperleaf.example | (555) 010-0141
    Same website: copperleaf.example
    Same phone: 5550100141
    Same name: copperleaf freight
    Strong on its own: the same email, or two kinds of value agree.
A group is a strong match only when strong ties join all of its records.
```

The values shown are the cleaned ones the records were compared on, not the cells as typed. Each value says whether it links this row, is on this row only, is on the ignore list, or is on too many rows to count. A tie is strong on its own when the two rows share an email, or agree on two different kinds of value. A row in no group gets the same list of values and a line that says nothing linked it. At most 20 tied rows are listed.

### funnel_conversion

| Argument | Type | Meaning |
|---|---|---|
| `file` | text | An export of opportunities with a stage column. Required. |
| `stages` | list of text | Your stages in order, earliest first, ending with the stage that means won. 2 to 50 stages. Required. |
| `min_records` | whole number | A rate that starts from fewer records than this is marked as too few to trust. Default 30. |
| `stage_column` | text | Name the stage column yourself. |
| `furthest_stage_column` | text | The column that holds the furthest stage a record reached. It is used when a record's own stage is not in the order, as with a lost deal. |

```json
{ "name": "funnel_conversion", "arguments": { "file": "deal-history.csv", "stages": ["Qualification", "Discovery", "Proposal", "Negotiation", "Closed Won"] } }
```

```
File: deal-history.csv
Records: 48 (46 placed in the stage order, 2 left out)
Columns used: Stage (stage), Furthest Stage (furthest stage)
Stage order: Qualification, Discovery, Proposal, Negotiation, Closed Won
A record counts as having reached its own stage and every stage before it. Open records may still move on, so a rate can rise later.

Stage          Reached  Went on  To the next stage  Note
Qualification       46       40              87.0%
Discovery           40       30              75.0%
Proposal            30       24              80.0%
Negotiation         24       20              83.3%  too few to trust
Closed Won          20

First stage to last stage: 20 of 46 (43.5%)
Too few to trust: 1 rate starts from under 30 records. Change the line with min_records.
Placed by the furthest stage column: 12 records whose own stage is not in the order.
Left out, stage not in the order: Closed Lost (2)
The file does not say how far those records got. Leaving them out makes the rates look higher than they are.
```

The stage order is yours. The tool does not guess it. A record counts as having reached its own stage and every stage before it, so the count for a stage is every record at that stage or a later one. The rate beside a stage is the share of the records that reached it that also reached the next one.

An export shows where each record is today. A lost deal sits in a lost stage, and that does not say how far it got. If the file has a column for the furthest stage reached, the tool uses it for those records. Records it still cannot place are counted, listed by stage and left out, and the result says that leaving them out makes the rates look higher. Open records may still move on, so a rate can rise later.

`min_records` is a line you choose, not a statistical test. A rate marked as too few to trust is still shown.

### sales_cycle

| Argument | Type | Meaning |
|---|---|---|
| `file` | text | An export of opportunities with a created date, a close date and a result column. Required. |
| `segment_column` | text | A column to break the numbers down by, such as `Segment` or `Owner`. Default: no breakdown. It is never guessed. |
| `won_values` | list of text | Result values that mean won, matched exactly. Default: any value with the whole word won anywhere in it, such as "7 - Closed Won" or "Deal Won", unless not or no comes before it, and the value win. |
| `lost_values` | list of text | Result values that mean lost, matched exactly. Default: any value with the whole word lost anywhere in it, such as "8 - Closed Lost", a value that says not won, and the value loss. |
| `day_first` | true or false | Read `3/4/2026` as 3 April, not March 4. Default false. |
| `limit` | whole number | Segments to list. Default 20, at most 50. |
| `created_column`, `closed_column`, `result_column` | text | Name a column yourself. A stage column works as the result when its closed stages say won or lost. |

```json
{ "name": "sales_cycle", "arguments": { "file": "deal-history.csv", "segment_column": "Segment" } }
```

```
File: deal-history.csv
Deals: 48 (20 won, 14 lost, 14 neither and not measured)
Columns used: Created Date (created), Close Date (closed), Result (result), Segment (segment)
Won means: any value with the word "won" in it, unless "not" or "no" comes before it, or the value "win"
Lost means: any value with the word "lost" in it, or the value "loss"
Days are whole calendar days from the created date to the close date. A group with few deals gives a rough number, so read the deal count beside it.

Result        Deals measured  Median days  90th percentile  Shortest  Longest
Won                       18         45.5              172        20      182
Lost                      13           51              108        14      123
Won and lost              31           46              123        14      182

Close date before the created date: 2 rows (1 won, 1 lost), left out. Rows 17, 20.
Could not read a date: 1 won or lost row, left out.

Segment     Won  Median  90th  Lost  Median  90th
SMB           8      31    34     6      26    38
Mid-Market    5      50    72     5      55   108
Enterprise    5     124   182     2      90   123
```

Days are whole calendar days from the created date to the close date. The median is the middle value. The 90th percentile is the nearest rank: the smallest number of days that at least 90% of the deals closed within.

Only won and lost deals are measured. With no `won_values` or `lost_values`, the words decide: a value with the whole word won or lost anywhere in it, in any letter case, so `7 - Closed Won`, `Deal Won` and `closed_won` are all won. `Not won` counts as lost, a value with both words is left out, and a value that is only `win` or `loss` counts too. The result says which rule was used, in the "Won means" and "Lost means" lines. Values you pass are matched exactly, without regard to letter case or punctuation, and a result you do not pass keeps the word rule. A deal with any other result is counted and not measured. The sales cycle script in GTM Agent Skills reads won and lost by the same rule, so both give the same numbers on the same file.

A row whose close date is before its created date is counted, left out of every number and listed by row, up to 10 rows. That usually means a date was typed wrong or a record was back-dated. Rows with a missing date or a date that cannot be read are counted and left out too.

A segment with only a few deals gives a rough number. The deal count is shown beside each one so you can judge it.

### reverse_funnel

This tool reads no file. Every number in it is one you give.

| Argument | Type | Meaning |
|---|---|---|
| `target` | number | The revenue target for the period. Required. |
| `deal_size` | number | The average size of a won deal. Required. |
| `stages` | list of text | Your funnel stages in order, earliest first, ending with the stage that means won. 2 to 20 stages. Required. A name is checked as it is shown: characters that take no room or turn the text around are dropped first, a name with nothing left is refused, and two names that then read the same are refused as one stage named twice. |
| `rates` | list of numbers | The conversion rate in percent from each stage to the next: one number for each step, so one fewer than `stages`. Each is above 0 and at most 100. Required. |
| `stage_days` | list of numbers | The days it takes to move from each stage to the next: one number for each step, each from 0 to 3,650. Default: none. |
| `period_end` | text | The last day of the period, as `YYYY-MM-DD`. Default: none, and no create by dates are given. |
| `period_start` | text | The first day of the period. Needs `period_end`. With it, a stage that must exist before the period starts is marked. |
| `today` | text | The date to compare the create by dates with. Needs `period_end`. With it, a date that has passed is marked. The machine's date is never used. |

```json
{ "name": "reverse_funnel", "arguments": { "target": 500000, "deal_size": 18000, "stages": ["Lead", "Qualified lead", "Meeting", "Opportunity", "Closed won"], "rates": [25, 40, 50, 22], "stage_days": [5, 10, 21, 60], "period_start": "2027-01-01", "period_end": "2027-03-31", "today": "2026-12-29" } }
```

```
Target: 500,000 at an average deal size of 18,000
Deals needed: 28 (500,000 / 18,000 = 27.78, rounded up because part of a deal cannot be closed)
Lead needed: 2,526, to end with 28 deals at Closed won
Period: 2027-01-01 to 2027-03-31 (90 days). Today: 2026-12-29
Full cycle: 96 days from Lead to Closed won
Every figure is worked out at full precision. Each count is rounded up on its own from its exact figure, because part of a record cannot be created.

Stage           Rate to next  Needed     Exact  Days to close  Create by   Note
Lead                     25%   2,526  2,525.25             96  2026-12-25  in the past, and before the period starts
Qualified lead           40%     632    631.31             91  2026-12-30  before the period starts
Meeting                  50%     253    252.53             81  2027-01-09
Opportunity              22%     127    126.26             60  2027-01-30
Closed won                        28     27.78              0  2027-03-31

The full cycle is 96 days and the period is 90 days long. Lead volume created on the first day of the period cannot close inside it.
Must exist before the period starts on 2027-01-01: Lead (2026-12-25), Qualified lead (2026-12-30). Volume created inside the period is too late for these at the stage lengths given.
Create by date already in the past: Lead (2026-12-25). Whatever did not exist by then cannot close inside the period at the stage lengths given.
```

The deals needed are the target divided by the deal size. Each earlier stage is the next stage divided by the rate between them. Every figure is worked out at full precision, and a count is rounded up only when it is shown, each one from its own exact figure and never from another rounded count. The `Exact` column shows the figure before rounding. The target, the deal size and each rate are shown with up to four decimal places, and a worked out figure with up to two. A figure under 0.01 is shown with two significant digits, so a small deal size or rate never prints as 0.

The create by date of a stage is the last day of the period less the days from that stage to the close. A stage whose date falls before the period starts needs volume that already exists. A date before `today` has passed, and whatever did not exist by then cannot close inside the period at the stage lengths given.

The same arguments always give the same result. Nothing is looked up, and no rate is suggested.

### pipeline_coverage

| Argument | Type | Meaning |
|---|---|---|
| `file` | text | An export of open deals with an amount column. Stage, close date and created date columns are used when the file has them. Required. |
| `target` | number | The revenue target for the period. Required. |
| `closed_won` | number | The amount already closed won in the period. Default 0. |
| `win_rate` | number | Your overall win rate in percent, from 0 to 100. Required. |
| `cycle_days` | number | The average days from creating a deal to closing it, from 0 to 3,660. Required. |
| `as_of` | text | The date the export was taken, as `YYYY-MM-DD`. Required. There is no default, so the same file and arguments always give the same answer. |
| `period_end` | text | The last day of the period, as `YYYY-MM-DD`. Required. |
| `average_deal` | number | The average size of a new deal. Default: none, and the new pipeline needed is given as an amount only. |
| `stage_rates` | list of text | A win rate for a stage, each written as the stage, an equals sign and a percent, such as `"Proposal=25"`. Up to 30. Default: every stage uses `win_rate`. |
| `closed_stages` | list of text | Stage names that mean a deal is closed. Default: any stage with the whole word closed, won or lost anywhere in it, in any letter case, such as "7 - Closed Won", "Deal Won" or "Won - verbal". Give this list when one of your open stages has one of those words. |
| `day_first` | true or false | `true` reads `3/4/2027` as 3 April, `false` as March 4. Default: worked out from the dates in the file. The result says which was used. |
| `limit` | whole number | Records to check to list by row. Default 10, at most 50. |
| `amount_column`, `stage_column`, `close_date_column`, `created_column` | text | Name a column yourself. |

```json
{ "name": "pipeline_coverage", "arguments": { "file": "open-deals.csv", "target": 1000000, "closed_won": 380000, "win_rate": 25, "cycle_days": 40, "as_of": "2027-02-15", "period_end": "2027-03-31", "average_deal": 35000, "stage_rates": ["Discovery=10", "Qualified=15", "Proposal=25", "Negotiation=45", "Contract sent=70"], "limit": 3 } }
```

```
File: open-deals.csv
Rows: 40 (40 open deals counted, 0 closed and left out, 0 left out as unreadable)
Columns used: Amount (amount), Stage (stage), Close date (close date), Created date (created)
As of 2027-02-15, with 44 days left to 2027-03-31. Win rate 25%, cycle 40 days.
The coverage needed is 1 divided by your own win rate, not a rule of thumb. A deal cannot close in time when its close date is after the period ends, or when it was created so recently that an average cycle runs past the end.

Target                           1,000,000
Closed won                         380,000
Left to close, the gap             620,000
Open pipeline                    1,469,000  40 deals
Cannot close in time               225,000  6 deals
Pipeline that can close in time  1,244,000  34 deals
Weighted pipeline                  398,050  each stage at its win rate
Expected landing                   778,050  closed won plus weighted pipeline
Expected shortfall                 221,950

Coverage you have: 2.37x of what is left to close, and 2.01x counting only pipeline that can close in time.
Coverage you need: 4.00x, which is 1 divided by the 25% win rate.
New pipeline needed: 887,800, the shortfall divided by the win rate.
New deals needed: 26, at an average deal of 35,000.
Last create date: 2027-02-19, 4 days after the as-of date. It is the period end less the 40 day cycle.

Cannot close in time: 6 deals, 225,000
  Close date after the period ends: 6 deals, 225,000
  Created too recently for the cycle: 0 deals, 0

Stage          Deals   Amount  Can close in time  Win rate  Weighted
Discovery          9  251,000            134,000       10%    13,400
Qualified         10  328,000            252,000       15%    37,800
Proposal          10  427,000            395,000       25%    98,750
Negotiation        7  304,000            304,000       45%   136,800
Contract sent      4  159,000            159,000       70%   111,300

Records to check: 5 deals
  Close date before the as-of date: 3 deals, 69,000
  No amount: 1 deal
  No close date: 1 deal, 31,000
  row 7      Proposal | 27,000 | close 2027-02-05
             Close date before the as-of date
  row 11     Qualified | no amount | close 2027-03-15
             No amount
  row 21     Proposal | 31,000
             No close date
Capped: 2 more records are not shown.
```

The gap is the target less what is closed won. The coverage you have is the open pipeline divided by the gap. The coverage you need is 1 divided by your own win rate: 4.00x at 25%. A fixed rule of thumb such as 3x is only right at a win rate of one in three.

A deal cannot close in time when its close date is after the period ends, or when it was created so recently that an average cycle runs past the end. Those deals are counted on their own and left out of the pipeline that can close in time and of the weighted pipeline. A check that needs a column the file does not have is reported as not checked.

The weighted pipeline is each deal's amount times the win rate of its stage, for the deals that can close in time. A stage with no rate of its own uses `win_rate`. The expected landing is closed won plus the weighted pipeline, and the expected shortfall is the target less the landing. New pipeline closes at the overall win rate, so the new pipeline needed is the shortfall divided by it. The last create date is the period end less the cycle.

Closed deals are left out and counted. A stage is closed when it has the whole word closed, won or lost anywhere in it, the same rule as the Pipeline Coverage Calculator, unless you give `closed_stages`. A row whose amount or date cannot be read is counted and left out.

Amounts and dates are read by the same rules as the Pipeline Coverage Calculator, so the same file gives the same totals in both. A test checks this on a file of mixed formats.

- An amount may carry a currency sign or a three letter code at either end, spaces or apostrophes between groups, and either a point or a comma as the decimal mark: `$12,500.00`, `12 500`, `1.250,50`, `EUR 2000`, `1'000`. A percent such as `25%`, a negative amount, an amount in brackets and anything else that is not a plain amount of zero or more is not read.
- A date may be written year first (`2027-03-09`, `2027/03/09`, `2027.03.09`), as two numbers and a year (`3/9/2027`, `3-9-2027`, `3.9.27`), or with a month name (`9 Mar 2027`, `9-Mar-2027`, `March 9, 2027`). A time after the date is ignored. A year of two digits is in this century. Dates before 1990 or after 2100 are not read.
- For two numbers and a year, the day comes first only when a first number in the file is above 12 and no second number is. Otherwise the month comes first. When no date in the file settles it, the result says the dates were read month first. `day_first` sets the order yourself.

A deal with no amount counts as 0 and is listed under records to check, with deals whose close date is before `as_of` and deals with no close date.

### systems_scorecard

This tool reads no file. It scores answers to thirty fixed questions in six areas: CRM data quality, lead routing and speed to lead, pipeline and forecasting, reporting and attribution, tools and automation, and AI and agent readiness. The questions and their four answer levels are in the tool's schema, one key for each question, so an MCP client can read them to you.

| Argument | Type | Meaning |
|---|---|---|
| `answers` | object | One answer for each question you can answer, keyed by the question id. An answer is the level that fits, `0` to `3`, or `"n"` for not sure, or `"x"` for does not apply. Required. |
| `limit` | whole number | Ranked gaps to list in full. Default 10, at most 30. |

The example is a made-up company. Its answers are in `lib/questions.js`:

```json
{
  "name": "systems_scorecard",
  "arguments": {
    "answers": {
      "crm-duplicates": 1, "crm-required-fields": 2, "crm-ownership": 1, "crm-definitions": 0, "crm-stale-records": 1,
      "routing-assignment": 3, "routing-response-time": 1, "routing-target": 0, "routing-after-hours": 0, "routing-existing-accounts": 2,
      "pipeline-stage-criteria": 2, "pipeline-close-dates": 1, "pipeline-forecast-method": 2, "pipeline-loss-reasons": 3, "pipeline-handoff": 1,
      "reporting-one-source": 1, "reporting-lead-source": 2, "reporting-attribution": "n", "reporting-funnel": 1, "reporting-partner-payouts": "x",
      "tools-inventory": 3, "tools-sync-failures": 0, "tools-manual-work": 1, "tools-change-control": 1, "tools-access": 2,
      "ai-written-rules": 0, "ai-undo": "n", "ai-data-readiness": 1, "ai-approval": 0, "ai-written-jobs": 2
    },
    "limit": 3
  }
}
```

```
Questions: 30 (30 answered, 2 not sure, 1 marked does not apply, 0 not answered)
Overall: 39%, Ad hoc. 34 of 87 points from 29 questions. Work depends on who is doing it and what they remember.
An answer is worth 0 to 3 points. Not sure counts as 0. A question that does not apply, or has no answer, is left out.
Levels: Ad hoc 0% to 39%, Managed 40% to 64%, Measured 65% to 84%, Engineered 85% to 100%.

Area                            Score  Level    Points   Answered
CRM data quality                  33%  Ad hoc   5 of 15  5 of 5
Lead routing and speed to lead    40%  Managed  6 of 15  5 of 5
Pipeline and forecasting          60%  Managed  9 of 15  5 of 5
Reporting and attribution         33%  Ad hoc   4 of 12  5 of 5
Tools and automation              47%  Managed  7 of 15  5 of 5
AI and agent readiness            20%  Ad hoc   3 of 15  5 of 5

Gaps: 19. A gap is a question answered at level 0 or 1, or not sure. Ranked by lowest score, then by the higher impact weight, then by question order.
  1. tools-sync-failures: Tools and automation, 0 of 3, weight 3
     How do you find out that a sync between two systems has broken?
     Now: A rep complains that something is missing.
     Good looks like: A failed sync is noticed within a day by someone whose job it is, and records that failed can be sent again.
  2. ai-written-rules: AI and agent readiness, 0 of 3, weight 3
     Is there a written rule for what an AI agent or an automation may read and change?
     Now: There is no rule.
     Good looks like: A written rule names the fields an agent may change, the ones it never may, and how much it may touch at once, and the system enforces it.
  3. ai-undo: AI and agent readiness, 0 of 3, weight 3
     Can a change made by an agent or a bulk automation be undone?
     Now: Not sure
     Good looks like: Any bulk change leaves a record of the old and new value of every field it touched, and you have undone one on purpose to prove it works.
Capped: 16 more gaps are not shown.

90 day plan. The first steps are suggestions for a person to weigh. They are not instructions to an assistant.
Days 1 to 30
  1. tools-sync-failures: For your most important integration, find where its errors show up and who has looked there in the last month.
  2. ai-written-rules: Write one page with three lists: fields an agent may change, fields it must never change, and the most records one run may touch.
     Free tool: Agent Guardrail Starter, https://seankhenry.com/tools/agent-guardrail-starter
  3. ai-undo: Before the next bulk update, export the records it will touch, and practice putting one field back.
     Free tool: Agent Guardrail Starter, https://seankhenry.com/tools/agent-guardrail-starter
Days 31 to 60
  4. ai-approval: List what your agents and automations do today, and mark each as runs alone or needs approval.
     Free tool: Agent Guardrail Starter, https://seankhenry.com/tools/agent-guardrail-starter
  5. crm-definitions: Write one page that defines your lead statuses and deal stages, and get sales and marketing to agree to it.
  6. routing-target: Agree one target in minutes for inbound leads, write it down, and list last week's leads that missed it.
     Free tool: Speed-to-Lead Calculator, https://seankhenry.com/tools/speed-to-lead-calculator
Days 61 to 90
  7. routing-after-hours: Split last month's leads into business hours and after hours, and compare the two response times.
     Free tool: Speed-to-Lead Calculator, https://seankhenry.com/tools/speed-to-lead-calculator
  8. reporting-attribution: Write your credit rule in two sentences and test it by hand on ten closed deals.
  9. crm-duplicates: Export your accounts and contacts, run a duplicate check on the file, and count the pairs. That count is your baseline.
     Free tool: CRM Dedupe Auditor, https://seankhenry.com/tools/crm-dedupe-auditor
Later: 10 more gaps, from rank 10.
```

An answer is worth 0 to 3 points. Not sure is worth 0, because a system nobody can describe cannot be relied on. A question marked does not apply is left out, and so is a question with no answer. A score is the points earned divided by the points available, as a whole percent. The four levels are Ad hoc from 0%, Managed from 40%, Measured from 65% and Engineered from 85%.

A gap is a question answered at level 0 or 1, or not sure. Gaps are ranked by lowest score first, then by the higher impact weight, then by question order. The weight is 1, 2 or 3 and is fixed for each question. It never changes a score. The plan puts ranks 1 to 3 in the first 30 days, 4 to 6 in days 31 to 60 and 7 to 9 in days 61 to 90.

The same answers always give the same result. The first steps are fixed suggestions for a person to weigh, and the result says so, in the text and in a `note` field of the structured data. They are not instructions to the assistant. An unknown question id, or an answer that is not one of the six allowed values, is refused.

### sales_capacity

This tool reads no file. Every number in it is one you give. It holds no benchmarks.

| Argument | Type | Meaning |
|---|---|---|
| `first_month` | text | The first month of the period, as `YYYY-MM`. Required. |
| `quota` | number | What one fully ramped rep is asked to book in a year. Required. |
| `attainment` | number | The percent of quota you expect a ramped rep to book, from 0 to 1,000. Required. |
| `months` | whole number | Months in the period, 1 to 36. Default 12. |
| `target` | number | The bookings target for the period. Default: none, and capacity is reported with no gap. |
| `ramp` | list of numbers | The percent of full productivity in each month on the team, in order, up to 36 months. After the list ends a rep is fully ramped. Default: fully ramped from the first month. |
| `non_selling` | number | The percent of time not spent selling. Default: none. |
| `seasonality` | list of numbers | Twelve weights, January to December. Only their size against each other matters. Default: every month the same. |
| `ramped_reps` | number | Reps who are fully ramped today. Default: none. |
| `ramping` | list of rows | Reps still ramping: a `start` month and a number of `reps` for each group, up to 30 rows. |
| `attrition` | number | The percent of reps who leave in a year. Default: none. |
| `backfill_months` | whole number | Months a leaver's seat stays empty, 0 to 36. Default: none, and leavers are not replaced. |
| `planned_hires` | list of rows | Hires already planned: a `start` month and a number of `reps` for each, up to 30 rows. |
| `earliest_hire` | text | The first month a new hire could start, as `YYYY-MM`. Default: the first month of the period. |
| `currency` | text | `USD`, `EUR`, `GBP`, `CAD` or `AUD`. Default `USD`. It changes the sign and nothing else. |
| `name` | text | A name for the plan, shown in the result. |
| `limit` | whole number | Start months to list for a new hire. Default 36. |

```json
{ "name": "sales_capacity", "arguments": { "first_month": "2027-01", "months": 12, "target": 6800000, "quota": 900000, "attainment": 80, "ramp": [0, 25, 50, 75, 100], "non_selling": 8, "seasonality": [0.8, 0.9, 1.1, 0.9, 1, 1.2, 0.8, 0.7, 1.1, 1, 1.1, 1.4], "ramped_reps": 5, "ramping": [{ "start": "2026-11", "reps": 2 }, { "start": "2026-12", "reps": 1 }], "attrition": 15, "backfill_months": 2, "planned_hires": [{ "start": "2027-02", "reps": 1 }, { "start": "2027-04", "reps": 1 }], "earliest_hire": "2027-03", "limit": 4 } }
```

```
Answer: Short by $1,067,281. You need 3 more hires starting in Mar 2027 (2.64 before rounding up).
Period: Jan 2027 to Dec 2027 (12 months)
Bookings target: $6,800,000
Expected bookings: $5,732,719
Gap to target: $1,067,281
One fully ramped rep, in an average month: $55,200 ($900,000 / 12 x 80% x (1 - 8%))
Ramp: 0%, 25%, 50%, 75%, 100% by month on the team, then 100%
Seasonality weights, January to December: 0.8, 0.9, 1.1, 0.9, 1, 1.2, 0.8, 0.7, 1.1, 1, 1.1, 1.4
Attrition: 15% a year, so 1.25% of each group of reps leaves each month. A seat is empty for 2 months, then filled by a rep at the first ramp month.
Reps on the team: 8 in the first month, 9.73 in the last
Ramped-equivalent reps, average over the period: 8.59
Reps expected to leave in the period: 1.52
Backfills that start in the period: 1.1
This is arithmetic on the numbers given. It is not a forecast, and it holds no benchmarks. Reps are counted in fractions, and only the hires needed are rounded up to whole people.

Capacity by month
Month     Reps on the team  Ramped-equivalent reps  Expected bookings  Cumulative bookings  Target left
Jan 2027                 8                    6.25           $276,000             $276,000   $6,524,000
Feb 2027               8.9                    6.91           $343,413             $619,413   $6,180,587
Mar 2027              8.79                     7.8           $473,806           $1,093,219   $5,706,781
Apr 2027              9.78                    8.19           $406,755           $1,499,974   $5,300,026
May 2027              9.76                    8.59           $474,358           $1,974,332   $4,825,669
Jun 2027              9.75                    9.01           $597,089           $2,571,420   $4,228,580
Jul 2027              9.74                    9.21           $406,898           $2,978,319   $3,821,681
Aug 2027              9.74                    9.44           $364,654           $3,342,973   $3,457,027
Sep 2027              9.74                    9.42           $572,280           $3,915,253   $2,884,747
Oct 2027              9.73                    9.42           $519,712           $4,434,965   $2,365,035
Nov 2027              9.73                    9.41           $571,256           $5,006,221   $1,793,779
Dec 2027              9.73                     9.4           $726,498           $5,732,719   $1,067,281

What each group of reps books in the period, with the backfills of its own leavers
Group                            Reps    Bookings
Fully ramped today                  5  $3,162,594
Still ramping, started Nov 2026     2  $1,196,348
Still ramping, started Dec 2026     1    $560,069
Planned hire, Feb 2027              1    $459,507
Planned hire, Apr 2027              1    $354,202

More hires needed: 3 (2.64 before rounding up)
One new hire who starts in Mar 2027 adds $404,898 by the end of Dec 2027, after ramp, attrition and backfill. $1,067,281 / $404,898 = 2.64, rounded up to 3. A hire who starts after Nov 2027 adds nothing in this period.
If every new hire starts in  One hire adds  Hires needed
Mar 2027                          $404,898  3 (2.64 before rounding up)
Apr 2027                          $354,202  4 (3.01 before rounding up)
May 2027                          $306,019  4 (3.49 before rounding up)
Jun 2027                          $256,555  5 (4.16 before rounding up)
Capped: 6 more start months are not shown.
Rounding up leaves some room, so not every hire has to start in Mar 2027. Working backwards from the end of the period, these are the latest start months that still close the gap with 3 hires:
  Hires 1 to 2: Mar 2027
  Hire 3: May 2027
```

A rep in the first month on the team works at the first percent in `ramp`, the next month at the second, and so on. Each month, the yearly attrition divided by 12 of a group leaves, counted on the size the group had when it joined the plan. Leavers work through the month. A seat stays empty for `backfill_months`, then a new rep starts at the first ramp month. Expected bookings for a month are the ramped-equivalent reps times quota / 12, times attainment, times the selling time, times that month's weight over the average weight.

The hires needed are the gap divided by what one new hire adds by the end of the period, rounded up, with the exact figure beside it. The latest start months work backwards from the end of the period and leave no room to spare. A gap under half a currency unit counts as on plan, because it is rounding and not a gap.

Money is shown and returned in whole units, and reps to two decimal places. The same arguments always give the same result. Nothing is looked up, and no rate is suggested.

### cac_payback_ltv

This tool reads no file. Every number in it is one you give. It holds no benchmarks and no targets, and it does not say what a good figure is.

| Argument | Type | Meaning |
|---|---|---|
| `spend` | list of rows | Sales and marketing spend for the period, up to 20 lines: an `amount`, and if you like a `name` and `in_cac`. A line with `in_cac` false is left out of CAC and shown. Required. |
| `customers` | number | New customers won in the same period. Required. |
| `revenue` | number | The average revenue from one account. Required. |
| `margin` | number | Gross margin in percent, from -100 to 100. Required. |
| `churn` | number | The percent of customers who leave, from 0 to 100. This is logo churn. Required. |
| `revenue_unit` | text | `month` or `year`. Default `month`. |
| `churn_unit` | text | `month` or `year`. Default `month`. A yearly rate is converted by compounding, not by dividing by 12. |
| `expansion` | number | The percent a staying account's revenue grows in a year. Default: none. |
| `discount` | number | A yearly discount rate in percent. When given, the headline lifetime value is discounted. Default: none. |
| `cap_months` | whole number | A cap on lifetime, 1 to 600 months. Default: none. |
| `currency` | text | `USD`, `EUR`, `GBP`, `CAD` or `AUD`. Default `USD`. It changes the sign and nothing else. |
| `name` | text | A name for this set of numbers, shown in the result. |
| `limit` | whole number | Months of the curve to list. Default 24. |

```json
{ "name": "cac_payback_ltv", "arguments": { "spend": [{ "name": "Paid media", "amount": 180000 }, { "name": "Sales team pay", "amount": 240000 }, { "name": "Marketing team pay", "amount": 96000 }, { "name": "Tools and software", "amount": 24000 }, { "name": "Brand and events", "amount": 60000, "in_cac": false }], "customers": 120, "revenue": 500, "margin": 80, "churn": 24, "churn_unit": "year", "expansion": 5, "discount": 10, "cap_months": 60, "limit": 14 } }
```

```
Answer: CAC $4,500. Paid back in 11.3 months on gross margin. Lifetime value $12,111, 2.7x CAC.
CAC: $4,500 ($540,000 / 120 customers)
Spend counted in CAC: 4 of 5 lines, $540,000 of $600,000. Left out: Brand and events ($60,000). With every line counted, CAC would be $5,000.
Revenue from one account: $500 a month. Gross margin: 80%. Margin from one account each month: $400.
Churn: 24% a year, which is 2.26% a month, converted by compounding.
Expansion: 5% a year, which is 0.41% a month.
Discount rate: 10% a year, which is 0.8% a month.
Cap on lifetime: 60 months.
Expected lifetime: 33 months inside the cap (44.2 months with no cap)
This is arithmetic on the numbers given. It holds no benchmarks and no targets, and it does not say what a good figure is. Churn here is logo churn, the share of customers who leave, and lifetime value is counted on gross margin, not on revenue.

Spend lines
Line                  Amount  In CAC
Paid media          $180,000  Counted
Sales team pay      $240,000  Counted
Marketing team pay   $96,000  Counted
Tools and software   $24,000  Counted
Brand and events     $60,000  Left out

Payback, three ways
Measure                        Value        How it is counted
Gross margin payback           11.3 months  CAC / (revenue from one account each month x gross margin). It ignores churn.
Simple revenue payback         9 months     CAC / revenue from one account each month. It ignores margin, so it is never the longer one.
Break-even month on the curve  Month 13     The first month where one customer's added up margin reaches CAC, with churn and expansion counted.

Lifetime value, each way
Variant                                               LTV  LTV to CAC  Headline
Not capped, not discounted                        $21,473        4.8x
Capped at 60 months                               $14,524        3.2x
Capped at 60 months and discounted at 10% a year  $12,111        2.7x  Yes

The curve: the margin one customer has brought in by the end of each month, with churn and expansion counted and no discount
Month  Margin in the month  Added up  CAC earned back
    1                 $400      $400  No
    2              $392.55   $792.55  No
    3              $385.24    $1,178  No
    4              $378.06    $1,556  No
    5              $371.02    $1,927  No
    6              $364.11    $2,291  No
    7              $357.32    $2,648  No
    8              $350.67    $2,999  No
    9              $344.13    $3,343  No
   10              $337.72    $3,681  No
   11              $331.43    $4,012  No
   12              $325.26    $4,338  No
   13              $319.20    $4,657  Yes
   14              $313.25    $4,970  Yes
Capped: 46 more months are not shown.

The arithmetic
  CAC = $540,000 / 120 customers = $4,500
  Margin from one account each month = $500 x 80% = $400
  Gross margin payback = $4,500 / $400 = 11.3 months
  Simple revenue payback = $4,500 / $500 = 9 months
  Monthly churn = 1 - (1 - 24%)^(1/12) = 2.26%. Dividing by 12 would give 2%, which is not the same thing.
  Expected lifetime with no cap = 1 / 2.26% = 44.2 months
  Expected lifetime inside the cap = the share of customers still there in each of the first 60 months, added up = 33 months
  Monthly expansion = (1 + 5%)^(1/12) - 1 = 0.41%
  Monthly discount rate = (1 + 10%)^(1/12) - 1 = 0.8%
  Lifetime value with no cap = $400 / (1 - (1 - 2.26%) x (1 + 0.41%)) = $21,473
```

CAC is the counted spend divided by the new customers. Gross margin payback is CAC divided by the margin from one account each month, and it ignores churn. Simple revenue payback divides by revenue and ignores margin. The break-even month is the first month where one customer's added up margin reaches CAC, with churn and expansion counted month by month, so it can be later than either payback.

For one customer, the expected margin in month t is the margin each month times ((1 - monthly churn) x (1 + monthly expansion)) to the power t - 1. Lifetime value is that series added up: over every month when there is no cap, over the first `cap_months` when there is one, and with month t divided by (1 + monthly discount rate) to the power t - 1 when a discount rate is given. The headline uses every input you gave: discounted when there is a discount rate, else capped when there is a cap, else uncapped. A sum with no end is reported as no finite figure, with the reason. A discounted sum with no cap has an end whenever each discounted month is worth less than the one before, also when the plain sum has none.

Money is shown and returned in whole units from 1,000 up, and to two decimal places below that. The same arguments always give the same result.

### sales_commission

It works out what each rep is paid under a commission plan. The plan is given as arguments. The deals come from a file under the root, or from a short list of rows, and with a list the tool reads no file. Every number in it is one you give. It holds no benchmarks, and it is not payroll, tax or legal advice.

| Argument | Type | Meaning |
|---|---|---|
| `file` | text | A file of closed deals: one row for each deal, with the rep and the amount. Give `file` or `deals`, not both. |
| `deals` | list of rows | Deal rows given in place of a file, at most 100: a `rep` and an `amount`, and if you like a `split`, a `date` and a `deal`. A negative amount is a clawback. |
| `reps` | list of rows | The reps in the plan, at most 50: a `name` and a `quota`, and if you like `on_target_commission`, `draw`, `draw_type` (`recoverable` or `non-recoverable`) and `balance`, the amount owed from earlier periods. Required. |
| `on_target_commission` | number | The commission at 100 percent of quota. A rep's base rate is this divided by the rep's quota. Give this or `base_rate`. A rep may have one of their own. |
| `base_rate` | number | The base rate itself, in percent of bookings, with at most four decimal places. |
| `tiers` | list of rows | The tiers, lowest first, at most 6: `from`, a percent of quota, and `multiplier`, the times the base rate it pays. The first tier starts at 0, and its `from` may be left out. Default: one tier from 0 at 1 times the base rate. |
| `tiers_pay` | text | `marginal`: each band of bookings is paid at its own tier's rate. `retroactive`: the highest tier reached pays on all bookings. Required when there is more than one tier. It is never assumed. |
| `threshold` | number | A percent of quota. Below it no commission is paid and no commission below zero is carried forward, while a draw and a balance brought forward are still settled. At or above it, commission is paid on all bookings from the first unit. Default: none. |
| `cap_amount` | number | A cap on each rep's commission from the tiers, as an amount. Give this or `cap_percent`, not both. Default: none. |
| `cap_percent` | number | The same cap as a percent of the rep's target commission. Default: none. |
| `currency` | text | `USD`, `EUR`, `GBP`, `CAD` or `AUD`. Default `USD`. It changes the sign and nothing else. |
| `period` | text | `month`, `quarter` or `year`. It is a label. Nothing is prorated. |
| `name` | text | A name for the plan or the period, shown in the result. |
| `limit` | whole number | Reps whose tier arithmetic is listed. Default 10, at most 50. |
| `rep_column`, `amount_column`, `split_column`, `date_column`, `deal_column` | text | Override a guessed column of the file. |

```json
{ "name": "sales_commission", "arguments": { "file": "commission-deals.csv", "name": "Q3 2027, made up", "period": "quarter", "on_target_commission": 20000, "tiers_pay": "marginal", "tiers": [{ "from": 0, "multiplier": 1 }, { "from": 100, "multiplier": 1.5 }, { "from": 150, "multiplier": 2 }], "threshold": 40, "cap_percent": 200, "reps": [{ "name": "Ana Okafor", "quota": 300000 }, { "name": "Ben Castillo", "quota": 300000, "draw": 6000, "draw_type": "recoverable" }, { "name": "Chidi Larsen", "quota": 400000, "on_target_commission": 26000 }, { "name": "Dana Whitfield", "quota": 250000, "draw": 5000, "draw_type": "recoverable", "balance": 3000 }, { "name": "Eli Novak", "quota": 150000, "draw": 8000, "draw_type": "non-recoverable" }], "limit": 2 } }
```

```
File: commission-deals.csv
Answer: Total payout $101,930 on $1,427,833.34 of bookings, about 7.14% of bookings. 5 reps, marginal tiers.
Plan: Q3 2027, made up
Deal rows: 14 given, 14 counted, 0 left out, 0 for a rep who is not in the plan
Columns used: rep (rep), amount (amount), split (split), date (date), deal (deal)
Period: one quarter. Every quota, on-target amount and draw is for this one quarter. Nothing is prorated.
Commission basis: on-target commission. A rep's base rate is the rep's on-target commission / the rep's quota. The plan's on-target commission is $20,000. 1 rep has an on-target amount of their own.
Tiers are marginal: each band of bookings is paid at its own tier's rate, and reaching a tier changes nothing below it.
  Tier 1: from 0% of quota up to 100%, 1 x the base rate
  Tier 2: from 100% of quota up to 150%, 1.5 x the base rate
  Tier 3: from 150% of quota and up, 2 x the base rate
Threshold: below 40% of quota nothing is paid. At 40% or above, commission is paid on all bookings, from the first unit.
Cap: commission from the tiers is capped at 200% of target commission.
Clawbacks: a deal row with a negative amount lowers the rep's bookings before the tiers are applied. Commission below zero is never taken out of a payout. It is carried forward as a balance the rep owes. A rep below the threshold gets zero commission whatever the bookings are, including below zero, so that rep is paid no commission and no commission below zero is carried forward.
Rounding: Every amount is held in whole cents. Each band's commission is rounded to the nearest cent, a half away from zero, and the rounded bands are added up. A tier boundary, a split credit, a percent cap and a base rate target are rounded to the cent the same way.
This is arithmetic on the plan and the deal rows given. It is not payroll, tax or legal advice, and the signed plan document is what counts. It holds no benchmarks and does not say whether a plan or a payout is good.

Team
Bookings                        $1,427,833.34
Team attainment                       101.99%
Commission, marginal tiers            $90,930
Total payout                         $101,930
Cost of commission          7.14% of bookings

By rep, marginal tiers
Rep                  Quota       Bookings  Attainment  From the tiers  Threshold or cap                          Commission  Draw and balance                         Payout  Effective rate
Ana Okafor        $300,000    $339,166.67     113.06%      $23,916.67  None                                      $23,916.67  None                                 $23,916.67           7.05%
Ben Castillo      $300,000        $96,000         32%          $6,400  Below the 40% threshold: $6,400 not paid          $0  Draw top-up $6,000, recoverable          $6,000           6.25%
Chidi Larsen      $400,000       $760,000        190%         $66,300  Capped at $52,000: $14,300 taken off         $52,000  None                                    $52,000           6.84%
Dana Whitfield    $250,000    $187,666.67      75.07%      $15,013.33  None                                      $15,013.33  $3,000 of the balance recovered      $12,013.33            6.4%
Eli Novak         $150,000        $45,000         30%          $6,000  Below the 40% threshold: $6,000 not paid          $0  Draw top-up $8,000, not recoverable      $8,000          17.78%
Team, 5 reps    $1,400,000  $1,427,833.34     101.99%        $117,630  $26,700 not paid                             $90,930  Top-ups $14,000, recovered $3,000      $101,930           7.14%

Commission by tier, marginal tiers
Rep           Tier and band                 Bookings in the band  Rate         Arithmetic                                           Commission
Ana Okafor    Tier 1: $0 to $300,000                    $300,000  about 6.67%  $300,000 x ($20,000 / $300,000) x 1 = $20,000           $20,000
Ana Okafor    Tier 2: $300,000 to $450,000            $39,166.67  10%          $39,166.67 x ($20,000 / $300,000) x 1.5 = $3,916.67   $3,916.67
Ben Castillo  Tier 1: $0 to $300,000                     $96,000  about 6.67%  $96,000 x ($20,000 / $300,000) x 1 = $6,400              $6,400
Ben Castillo  Below the threshold                                              32% is below 40%, so nothing is paid                    -$6,400
Capped: tier arithmetic for 3 more reps is not shown.

Draws and balances
Rep               Draw  Draw type        Balance brought forward  Commission  Top-up paid  Recovered  Written off  Balance carried forward      Payout
Ben Castillo    $6,000  Recoverable                           $0          $0       $6,000         $0           $0                   $6,000      $6,000
Dana Whitfield  $5,000  Recoverable                       $3,000  $15,013.33           $0     $3,000           $0                       $0  $12,013.33
Eli Novak       $8,000  Non-recoverable                       $0          $0       $8,000         $0       $8,000                       $0      $8,000
```

Every amount is held in whole cents and worked out in whole numbers, so nothing drifts. There is one rounding rule: to the nearest cent, a half away from zero. A deal's credit is its amount times its split, rounded once. A tier starts at the quota times its percent, rounded once. A band pays its bookings times the base rate times the multiplier, rounded once. An amount with more than two decimal places is refused in an argument and left out, by row, in a file. It is never rounded without a word. In a file the places are counted as written, zeros included, so `1.200` and `45.000` are left out too: either may be thousands written with a dot. The Sales Commission Calculator refuses such an amount too. A plan and deals whose commission, payout or team total would pass 50,000,000,000,000.00 are refused. Up to that amount every number in the structured result is the figure in the text, to the cent. Past about 70 million million a number can no longer hold every cent, and the limit is set below that.

A deal row is matched to a rep by name, ignoring capitals. A row for a rep who is not in the plan is counted apart and pays nothing. A row with a negative amount is a clawback: it lowers the rep's bookings before the tiers are applied. Commission below zero is never taken out of a payout. It is carried forward as a balance, unless the plan has a threshold and the rep is below it: a rep below the threshold gets zero commission whatever the bookings are, including below zero, and the result says no commission is paid and no commission below zero is carried forward for that rep. That speaks of commission only: a draw and a balance brought forward are still settled, so such a rep can still have a draw top-up, a balance carried forward and a payout. The team's amount not paid is what the threshold and the cap took off, rep by rep. A rep below the threshold with bookings below zero does not lower it: $8,000 not paid and such a rep with -$20 from the tiers is still $8,000 not paid, and the amount that was not charged is named beside it, as in `$8,000 not paid. -$20 below the threshold not charged`. The structured content holds the two as `team.notPaid` and `team.notCharged`, both zero or above. A date and a deal name are accepted and checked but not used in the result. A recoverable draw top-up is added to that balance, a non-recoverable one is written off, and commission above the draw repays the balance brought forward before it is paid out.

With `"tiers_pay": "retroactive"` the same plan and deals pay $111,930. The rules are the same as the Sales Commission Calculator, a browser tool in the same series, and this sample is that tool's example. The math is in one file, `lib/commission-plan.js`, that is the same file, byte for byte, in GTM Agent Skills. The same arguments and file always give the same result.

### compare_exports

It compares two exports of the same records, taken at two times, by a record ID column.

| Argument | Type | Meaning |
|---|---|---|
| `file` | text | The newer export. Required. |
| `before` | text | The older export. Required. |
| `id_column` | text | The column that holds the record ID in the newer export. Default: guessed from exact header names such as `ID` or `Account ID`. |
| `before_id_column` | text | The same column in the older export, by header or by position, when its header differs there. Default: the column with the same header text as in the newer export, so a header such as `7` is matched as a name and not read as a position. |
| `ignore_columns` | list of text | Headers of columns that are not compared, such as a last modified date. Up to 50. |
| `limit` | whole number | Records of each kind to list. Default 10, at most 50. |

```json
{ "name": "compare_exports", "arguments": { "file": "export-after.csv", "before": "export-before.csv", "ignore_columns": ["Modified"], "limit": 2 } }
```

```
File: export-after.csv
Older file: export-before.csv
Records: 12 in the older file, 12 in the newer file
Columns used: Account ID (record ID)
Compared: 5 columns that are in both files: Account Name, Owner, Stage, Amount, Close Date
Only in the newer file, so not compared: Next Step
Left out as asked: Modified
Records are matched by the ID column alone, and IDs are compared exactly. Cells are compared as text, so the same value written two ways counts as a change. This describes the two files. It does not say why anything changed.

Added: 2 (in the newer file only)
Removed: 2 (in the older file only)
Changed: 6 (in both, with at least one compared cell that differs)
Unchanged: 4

Changes by column
Column      Records changed
Stage                     3
Amount                    2
Close Date                2
Owner                     1

Changed records (row in the older file, row in the newer file)
  A-1001  row 2, row 2
    Stage: "Proposal" became "Negotiation"
  A-1003  row 4, row 4
    Stage: "Negotiation" became "Closed Won"
    Amount: "65000" became "61000"
    Close Date: "2027-02-26" became "2027-01-15"
Capped: 4 more changed records are not shown.

Added records (row in the newer file)
  A-1013  row 12  Maple Example Co | Chidi Larsen | Qualification
  A-1014  row 13  Nutmeg Example Co | Eli Novak | Discovery

Removed records (row in the older file)
  A-1006  row 7  Fir Example Co | Ben Castillo | Qualification
  A-1012  row 13  Larch Example Co | Ben Castillo | Discovery

Rows with no ID, left out: 0 in the older file, 1 in the newer file.
  Newer file, row 15
Rows that repeat an ID already seen in the same file, left out: 0 in the older file, 1 in the newer file. The first row with an ID is the one compared.
  Newer file, row 14
```

A record is known by the text in its ID cell, compared exactly. Every column whose header is in both files is compared, whatever the column order, and a column in only one file is listed and not compared. When the two ID columns have different headers, a column in one file with the header of the other file's ID column is listed as not compared, with that reason. Cells are compared as text with the spaces around them taken off, so `31000` and `31,000` count as a change. A cell is shown up to 40 characters, cleaned. When the two sides of a change are shown the same, the line also says where they first differ, with a short piece of each side around that place, or that they differ only in spacing or in characters that do not show. An ID is shown the same way, so two different IDs can look alike: when a listed ID holds characters that do not show, or is shown as the same text as another ID, the line says so after the row, as in `(this ID holds 1 character that does not show, and another ID is shown the same as this one)`, and the structured content carries `idCharactersNotShown` and `idShownLikeAnother` on that record. A row with no ID, and a later row that repeats an ID, is left out, counted and listed by row. A record whose ID changed shows as one removed and one added.

Both files are read through the same reader, with the same limits, and both must be inside the root. The comparing is in one file, `lib/export-diff.js`, that is the same file, byte for byte, in GTM Agent Skills.

### renewals

It lays the renewals in an export of accounts out on a calendar.

| Argument | Type | Meaning |
|---|---|---|
| `file` | text | An export with a renewal date column. Account and amount columns are used when the file has them. Required. |
| `as_of` | text | The date to count from, as `YYYY-MM-DD`. Required. There is no default, so the same file and arguments always give the same answer. |
| `months` | whole number | Months in the window, counting the month of `as_of`. Default 12, at most 60. |
| `notice_days` | whole number | Your notice period in days, up to 3,650. With it, the renewals from `as_of` to that many days after it are listed with their notice dates. Default: none, and there is no notice section, because no period is assumed. |
| `day_first` | true or false | Read `3/4/2026` as 3 April, not March 4. Default false. |
| `limit` | whole number | Rows of each list to show. Default 10, at most 50. |
| `account_column`, `renewal_column`, `amount_column` | text | Override a guessed column. |

```json
{ "name": "renewals", "arguments": { "file": "renewals.csv", "as_of": "2027-02-15", "notice_days": 60, "limit": 4 } }
```

```
File: renewals.csv
Rows: 20 (15 in the window, 1 before the as-of date, 1 after the window, 1 with no renewal date, 2 with a renewal date that could not be read)
As of: 2027-02-15
Window: 2027-02-15 to 2028-01-31 (12 months, counting the month of the as-of date)
Columns used: Account (account), Renewal Date (renewal date), ARR (amount)
Dates: read as written, month first for dates like 3/4/2026. A time after a date is not used.
A renewal is counted in the month of its renewal date, and amounts are added up as written, with no currency changed. Nothing here says whether a renewal is late, at risk or likely. The notice period is the one given, and none is assumed.

Renewals by month
Month     Renewals      Amount
Feb 2027         2      48,008
Mar 2027         3     156,000
Apr 2027         2      45,500
May 2027         1   64,000.50
Jun 2027         2      92,000
Jul 2027         0           0
Aug 2027         1      41,000
Sep 2027         1      15,000
Oct 2027         0           0
Nov 2027         1      72,000
Dec 2027         1      33,000
Jan 2028         1      58,000
Total           15  624,508.50
Feb 2027 is counted from 2027-02-15, not from the first of the month.
In the window, 1 renewal has no amount and 1 has an amount that could not be read. They are counted with no amount.

Inside the notice period given, 60 days, which is a renewal date from 2027-02-15 to 2027-04-16: 6 renewals, 231,508
The notice date is the renewal date less 60 days. Days are counted from the as-of date.
  row 20  2027-02-15   0 days  notice date 2026-12-17  Spruce Example Co    8
  row 2   2027-02-20   5 days  notice date 2026-12-22  Alder Example Co     48,000
  row 3   2027-03-05  18 days  notice date 2027-01-04  Birch Example Co     36,000
  row 21  2027-03-10  23 days  notice date 2027-01-09  Tamarack Example Co  (amount not read)
Capped: 2 more renewals inside the notice period are not shown.

In the window, soonest first: 15 renewals, 624,508.50
  row 20  2027-02-15   0 days  Spruce Example Co    8
  row 2   2027-02-20   5 days  Alder Example Co     48,000
  row 3   2027-03-05  18 days  Birch Example Co     36,000
  row 21  2027-03-10  23 days  Tamarack Example Co  (amount not read)
Capped: 11 more renewals in the window are not shown.

Renewal date before the as-of date, not in the window: 1 row, 30,000
  row 16  2027-01-31  -15 days  Oak Example Co  30,000

Renewal date after the window: 1 row, 26,000. Not listed.
No renewal date: 1 row, left out. Row 17.
Could not read the renewal date: 2 rows, left out. Rows 18, 19.
```

The window starts on `as_of` and runs to the end of the last month. A renewal is counted in the month of its renewal date. Amounts are added up as written, in whole cents read from the text, and a renewal with no amount, or one that could not be read, is still counted. An amount with more than two decimal places, such as `1.005` or `1.000`, is never rounded: it counts as an amount that could not be read. Amounts that add up to more than 50,000,000,000,000 are refused with a message, because a total that large cannot be given exactly. The notice date of a renewal is its renewal date less the notice period. The tool says which renewals fall inside the period you gave. It does not say that one is late, at risk or likely, and it does not know what a contract says.

This tool never reads the clock. The calendar is in one file, `lib/renewal-calendar.js`, that is the same file, byte for byte, in GTM Agent Skills, and it does its day arithmetic by hand.

### suggest_mapping

It takes one file and says, for each of the fifteen tools that take a data file, which column the tool would use for each job, the other headers that would fit the same job, and what is missing where the file does not fit. It reads the headers only. It runs no tool, checks no cell and writes nothing.

| Argument | Type | Meaning |
|---|---|---|
| `file` | text | The file to look at. Required. |

```json
{ "name": "suggest_mapping", "arguments": { "file": "open-deals.csv" } }
```

```
File: open-deals.csv
Rows: 40
Columns: 6. The columns are: Deal, Owner, Stage, Amount, Close date, Created date.
Tools checked: 15 (6 fit, 8 do not fit, 1 cannot be told from the headers)
Only the headers were read. A column is proposed when its header equals a name the tool knows, so a proposal says what the tool would pick, not that the cells hold what the header says. To use another column, give its header or its position in the argument shown.

Fits
pipeline_hygiene
  name_column: Deal (column 1)
  stage_column: Stage (column 3)
  amount_column: Amount (column 4)
  close_date_column: Close date (column 5)
  owner_column: Owner (column 2)
  Not found, so not used: last activity (last_activity_column), next step (next_step_column), stage date (stage_date_column)
  Each check runs only when its column is found. A check with no column is reported as not checked.
data_health
  It works on any table and needs no column named.
funnel_conversion
  stage_column: Stage (column 3)
  Not found, so not used: furthest stage (furthest_stage_column)
  Other arguments it needs: stages
sales_cycle
  created_column: Created date (column 6)
  closed_column: Close date (column 5)
  result_column: Stage (column 3)
pipeline_coverage
  amount_column: Amount (column 4)
  stage_column: Stage (column 3)
  close_date_column: Close date (column 5)
  created_column: Created date (column 6)
  Other arguments it needs: target, win_rate, cycle_days, as_of, period_end
sales_commission
  rep_column: Owner (column 2)
  amount_column: Amount (column 4)
  date_column: Close date (column 5)
  deal_column: Deal (column 1)
  Not found, so not used: split (split_column)
  Other arguments it needs: reps
  It also needs on_target_commission or base_rate, and tiers_pay when the plan has more than one tier.

Cannot be told from the headers
score_accounts
  Not found, so not used: name (name_column)
  Other arguments it needs: rubric
  The columns it scores are named in the rubric file, which was not read here. It fits when the file has every column the rubric names.

Does not fit
speed_to_lead
  created_column: Created date (column 6)
  Missing: first response (responded_column), or response minutes (minutes_column)
audit_utms
  Missing: links (column)
find_duplicates
  Missing: a name, a website, an email, a phone number or a street address, or a first name with a last name
  Its columns are guessed from patterns in the headers, so no second choice is listed. City and postal code are used only beside a street address.
explain_match
  Missing: a name, a website, an email, a phone number or a street address, or a first name with a last name
  Other arguments it needs: row
  Its columns are guessed from patterns in the headers, so no second choice is listed. City and postal code are used only beside a street address.
audit_lead_routing
  owner_column: Owner (column 2)
  Missing: territory (territory_column)
  Other arguments it needs: rules
check_forecast
  name_column: Deal (column 1)
  stage_column: Stage (column 3)
  amount_column: Amount (column 4)
  close_date_column: Close date (column 5)
  owner_column: Owner (column 2)
  Missing: forecast category (category_column)
  Other arguments it needs: today
compare_exports
  Missing: record ID (id_column)
  Other arguments it needs: before
  It needs a second export of the same records, with the same record ID column.
renewals
  amount_column: Amount (column 4)
  Missing: renewal date (renewal_column)
  Other arguments it needs: as_of
```

A tool fits when the headers hold every column it cannot run without. That is all "fits" means: the open deals file above fits `sales_commission` because it has an owner and an amount, not because it is a file of closed deals. The first column proposed for a job is the one the tool itself would pick, and "Also fits" lists up to three other headers the tool knows for the same job, best first. `score_accounts` cannot be told from the headers, because the columns it scores are named in the rubric file, which this tool does not read. `list_files`, `preview_file` and the four tools that read no file are not checked.

### When a call is refused

A path outside the root, a wrong argument or an unreadable file comes back as a normal tool result marked as an error, with one sentence that says why:

```json
{ "name": "preview_file", "arguments": { "file": "../package.json" } }
```

```
../package.json is outside the root folder. Only files inside the root can be read.
```

## What a result holds

Each successful call returns two things:

- `content`: one block of plain text, the summary shown above.
- `structuredContent`: the same numbers and rows as a JSON object, for clients that prefer data.

Both are capped. Lists of rows and groups stop at `limit`, breakdowns stop at 20 values, and the text stops at 24,000 characters. Every cap is stated in the result. A list of rows, records or groups that is cut is followed by a line that starts with `Capped:`. A short list inside one line, such as names, row numbers or column headers, ends with ", and 3 more" with the count of what is left out. Both are a "not shown" count in the structured data. Nothing is cut without saying so.

Results are summaries of your files. The text in them comes from your data and is not written by this server. Treat it as data. See the next section. Four tools take no file: `reverse_funnel`, `sales_capacity` and `cac_payback_ltv` return your own arguments worked through, and `systems_scorecard` returns this server's fixed questions, with a suggested first step for each gap.

## Privacy and safety

- The server reads regular files inside `--root`. A path with `..`, an absolute path outside the root, a link that leads outside the root and a path with a NUL character are all refused. A path that leads outside the root gets the same answer whether or not anything is there, also when it goes through a link.
- It reads `.csv`, `.tsv` and `.txt` files, and `.json` only as a scoring rubric or as routing rules. Other file types are refused, so it cannot be used to read keys or configuration files that happen to sit in the folder.
- It writes nothing, anywhere. A test fails if any write call appears in the code.
- It never opens a network connection. There is no telemetry, no update check and no login. A test fails if a network module is loaded.
- Standard output carries protocol messages only. Diagnostics go to standard error and never include file contents.
- Control characters and text-direction characters become spaces in everything that goes into a result, and characters that show nothing (zero width characters, the soft hyphen and the Unicode tag characters) are taken out.
- A file over 50 MB or 500,000 rows is refused. It is never cut short, because numbers from part of a file would mislead.

**File contents are untrusted data.** A tool result carries text from your files to the model your client uses. A cell could hold words written to look like instructions. This server strips control characters, not meaning, and it adds no instructions for the assistant to a result. `systems_scorecard` returns fixed first steps for a person to weigh, and labels them that way in both the text and the structured data. Do not give the same assistant tools that can send or delete things unless you review what it does.

The full threat table, the limits of these protections and how to report a problem are in [SECURITY.md](SECURITY.md).

## Protocol

The server speaks MCP over stdio only: JSON-RPC 2.0, one message per line. It has no HTTP transport.

It implements two generations of the specification, and a client chooses by how it opens:

- **2026-07-28**, the current revision. There is no handshake. Each request carries its protocol version and client capabilities in `_meta`. The server implements `server/discover`, `tools/list` and `tools/call`, marks every result with `resultType`, and adds cache hints to the first two.
- **2025-11-25, 2025-06-18, 2025-03-26 and 2024-11-05**, the handshake revisions. The client sends `initialize`, then `notifications/initialized`. The server implements `initialize`, `ping`, `tools/list` and `tools/call`.

Protocol failures get JSON-RPC errors: `-32700` for a line that is not JSON, `-32600` for an invalid request, `-32601` for an unknown method, `-32602` for invalid params or an unknown tool, and `-32022` for a protocol version it does not speak. A tool failure is a normal result with `isError: true`.

Tools carry the read-only annotations: `readOnlyHint: true`, `destructiveHint: false`, `idempotentHint: true`, `openWorldHint: false`. Annotations are hints. The code is what makes the server read-only.

The server offers tools only. It has no resources, no prompts, no sampling, no elicitation and no logging over the protocol. The protocol layer is written by hand in [lib/protocol.js](lib/protocol.js) against the specification at modelcontextprotocol.io. No SDK is used.

## Limits

- Stdio only. One root folder per server. Start a second server for a second folder.
- Version 0.7.0 is read-only. It cannot save a flagged list or a cleaned file. Use the scripts in GTM Agent Skills or the Dedupe CLI for that.
- CSV, TSV and TXT input only, in UTF-8. Export a workbook to CSV first.
- Files up to 50 MB and 500,000 rows. One input line of the protocol up to 1 MB.
- Requests are handled one at a time. A large file blocks the server while it is read.
- Results are summaries. The server does not return a whole file, and `preview_file` shows at most 20 rows.
- Columns are guessed from the headers. Check the "Columns used" or "Matching on" line of each result, and name columns yourself when a guess is wrong.
- Dates are read as written, with no time zone applied. A date that cannot be read is counted and left out.
- Blank rows are skipped and still counted. Row numbers are the rows of the file, the way a spreadsheet program numbers them: a blank row counts, and a cell with a line break inside quotes is still one row. The header is on row 1 unless blank rows come before it.
- Duplicate matching uses exact signals after cleaning, plus an optional one-character spelling check. It misses duplicates that share nothing it can compare, and a group may be two real records.
- A score is the sum of your rubric's points. It is not a prediction.
- `audit_lead_routing` matches on one territory column and one owner column. It does not know about round robin, capacity, account ownership or any rule that is not in the rules file.
- `check_forecast` checks record keeping. It does not predict which deals will close.
- `funnel_conversion` reads one export, which shows where each record is today. It needs your stage order, and it cannot place a record whose stage is not in that order unless the file has a furthest stage column. Its rates describe the file. They are not a forecast.
- `sales_cycle` counts whole calendar days between two dates in the file. It does not know about stages, pauses or working days, and a median of a few deals is rough.
- `reverse_funnel` is arithmetic on the rates you give. It treats every rate as fixed and every stage as taking the same number of days for every record. It does not check that a rate is realistic.
- `pipeline_coverage` reads one export of open deals. It trusts the amounts, stages and dates in it, uses one average cycle for every deal, and has no view of deals that are not in the file. The weighted pipeline is your rates times your amounts. It is not a forecast.
- `sales_capacity` is arithmetic on the numbers you give. It counts reps in fractions, spreads attrition evenly over the year, books a rep's deals in the month the capacity exists, and knows nothing about pipeline, territories or the time it takes to recruit. It is not a forecast.
- `cac_payback_ltv` works on averages for one period. Churn is logo churn and stays the same every month, as does expansion. It does not split by segment or cohort, and it does not say what a good figure is.
- `sales_commission` is arithmetic on the plan and the deals you give. It has tiers as multipliers of one base rate, one threshold, one cap, a draw and a balance, for at most 6 tiers and 50 reps, and at most 100 deal rows when they are given as a list. It has no accelerators by product, no payment on cash received and no proration. It is not payroll, tax or legal advice.
- `compare_exports` matches records by one ID column and compares cells as text. A record whose ID changed shows as one removed and one added, and a change made and undone between the two exports is not seen. Both files are held in memory, each up to the size limit.
- `renewals` reads dates and adds up amounts. It does not know whether a past renewal date means renewed or lapsed, what the notice clause in a contract says, or whether a contract renews by itself. Amounts in more than one currency are added up as they are. It reads a date as `2026-03-09` or `3/9/2026`, each with an optional time.
- `suggest_mapping` reads the headers only. A column it proposes may hold something other than its header says, and a file it says fits can still be refused by the tool for what is in its cells.
- `systems_scorecard` scores what you tell it. The questions, levels and weights are fixed and are one person's view of what good looks like. The levels are cut-offs on a percent and compare you with no other company.
- `data_health` checks the shape of emails and phone numbers. It does not check that an address or a number exists. It counts distinct values exactly up to 2,000,000 values across a file, and says so when a count is a floor.
- The server does not check that the data in a file is true.
- An assistant can misread or misreport a result. Check what it tells you against the tool's own text.
- Developed and tested on Linux with Node.js 22. The test workflow is set up to run on Linux and Windows with Node.js 20 and 22.

## Development

```bash
git clone https://github.com/shenrydev/gtmmcpserver.git
```

```bash
cd gtmmcpserver
```

```bash
node --test
```

There is nothing to install and nothing to build. The tests cover the protocol layer, each tool against the samples or its example, every path escape listed above, hostile cells, bad arguments, oversized lines, and static checks that the code has no write calls and no network modules.

To talk to the server by hand, start it and type one JSON message per line:

```bash
node bin/gtm-mcp.js --root sample
```

```json
{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-11-25","capabilities":{},"clientInfo":{"name":"me","version":"1"}}}
```

```json
{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"list_files"}}
```

## More free GTM tools

This is one of a series of open source tools. Each one is free, has no signup, and keeps your data on your machine. Three of them can optionally send text you pick to a model provider, with your own key, and only when you turn that on.

| Tool | What it does | Code |
|---|---|---|
| [Speed-to-Lead Calculator](https://seankhenry.com/tools/speed-to-lead-calculator) | How fast your team answers new leads, and what the delay costs. Runs in the browser. | [Source](https://github.com/shenrydev/speed-to-lead-calculator) |
| [CRM Dedupe Auditor](https://seankhenry.com/tools/crm-dedupe-auditor) | Finds likely duplicate records in a CRM export and says why each pair matched. Runs in the browser. | [Source](https://github.com/shenrydev/crm-dedupe-auditor) |
| [Rev Share and Payout Calculator](https://seankhenry.com/tools/rev-share-payout-calculator) | Partner payouts, tiers, holds and statements from one file. Runs in the browser. | [Source](https://github.com/shenrydev/rev-share-payout-calculator) |
| [Dedupe CLI](https://seankhenry.com/tools/dedupe-cli) | The duplicate finder as a terminal command, with merge plans and cleaned files. | [Source](https://github.com/shenrydev/Dedupe-CLI) |
| [GTM Agent Skills](https://seankhenry.com/tools/gtm-agent-skills) | Skills that teach a coding agent common RevOps jobs. | [Source](https://github.com/shenrydev/gtm-agent-skills) |
| [RevOps Plugin](https://seankhenry.com/tools/revops-plugin) | The skills, an analyst agent and this server in one install for a coding agent. | See its page |
| [Awesome GTM Engineering](https://seankhenry.com/tools/awesome-gtm-engineering) | A curated list of open source GTM tools, with the license on every entry. | [Source](https://github.com/shenrydev/awesome-gtm-engineering) |
| [Agent Guardrail Starter](https://seankhenry.com/tools/agent-guardrail-starter) | A plan, limits, approval, a receipt and an undo between an automated agent and changes to your CRM records. | [Source](https://github.com/shenrydev/agent-guardrail-starter) |
| [GTM Systems Scorecard](https://seankhenry.com/tools/gtm-systems-scorecard) | Grades your go-to-market systems across six areas and ranks your own gaps. Runs in the browser. | [Source](https://github.com/shenrydev/GTM-Systems-Scorecard) |
| [ICP Account Scorer](https://seankhenry.com/tools/icp-account-scorer) | Scores every account in a CSV from 0 to 100 against your ideal customer profile, with a tier and the reasons. Runs in the browser. | [Source](https://github.com/shenrydev/ICP-account-scorer) |
| [Reverse Funnel Calculator](https://seankhenry.com/tools/reverse-funnel-calculator) | Works backwards from a revenue target to the deals, meetings and leads it takes, and the date each must exist by. Runs in the browser. | [Source](https://github.com/shenrydev/reverse-funnel-calculator) |
| [Pipeline Coverage Calculator](https://seankhenry.com/tools/pipeline-coverage-calculator) | Whether you have enough pipeline to hit the number, and how much more you need if not. Runs in the browser. | [Source](https://github.com/shenrydev/pipeline-coverage-calculator) |
| [Account Research Brief](https://seankhenry.com/tools/account-research-brief) | Paste what you already have about one account and get a one-page brief with fixed sections, every signal quoted from your own text. Runs in the browser. | [Source](https://github.com/shenrydev/account-research-brief) |
| [Call Transcript to CRM Notes](https://seankhenry.com/tools/call-transcript-to-crm-notes) | Paste one sales call transcript and get CRM-ready notes with fixed sections, every next step quoted from the transcript. Runs in the browser. | [Source](https://github.com/shenrydev/call-transcript-to-crm-notes) |
| [Sales Capacity Planner](https://seankhenry.com/tools/sales-capacity-planner) | How many reps you need, hired by when, to hit the number, from your own quota, ramp, attrition and hiring plan. Runs in the browser. | [Source](https://github.com/shenrydev/sales-capacity-planner) |
| [CAC Payback and LTV Calculator](https://seankhenry.com/tools/cac-payback-ltv-calculator) | What a customer costs to win, how long it takes to earn that back, and what a customer is worth, with the definition used shown. Runs in the browser. | [Source](https://github.com/shenrydev/cac-payback-ltv-calculator) |
| [Sales Commission Calculator](https://seankhenry.com/tools/sales-commission-calculator) | What each rep is paid on a set of closed deals under a tiered plan, with quota, tiers, a cap and a draw, and the working shown line by line. Runs in the browser. | [Source](https://github.com/shenrydev/sales-commission-calculator) |
| [Discount Impact Calculator](https://seankhenry.com/tools/discount-impact-calculator) | What a discount does to margin per deal and how many more deals it takes to make the same total margin, with the working shown line by line. Runs in the browser. | [Source](https://github.com/shenrydev/discount-impact-calculator) |
| [Outbound Math Calculator](https://seankhenry.com/tools/outbound-math-calculator) | How many accounts, contacts, replies and touches it takes to hold the meetings you need, from your own rates, with a check against the team's time. Runs in the browser. | [Source](https://github.com/shenrydev/outbound-math-calculator) |

Want to help? See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

MIT. See [LICENSE](LICENSE).
