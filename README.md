# GTM MCP Server

[![Tests](https://github.com/shenrydev/gtmmcpserver/actions/workflows/test.yml/badge.svg)](https://github.com/shenrydev/gtmmcpserver/actions/workflows/test.yml)

A read-only MCP server for go-to-market operations files.

Point it at one folder of CSV exports. An MCP client can then ask it to check pipeline hygiene, measure speed to lead, score accounts with your rubric, audit UTM tags and find duplicate records. The server does the arithmetic with tested code and returns a short summary, so the assistant reports real numbers and does not make them up.

It is built to be safe to run next to customer data:

- It reads files inside the one folder you name with `--root`, and nowhere else.
- It writes nothing. Version 0.1.0 has no code that creates, changes or deletes a file.
- It has no network code. Nothing is sent anywhere.
- It has no dependencies. What is in this repository is what runs.

MCP is the Model Context Protocol, an open standard that lets an AI application call tools on your machine. An MCP client is any application that speaks it.

## Who it is for

- RevOps, sales ops and marketing ops people who already use an MCP client and keep exports from their CRM or ad tools in a folder.
- Teams that want an assistant to work on that data without giving it a shell, a write path or a network path.
- Anyone who wants to read a small MCP server from end to end. The protocol layer is written by hand in one file.

## The seven tools

| Tool | What it does |
|---|---|
| `list_files` | Lists the CSV, TSV and TXT files under the root, with size and modified date. |
| `preview_file` | Shows the headers, the row count and the first rows of one file. |
| `pipeline_hygiene` | Finds open deals that are stale, past their close date, stuck in a stage, or missing an amount, a next step or an owner. |
| `speed_to_lead` | Measures how long leads waited for a first response, with breakdowns by day, hour and any column. |
| `score_accounts` | Scores accounts with a points rubric you write, and shows the reason for every point. |
| `audit_utms` | Checks campaign links for missing, repeated and inconsistently written UTM tags. Never opens a link. |
| `find_duplicates` | Finds likely duplicate records and says why each group matched. Merges nothing. |

The four analysis tools use the same logic as the scripts in [GTM Agent Skills](https://github.com/shenrydev/gtm-agent-skills). `find_duplicates` uses the matching engine of the [Dedupe CLI](https://github.com/shenrydev/dedupe-cli). The logic is copied into `lib/`, so this server needs neither of them.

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

The `sample` folder holds one small made-up file for each tool. Clone the repository and use its `sample` folder as the root:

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
Data files: 5 (.csv, .tsv and .txt)

Path               Bytes  Modified (UTC)
accounts.csv       1,489  2026-12-22T06:32:02Z
crm-accounts.csv   1,222  2026-12-22T06:32:02Z
leads.csv          2,336  2026-12-22T06:32:02Z
links.csv          2,179  2026-12-22T06:32:02Z
opportunities.csv  2,409  2026-12-22T06:32:02Z
```

The dates are when each file was last changed on the machine that ran this, so yours will differ. Links and hidden folders are skipped. `rubric.json` is not listed because it is not a data file.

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

A group is a set of records that are likely the same company or person. Likely is not certain. Look at a group before you merge anything. This tool only reports. To merge, use the [Dedupe CLI](https://github.com/shenrydev/dedupe-cli) yourself.

A cell that starts with `=` or `+` is shown as the plain text it is. Nothing is written to a file, so there is nothing for a spreadsheet to run.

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
- It reads `.csv`, `.tsv` and `.txt` files, and `.json` only as a scoring rubric. Other file types are refused, so it cannot be used to read keys or configuration files that happen to sit in the folder.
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
- Version 0.1.0 is read-only. It cannot save a flagged list or a cleaned file. Use the scripts in GTM Agent Skills or the Dedupe CLI for that.
- CSV, TSV and TXT input only, in UTF-8. Export a workbook to CSV first.
- Files up to 50 MB and 500,000 rows. One input line of the protocol up to 1 MB.
- Requests are handled one at a time. A large file blocks the server while it is read.
- Results are summaries. The server does not return a whole file, and `preview_file` shows at most 20 rows.
- Columns are guessed from the headers. Check the "Columns used" or "Matching on" line of each result, and name columns yourself when a guess is wrong.
- Dates are read as written, with no time zone applied. A date that cannot be read is counted and left out.
- Duplicate matching uses exact signals after cleaning, plus an optional one-character spelling check. It misses duplicates that share nothing it can compare, and a group may be two real records.
- A score is the sum of your rubric's points. It is not a prediction.
- The server does not check that the data in a file is true.
- An assistant can misread or misreport a result. Check what it tells you against the tool's own text.
- Developed and tested on Linux with Node.js 22. The test workflow is set up to run on Linux, macOS and Windows with Node.js 20 and 22.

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

## License

MIT. See [LICENSE](LICENSE).
