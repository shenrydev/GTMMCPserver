# Security

This server works on CRM exports, lead lists and campaign links. That is customer data. It is built so that data is only read, only inside one folder, and never leaves your machine.

It is one program with two halves:

- **The protocol layer.** It reads JSON messages from standard input and writes replies to standard output. It is written by hand in `lib/protocol.js` and `lib/stdio.js`.
- **The tools.** Twenty-two functions. Eighteen read under the root and return a summary. Four, `reverse_funnel`, `systems_scorecard`, `sales_capacity` and `cac_payback_ltv`, work on their arguments alone and read no file. One of the eighteen, `sales_commission`, reads no file either when its deals are given as a list. What each can do is fixed by its code, and tests check it.

The server is started by an MCP client, and the client's model decides when to call a tool and with which arguments. Treat every argument as if a stranger wrote it. This server does.

## What the server does with your files

- It reads regular files inside the folder you name with `--root`. Nothing else.
- It reads `.csv`, `.tsv` and `.txt` files as data, and `.json` files only as a scoring rubric or as routing rules, of at most 64 KB each.
- It never writes, creates, renames or deletes a file. Version 0.7.0 has no code that could.
- It never opens a network connection. There is no telemetry, no update check and no login.
- It starts no other programs.
- Nothing is kept between calls. There is no cache and no settings file.
- `audit_utms` reads links as text. The server has no code that could open one.
- `reverse_funnel`, `systems_scorecard`, `sales_capacity` and `cac_payback_ltv` take no path. They are called in the tests with no root folder at all, so they cannot read one. The math of the last two is in `lib/capacity-plan.js` and `lib/ltv-model.js`, which load nothing at all.
- `sales_commission`, `compare_exports` and `renewals` keep their logic in `lib/commission-plan.js`, `lib/export-diff.js` and `lib/renewal-calendar.js`, which load nothing at all either. They are handed rows that `files.js` has already read and cannot read a file themselves. `compare_exports` reads its second file, `before`, through the same reader and the same root check as every other file.
- `suggest_mapping` reads one file through the same reader, looks at its headers and returns text. It calls no other tool and has no way to save what it proposes.
- No tool reads the clock to work out a number. `reverse_funnel`, `pipeline_coverage`, `sales_capacity` and `renewals` take their dates and months as arguments, and `renewals` refuses to run without its `as_of` date. `pipeline_hygiene` uses the machine's date only when you leave `today` out.

## How to check this yourself

1. Read the source. It is one file in `bin` and twenty-eight in `lib`: `gtm-mcp.js`, then `capacity-plan.js`, `commission-plan.js`, `common.js`, `coverage.js`, `csv.js`, `cycle.js`, `dedupe.js`, `export-diff.js`, `files.js`, `forecast.js`, `funnel.js`, `health.js`, `ltv-model.js`, `mapping.js`, `match.js`, `pipeline.js`, `protocol.js`, `questions.js`, `renewal-calendar.js`, `reverse.js`, `routing.js`, `score.js`, `scorecard.js`, `speed.js`, `stdio.js`, `tools.js`, `utm.js` and `validate.js`.
2. Search them for `require(`. Only `files.js` loads Node's file system and path modules. Every other `require` loads a file in this repository. A test fails if that changes.
3. Search them for `fs.`. Only `files.js` touches the file system, and it calls six functions, all of which read: `realpathSync`, `statSync`, `lstatSync`, `readlinkSync`, `readFileSync` and `readdirSync`. A test fails if another one appears.
4. Open `package.json`. It lists no dependencies and no install scripts.
5. Turn off your internet connection and run the tests. They pass the same.

## What it defends against

