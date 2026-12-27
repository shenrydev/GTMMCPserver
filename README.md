# GTM MCP Server

[![Tests](https://github.com/shenrydev/gtmmcpserver/actions/workflows/test.yml/badge.svg)](https://github.com/shenrydev/gtmmcpserver/actions/workflows/test.yml)

A read-only MCP server for go-to-market operations files.

Point it at one folder of CSV exports. An MCP client can then ask it to check pipeline hygiene, measure speed to lead, score accounts with your rubric, audit UTM tags, find duplicate records, audit lead routing against your rules, check the records behind a forecast, measure how clean each column of a file is, count how many deals reached each stage and measure how long deals took to close. The server does the arithmetic with tested code and returns a short summary, so the assistant reports real numbers and does not make them up.

It is built to be safe to run next to customer data:

- It reads files inside the one folder you name with `--root`, and nowhere else.
- It writes nothing. Version 0.4.0 has no code that creates, changes or deletes a file.
- It has no network code. Nothing is sent anywhere.
- It has no dependencies. What is in this repository is what runs.

MCP is the Model Context Protocol, an open standard that lets an AI application call tools on your machine. An MCP client is any application that speaks it.

## Who it is for

- RevOps, sales ops and marketing ops people who already use an MCP client and keep exports from their CRM or ad tools in a folder.
- Teams that want an assistant to work on that data without giving it a shell, a write path or a network path.
- Anyone who wants to read a small MCP server from end to end. The protocol layer is written by hand in one file.

## The thirteen tools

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

The four analysis tools use the same logic as the scripts in [GTM Agent Skills](https://github.com/shenrydev/gtm-agent-skills). `find_duplicates` and `explain_match` use the matching engine of the [Dedupe CLI](https://github.com/shenrydev/dedupe-cli) and the [CRM Dedupe Auditor](https://github.com/shenrydev/crm-dedupe-auditor). `lib/match.js` is the same file in all three, byte for byte, and a test in each pins its hash. The logic is copied into `lib/`, so this server needs none of them. `audit_lead_routing` and `check_forecast` are based on the lead routing and forecast scripts in GTM Agent Skills, rewritten for this server with a narrower set of checks. `data_health`, `funnel_conversion` and `sales_cycle` were written for this server.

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

Every tool except `list_files` takes a `file`: a path relative to the root, such as `leads.csv` or `q4/leads.csv`. Data files must end in `.csv`, `.tsv` or `.txt`.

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
Data files: 9 (.csv, .tsv and .txt)

Path               Bytes  Modified (UTC)
accounts.csv       1,489  2026-12-22T06:32:02Z
contacts.csv       2,324  2026-12-23T05:07:26Z
crm-accounts.csv   1,222  2026-12-22T06:32:02Z
deal-history.csv   5,024  2026-12-27T02:08:37Z
forecast.csv       2,995  2026-12-23T05:07:26Z
leads.csv          2,336  2026-12-22T06:32:02Z
links.csv          2,179  2026-12-22T06:32:02Z
opportunities.csv  2,409  2026-12-22T06:32:02Z
routed-leads.csv   2,182  2026-12-23T05:07:26Z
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
| `closed_stages` | list of text | Stage names that mean a deal is closed. Default: any stage that starts with "Closed", or is "Won" or "Lost". |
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
Closed stages: any stage that starts with "Closed", or is "Won" or "Lost"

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
| `max_shared` | whole number | A value on more records than this is too common to mean a duplicate. Default 25. |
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
| `closed_stages` | list of text | Stage names that mean closed. Default: starts with "Closed", or is "Won" or "Lost". |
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
Closed stages: any stage that starts with "Closed", or is "Won" or "Lost"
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
| `row` | whole number | The record to explain, by its row in the file. Row 1 holds the column names, so the first record is row 2. Required. |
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
| `won_values` | list of text | Result values that mean won. Default: won, closed won, win. |
| `lost_values` | list of text | Result values that mean lost. Default: lost, closed lost, loss. |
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

Only won and lost deals are measured. Result values are compared without regard to letter case or punctuation, so `Closed Won` and `closed-won` are one value. A deal with any other result is counted and not measured.

A row whose close date is before its created date is counted, left out of every number and listed by row, up to 10 rows. That usually means a date was typed wrong or a record was back-dated. Rows with a missing date or a date that cannot be read are counted and left out too.

A segment with only a few deals gives a rough number. The deal count is shown beside each one so you can judge it.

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

Both are capped. Lists of rows and groups stop at `limit`, breakdowns stop at 20 values, and the text stops at 24,000 characters. Every cap is stated in the result with a line that starts with `Capped:`, and as a "not shown" count in the structured data. Nothing is cut without saying so.

Results are summaries of your files. The text in them comes from your data and is not written by this server. Treat it as data. See the next section.

## Privacy and safety

- The server reads regular files inside `--root`. A path with `..`, an absolute path outside the root, a link that leads outside the root and a path with a NUL character are all refused.
- It reads `.csv`, `.tsv` and `.txt` files, and `.json` only as a scoring rubric or as routing rules. Other file types are refused, so it cannot be used to read keys or configuration files that happen to sit in the folder.
- It writes nothing, anywhere. A test fails if any write call appears in the code.
- It never opens a network connection. There is no telemetry, no update check and no login. A test fails if a network module is loaded.
- Standard output carries protocol messages only. Diagnostics go to standard error and never include file contents.
- Control characters and text-direction characters are stripped from everything that goes into a result.
- A file over 50 MB or 500,000 rows is refused. It is never cut short, because numbers from part of a file would mislead.

**File contents are untrusted data.** A tool result carries text from your files to the model your client uses. A cell could hold words written to look like instructions. This server strips control characters, not meaning, and it adds no instructions of its own to a result. Do not give the same assistant tools that can send or delete things unless you review what it does.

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
- Version 0.4.0 is read-only. It cannot save a flagged list or a cleaned file. Use the scripts in GTM Agent Skills or the Dedupe CLI for that.
- CSV, TSV and TXT input only, in UTF-8. Export a workbook to CSV first.
- Files up to 50 MB and 500,000 rows. One input line of the protocol up to 1 MB.
- Requests are handled one at a time. A large file blocks the server while it is read.
- Results are summaries. The server does not return a whole file, and `preview_file` shows at most 20 rows.
- Columns are guessed from the headers. Check the "Columns used" or "Matching on" line of each result, and name columns yourself when a guess is wrong.
- Dates are read as written, with no time zone applied. A date that cannot be read is counted and left out.
- Duplicate matching uses exact signals after cleaning, plus an optional one-character spelling check. It misses duplicates that share nothing it can compare, and a group may be two real records.
- A score is the sum of your rubric's points. It is not a prediction.
- `audit_lead_routing` matches on one territory column and one owner column. It does not know about round robin, capacity, account ownership or any rule that is not in the rules file.
- `check_forecast` checks record keeping. It does not predict which deals will close.
- `funnel_conversion` reads one export, which shows where each record is today. It needs your stage order, and it cannot place a record whose stage is not in that order unless the file has a furthest stage column. Its rates describe the file. They are not a forecast.
- `sales_cycle` counts whole calendar days between two dates in the file. It does not know about stages, pauses or working days, and a median of a few deals is rough.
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

There is nothing to install and nothing to build. The tests cover the protocol layer, each tool against the samples, every path escape listed above, hostile cells, bad arguments, oversized lines, and static checks that the code has no write calls and no network modules.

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

This is one of eight open source tools in the same series. Each one is free, has no signup, and keeps your data on your machine.

| Tool | What it does | Code |
|---|---|---|
| [Speed-to-Lead Calculator](https://seankhenry.com/tools/speed-to-lead-calculator) | How fast your team answers new leads, and what the delay costs. Runs in the browser. | [Source](https://github.com/shenrydev/speed-to-lead-calculator) |
| [CRM Dedupe Auditor](https://seankhenry.com/tools/crm-dedupe-auditor) | Finds likely duplicate records in a CRM export and says why each pair matched. Runs in the browser. | [Source](https://github.com/shenrydev/crm-dedupe-auditor) |
| [Rev Share and Payout Calculator](https://seankhenry.com/tools/rev-share-payout-calculator) | Partner payouts, tiers, holds and statements from one file. Runs in the browser. | [Source](https://github.com/shenrydev/rev-share-payout-calculator) |
| [Dedupe CLI](https://seankhenry.com/tools/dedupe-cli) | The duplicate finder as a terminal command, with merge plans and cleaned files. | [Source](https://github.com/shenrydev/Dedupe-CLI) |
| [GTM Agent Skills](https://seankhenry.com/tools/gtm-agent-skills) | Twelve skills that teach a coding agent common RevOps jobs. | [Source](https://github.com/shenrydev/gtm-agent-skills) |
| [RevOps Plugin](https://seankhenry.com/tools/revops-plugin) | The skills, an analyst agent and this server in one install for a coding agent. | See its page |
| [Awesome GTM Engineering](https://seankhenry.com/tools/awesome-gtm-engineering) | A curated list of open source GTM tools, with the license on every entry. | [Source](https://github.com/shenrydev/awesome-gtm-engineering) |

Want to help? See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

MIT. See [LICENSE](LICENSE).