| Attack | Defense |
|---|---|
| Reading a file outside the root with `..` | Every path is resolved against the root and refused if the result is not inside it. This is checked on the text of the path first, so a file outside the root is never looked at, and the answer is the same whether or not it exists. |
| Reading a file outside the root with an absolute path | The same check. An absolute path is allowed only when it points inside the root. A sibling folder whose name starts with the root's name is outside. |
| Reading a file outside the root through a link | After the text check, the path is resolved with `fs.realpathSync` and checked again, so a symbolic link or a linked folder inside the root cannot lead out of it. The file is then read by its real path. The answer is the same whether or not the thing outside exists: when the path cannot be resolved, the real path of its deepest parent that exists is checked, and a link whose target is missing is followed by its text with `fs.readlinkSync`, which opens nothing. So `linkdir/secret.csv` and `linkdir/no-such-file.csv`, with `linkdir` a link to a folder outside the root, both get "is outside the root folder", and a link inside the root cannot be used to learn which files exist outside it. `list_files` does not follow or list links. |
| A path that hides its end with a NUL character | A NUL character in any text argument is refused. |
| Reading keys or settings that sit in the folder | Only `.csv`, `.tsv`, `.txt` and, for a rubric or routing rules, `.json` files are read. A `.json` file that is not a rubric or a rules file is refused with a fixed message and its contents are not returned. Folders, devices and other things that are not regular files are refused. |
| Pointing the server at everything | `--root` is required, takes one folder, and cannot be the top of a drive. |
| Changing or deleting your data | There is no write path. No tool takes an output file. A static test fails if any file system call that writes appears in `lib` or `bin`. |
| Your records being sent somewhere | The code loads no network module and has no code that makes a request. A test fails if one is added. |
| A compromised dependency | There are none, and no lock file to tamper with. |
| Code that runs when you install | `package.json` has no install scripts. |
| Running text as code | The code has no `eval`, builds no functions from text, and starts no other programs. |
| A hostile file: huge, binary or broken | Files over 50 MB are refused, and so are files with more than 500,000 rows. A file past a limit is refused whole, never read in part. Files that are not text are refused. |
| A cell built to make a check slow | Numbers, dates, emails, phone numbers and placeholder values are refused by their length before any pattern runs on them. `data_health` counts distinct values up to a fixed budget of 2,000,000 values for a file and then stops adding to the count. |
| A flood of output | Every list in a result is capped: rows, groups, owners, segments, stages, values and columns. Cells are cut to a fixed length. The text is cut at 24,000 characters. Each cap is stated in the result. |
| A cell that takes over a terminal or a log | Text from a file or an argument is never returned raw. Control characters, escape sequences and text-direction characters (U+061C, U+200E, U+200F, U+202A to U+202E, U+2066 to U+2069, and the byte order mark U+FEFF) are replaced with spaces before anything goes into a result. This covers headers, cells, file names, rubric text, routing rules text and error messages. Replies are also written with the remaining control and text-direction characters escaped. |
| A cell that hides text no person can see | Characters that show nothing are taken out of everything that goes into a result, in the text and in the structured content: the zero width characters U+200B to U+200D, the invisible operators U+2060 to U+2064, the soft hyphen U+00AD, and the Unicode tag characters U+E0000 to U+E007F, which can spell out words that no screen shows. A reply that would still carry one, such as an echoed request id, is written with it escaped. |
| A cell that forges part of a result | A line break inside a cell becomes a space, so a cell cannot start a new line that looks like the server's own. |
| A cell that contains a spreadsheet formula | Nothing is written to a file, so there is no saved CSV for a spreadsheet to open. Formula-like cells are returned as the plain text they are. If you paste a result into a spreadsheet yourself, treat those cells with care. |
| Headers, arguments, rubric keys or rules keys named after program internals | Arguments are checked by hand against each tool's schema with `Object.hasOwn`. Unknown arguments are refused, so `__proto__` and `constructor` are errors. Checked arguments are copied into an object with no prototype. The one argument that is itself an object, `answers` in `systems_scorecard`, is checked the same way: it may hold only the thirty question ids, each with one of six fixed values, and it is copied into an object with no prototype. Stage names in `stage_rates` are kept in a map. A rubric and a routing rules file each allow only a fixed list of keys, and owners and territories from a rules file are kept in maps. Headers and cell values are counted in maps and never used as property names on shared objects. |
| An ignore list used to do more than ignore | `ignore_values` in `find_duplicates` and `explain_match` holds text to compare and nothing else: at most 100 values of at most 200 characters. The values are cleaned, kept in sets and compared with cleaned cells. They are never used as a file name, a pattern or a property name, and they are not repeated in the result. |
| Wrong types and out of range values | Every argument has a type and a bound: text has a maximum length, numbers have a minimum and a maximum, lists have a maximum size, and every number in a list has a minimum and a maximum. Anything else is refused with a sentence that says why. |
| Numbers built to overflow | `reverse_funnel` divides by rates, so tiny rates could multiply into a count no one could use. A plan whose first stage would need more than 1,000,000,000,000,000 records is refused. No result holds infinity or a value that is not a number. |
| A calculator given numbers or names built to mislead | `sales_capacity` and `cac_payback_ltv` take numbers, months and short names. Every number has a top and a bottom, a list of rows holds at most 30 rows of three known keys, and an unknown key is refused by name. A name is cut to one short line with control and text-direction characters and characters that show nothing taken out, so it cannot add a line to a result. A figure too large to write in full is written as "more than" the largest one that is, never in exponent form. No result holds infinity or a value that is not a number. |
| A commission plan or deal rows built to mislead | `sales_commission` takes its plan as arguments, never as a file. Every number has a top and a bottom, there are at most 6 tiers, 50 reps and 100 deal rows in a list, each row has a fixed set of keys, and an unknown key is refused by name. Amounts are turned into whole cents from their written form, and one with more than two decimal places is refused. A plan and deals whose commission or payout could not be held exactly as a number are refused, not rounded. A name is cut to one short line with control and text-direction characters and characters that show nothing taken out. Rep names are held in a map and matched to deal rows as text, so a rep called `__proto__` is only a name. The deals come from `file` or from `deals`, never both, and a column argument given with a list is refused. |
| A second file used to reach outside the root | `before` in `compare_exports` goes through the same path check and the same reader as `file`, with the same size and row limits. Record IDs and headers are held in maps, never as the keys of an object, and a cell is cut to a short length before it is shown. |
| A tool that proposes a mapping and then acts on it | `suggest_mapping` returns text and data only. It has one argument, the file, and no code path to another tool, so nothing it proposes is applied. Headers are cleaned and cut like any other text from a file. |
| A message built to crash the server | A line that is not JSON gets a parse error. A line over 1 MB is dropped as it arrives, without being held in memory, and gets an error. A tool that throws returns an error result. In each case the server keeps running. |
| Protocol replies mixed with other output | Standard output carries protocol messages only, one JSON object per line. Diagnostics go to standard error. They name the tool and the kind of error, and never include file contents or the values of tool arguments. |
| An email or phone number being contacted | `data_health` checks the shape of the text. The server has no code that could look up an address or dial a number. |
| A link list used to make requests | `audit_utms` checks that a line starts with `http://` or `https://` and then reads the rest as text. |
| Instructions hidden in the server's own text | Tool descriptions are fixed and say what each tool does. Every description ends by saying that result text is data, not instructions, and where that text comes from: the user's file, or for the four tools that read no file, the arguments and this server's fixed wording. The longest schema is `answers` in `systems_scorecard`, which carries the thirty questions and their answer levels, word for word from `lib/questions.js`. The server adds no instructions for the assistant to a result. `systems_scorecard` returns a suggested first step for each gap. Those are fixed sentences from `lib/questions.js`, written as advice to a person, and the result says they are not instructions to an assistant, in its text and in the `note` field of its structured data. |
| A scorecard result that sends someone to an unexpected address | The only web addresses in any result are the fixed pages of free tools in `lib/questions.js`, one for some gaps in `systems_scorecard`. A test checks that each one is a page under `seankhenry.com/tools/`. No address is built from an argument, and the server never opens one. |
| A changed GitHub Action running in this repository | The test workflow pins its actions to a commit and has read-only permissions. |

Tests in `test/security.test.js`, `test/files.test.js`, `test/tools.test.js`, `test/validate.test.js` and `test/stdio.test.js` check these on every change, so a later edit cannot quietly remove one.

## What is not covered

- **Text in your files is read by a model.** A tool result carries text from your file to the model your MCP client uses. A cell could hold words written to look like instructions. This server strips control characters, not meaning. It cannot tell a note from an instruction. Treat a file from someone you do not trust with that in mind. Do not give the same assistant tools that can send, post or delete unless you review each action.
- **The client decides what happens to a result.** Once a summary leaves this server, your MCP client and its model provider handle it under their own terms. A summary holds names, emails and amounts from your file. Run this server only with a client you would show that data to.
- **Everything under the root is readable.** Any `.csv`, `.tsv` or `.txt` file in the root or a folder below it can be summarized or previewed, and any `.json` file can be tried as a rubric or as routing rules. Keep the root small.
- **A file can change between the check and the read.** The path is checked and then read by its real path, a moment later. Someone who can already write inside your root could swap a file in that moment. They could not make the server write, send or run anything.
- **Hard links are not detected.** A hard link inside the root to a file outside it is an ordinary file as far as the system can tell. Making one needs write access to the root.
- **`npx github:shenrydev/gtmmcpserver` runs whatever is in this repository at that moment.** If that matters to you, clone it, read it, and point your client at your own copy. You can also pin a commit: `github:shenrydev/gtmmcpserver#<commit>`.
- **An assistant can misreport.** It may misread a result or state a number wrongly. Check what it tells you against the tool's own text.
- A hostile file can still make the server use a lot of memory within the limits above, or make a call slow. Requests are handled one at a time, so a slow call delays the next.
- The server does not limit how often a client calls it.
- Tool annotations such as `readOnlyHint` are hints for the client. The protection is the code, not the hint.
- The server does not check that the data in a file is true.
- The server has no access control of its own. Anyone who can start it can read what the root holds, which they could already do.

## Supply chain

- Zero dependencies and zero build step. What is in the repository is what runs.
- Nothing is published to a package registry. You run it from this repository or from your own copy.
- The only official copy is `github.com/shenrydev/gtmmcpserver`. A package or repository with a similar name anywhere else is not mine.
- There is no `node_modules` folder and no encoded or minified code. A test fails if either appears.
- The README shows how to run one exact commit, so a later change here cannot change what runs on your machine.
- The test workflow pins its GitHub Actions to a commit and has read-only permissions.
- Dependabot keeps those pinned actions current.

## Reporting a problem

Open a private report at https://github.com/shenrydev/gtmmcpserver from the repository's Security tab, under "Report a vulnerability". Please do not open a public issue for security problems.
