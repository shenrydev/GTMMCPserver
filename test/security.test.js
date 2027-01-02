// Guards the promises in SECURITY.md so a later change cannot quietly break them.
// Most of these tests read the source as text and run no part of it.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "..");
const read = (name) => fs.readFileSync(path.join(root, name), "utf8");
const LIB = ["capacity-plan.js", "commission-plan.js", "common.js", "coverage.js", "csv.js", "cycle.js", "dedupe.js", "export-diff.js", "files.js", "forecast.js", "funnel.js", "health.js", "ltv-model.js", "mapping.js", "match.js", "pipeline.js", "protocol.js", "questions.js", "renewal-calendar.js", "reverse.js", "routing.js", "score.js", "scorecard.js", "speed.js", "stdio.js", "tools.js", "utm.js", "validate.js"];
const sources = ["bin/gtm-mcp.js"].concat(LIB.map((name) => "lib/" + name));
const reversed = (words) => words.map((word) => word.split("").reverse().join(""));

// Every file in the repository except the git folder.
function allFiles(dir, list) {
  fs.readdirSync(dir, { withFileTypes: true }).forEach((entry) => {
    if (entry.name === ".git" || entry.name === "node_modules") return;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) allFiles(full, list);
    else list.push(full);
  });
  return list;
}
const repoFiles = allFiles(root, []).map((file) => path.relative(root, file).split(path.sep).join("/"));

// Source with its comments removed, for checks about what the code does.
function codeOnly(text) {
  return text
    .replace(/\/\*[^]*?\*\//g, "")
    .replace(/(^|[^:\\])\/\/.*$/gm, "$1");
}

test("there are no dependencies, no install scripts and no lock file", () => {
  const pkg = JSON.parse(read("package.json"));
  assert.equal(pkg.name, "gtm-mcp-server");
  assert.equal(pkg.version, "0.7.0");
  assert.equal(pkg.private, false);
  assert.equal(pkg.license, "MIT");
  assert.equal(pkg.author, "Sean Henry");
  assert.equal(pkg.dependencies, undefined);
  assert.equal(pkg.devDependencies, undefined);
  assert.equal(pkg.optionalDependencies, undefined);
  assert.equal(pkg.peerDependencies, undefined);
  assert.equal(pkg.bundledDependencies, undefined);
  assert.deepEqual(pkg.bin, { "gtm-mcp": "bin/gtm-mcp.js" });
  assert.deepEqual(pkg.scripts, { test: "node --test" });
  assert.equal(pkg.engines.node, ">=20");
  assert.equal(pkg.repository.url, "git+https://github.com/shenrydev/gtmmcpserver.git");
  ["package-lock.json", "yarn.lock", "pnpm-lock.yaml", "npm-shrinkwrap.json", "node_modules", ".npmrc"].forEach((name) => assert.equal(fs.existsSync(path.join(root, name)), false, name));
});

test("the code is exactly the files the security document lists", () => {
  const found = repoFiles.filter((file) => /^(bin|lib)\//.test(file)).sort();
  assert.deepEqual(found, sources.slice().sort());
  const others = repoFiles.filter((file) => /\.(c|m)?js$/.test(file) && !/^(bin|lib|test)\//.test(file));
  assert.deepEqual(others, []);
  const security = read("SECURITY.md");
  sources.forEach((file) => assert.ok(security.includes("`" + path.basename(file) + "`"), `SECURITY.md does not list ${file}`));
});

test("the command starts with a node shebang", () => {
  assert.ok(read("bin/gtm-mcp.js").startsWith("#!/usr/bin/env node\n"));
});

test("only files.js loads the file system and path modules, and everything else loads only this repository's own files", () => {
  const allowed = {
    "bin/gtm-mcp.js": ["../lib/files.js", "../lib/protocol.js", "../lib/stdio.js", "../lib/common.js", "../package.json"],
    "lib/common.js": [],
    "lib/csv.js": [],
    "lib/match.js": [],
    "lib/validate.js": ["./common.js"],
    "lib/pipeline.js": ["./common.js"],
    "lib/speed.js": ["./common.js"],
    "lib/score.js": ["./common.js"],
    "lib/utm.js": ["./common.js"],
    "lib/dedupe.js": ["./common.js", "./match.js"],
    "lib/routing.js": ["./common.js"],
    "lib/forecast.js": ["./common.js"],
    "lib/health.js": ["./common.js"],
    "lib/funnel.js": ["./common.js"],
    "lib/cycle.js": ["./common.js"],
    "lib/reverse.js": ["./common.js"],
    "lib/coverage.js": ["./common.js"],
    "lib/questions.js": [],
    "lib/capacity-plan.js": [],
    "lib/ltv-model.js": [],
    "lib/commission-plan.js": [],
    "lib/export-diff.js": [],
    "lib/renewal-calendar.js": [],
    "lib/mapping.js": ["./common.js", "./pipeline.js", "./speed.js", "./score.js", "./utm.js", "./dedupe.js", "./routing.js", "./forecast.js", "./funnel.js", "./cycle.js", "./coverage.js", "./commission-plan.js", "./export-diff.js", "./renewal-calendar.js"],
    "lib/scorecard.js": ["./common.js", "./questions.js"],
    "lib/files.js": ["node:fs", "node:path", "./csv.js", "./common.js"],
    "lib/tools.js": ["./common.js", "./validate.js", "./pipeline.js", "./speed.js", "./score.js", "./utm.js", "./dedupe.js", "./routing.js", "./forecast.js", "./health.js", "./funnel.js", "./cycle.js", "./reverse.js", "./coverage.js", "./scorecard.js", "./questions.js", "./capacity-plan.js", "./ltv-model.js", "./commission-plan.js", "./export-diff.js", "./renewal-calendar.js", "./mapping.js"],
    "lib/protocol.js": ["./common.js", "./validate.js", "./tools.js"],
    "lib/stdio.js": ["./protocol.js"],
  };
  sources.forEach((file) => {
    const code = read(file);
    const loaded = Array.from(code.matchAll(/require\(\s*["']([^"']+)["']\s*\)/g), (found) => found[1]);
    assert.deepEqual(loaded, allowed[file], `${file} loads ${loaded}`);
    assert.doesNotMatch(code, /require\(\s*[^"'\s]/, `${file} loads a module by a computed name`);
    assert.equal((code.match(/\brequire\b/g) || []).length, loaded.length, `${file} uses require in another way`);
    assert.doesNotMatch(code, /\bimport\s*\(|^\s*import\s|module\.constructor|process\.mainModule|createRequire|require\.resolve|require\.cache/m, `${file} loads code another way`);
    loaded.filter((name) => name.startsWith(".")).forEach((name) => assert.ok(fs.existsSync(path.join(root, path.dirname(file), name)), `${file} loads ${name}, which is not in this repository`));
  });
});

test("the file system is only read: six calls, all in files.js", () => {
  const READS = ["lstatSync", "readFileSync", "readdirSync", "readlinkSync", "realpathSync", "statSync"];
  sources.forEach((file) => {
    const code = read(file);
    const calls = Array.from(new Set(Array.from(code.matchAll(/\bfs\s*\.\s*([A-Za-z_$][\w$]*)/g), (found) => found[1]))).sort();
    if (file === "lib/files.js") assert.deepEqual(calls, READS);
    else assert.deepEqual(calls, [], `${file} touches the file system`);
    assert.doesNotMatch(code, /\bfs\s*\[/, `${file} reaches a file system call by a computed name`);
    assert.doesNotMatch(code, /fs\.promises|fsPromises|node:fs\/promises/, `${file} uses another file system interface`);
  });
});

test("no write call appears anywhere in lib or bin", () => {
  const writes = [
    /\b(write|append)File(Sync)?\b/,
    /\bcreateWriteStream\b/,
    /\b(mkdir|mkdtemp|rmdir|rm|unlink|rename|copyFile|cp|truncate|ftruncate|chmod|lchmod|fchmod|chown|lchown|fchown|utimes|lutimes|futimes|symlink|link|open|openAsBlob|write|writev|fsync|fdatasync)(Sync)?\s*\(/,
    /\bfs\.(constants|createReadStream|watch|watchFile|access|exists)/,
    /flag\s*:\s*["'](w|a|r\+)/,
  ];
  sources.forEach((file) => {
    // The transport writes replies to a stream it is handed. That is the one ".write(" allowed.
    const code = codeOnly(read(file)).replace(/streams\.output\.write\(/g, "streams.output.send(").replace(/process\.stderr\.write\(/g, "process.stderr.send(");
    writes.forEach((pattern) => assert.doesNotMatch(code, pattern, `${file} matches ${pattern}`));
  });
});

test("the code cannot reach the network, run programs, or run text as code", () => {
  const banned = [
    /\bfetch\s*\(/,
    /XMLHttpRequest|WebSocket|EventSource|sendBeacon|navigator\./,
    /node:(http|https|http2|net|tls|dgram|dns|child_process|worker_threads|vm|cluster|inspector|repl|module|os|zlib|crypto|readline|stream|events|url|process|v8|wasi|diagnostics_channel|perf_hooks|async_hooks|trace_events|test)/,
    /["'](http|https|http2|net|tls|dgram|dns|child_process|worker_threads|vm|cluster|inspector|repl|module|os|fs|path)["']/,
    /\beval\s*\(/,
    /new\s+Function\b|\bFunction\s*\(/,
    /setTimeout\s*\(\s*["'`]|setInterval\s*\(\s*["'`]/,
    /process\.env/,
    /process\.binding|process\.dlopen|process\.kill|process\.chdir|process\.report|process\.setuid|process\.setgid|process\.umask/,
    /\bnew\s+URL\b|\bURL\s*\(/,
    /\bexec(Sync|File|FileSync)?\s*\(\s*["'`]|\bspawn(Sync)?\s*\(|\bfork\s*\(/,
    /WebAssembly|globalThis|Reflect\.|new\s+Proxy\b|__proto__\s*=|Object\.setPrototypeOf|Object\.defineProperty/,
    /\bconsole\./,
  ];
  sources.forEach((file) => {
    const code = codeOnly(read(file));
    banned.forEach((pattern) => assert.doesNotMatch(code, pattern, `${file} matches ${pattern}`));
  });
});

test("standard output is used in one place, for protocol replies, and standard input in one place", () => {
  LIB.forEach((name) => assert.doesNotMatch(codeOnly(read("lib/" + name)), /process\.(stdout|stdin|stderr|argv|exit)/, `lib/${name} uses the process streams`));
  const bin = codeOnly(read("bin/gtm-mcp.js"));
  assert.equal((bin.match(/process\.stdout/g) || []).length, 2);
  assert.match(bin, /process\.stdout\.on\("error"/);
  assert.match(bin, /serve\(handler, \{ input: process\.stdin, output: process\.stdout,/);
  assert.doesNotMatch(bin, /process\.stdout\.write/);
  assert.equal((bin.match(/process\.stdin/g) || []).length, 1);
  const stdio = codeOnly(read("lib/stdio.js"));
  assert.equal((stdio.match(/\.write\(/g) || []).length, 1);
  assert.match(stdio, /streams\.output\.write\(serialize\(reply\) \+ "\\n"\)/);
});

test("every path a tool reads goes through the root guard", () => {
  const tools = codeOnly(read("lib/tools.js"));
  assert.doesNotMatch(tools, /require\(\s*["']\.\/files\.js["']\s*\)/);
  const reads = Array.from(tools.matchAll(/\broot\.(\w+)/g), (found) => found[1]);
  assert.deepEqual(Array.from(new Set(reads)).sort(), ["listFiles", "loadTable", "maxRows", "parseTable", "readData", "readRubric", "readRules"]);
  const files = read("lib/files.js");
  assert.equal((files.match(/fs\.readFileSync\(/g) || []).length, 1);
  assert.match(files, /bytes = fs\.readFileSync\(found\.real\);/);
  assert.match(files, /const found = resolveInside\(given, "file", extensions\);/);
  assert.equal((files.match(/fs\.readdirSync\(/g) || []).length, 1);
  assert.match(files, /const start = given === undefined \? \{ real: root, name: "\." \} : resolveInside\(given, "folder"\);/);
});

test("argument checks use Object.hasOwn and never copy unknown keys", () => {
  const validate = read("lib/validate.js");
  assert.match(validate, /Object\.hasOwn\(schema\.properties, key\)/);
  assert.match(validate, /Object\.create\(null\)/);
  sources.forEach((file) => {
    const code = codeOnly(read(file));
    assert.doesNotMatch(code, /\.hasOwnProperty\(|\bin\s+(given|args|params|message|meta)\b/, `${file} checks a key in a way that sees inherited ones`);
    assert.doesNotMatch(code, /Object\.assign\(\s*(\{\}|checked|args)\s*,\s*(given|params\.arguments)/, `${file} copies arguments it has not checked`);
  });
});

test("the limits in the documents are the limits in the code", () => {
  const files = require("../lib/files.js");
  const stdio = require("../lib/stdio.js");
  const tools = require("../lib/tools.js");
  assert.equal(files.MAX_FILE_BYTES, 50 * 1024 * 1024);
  assert.equal(files.MAX_ROWS, 500000);
  assert.equal(stdio.MAX_LINE_BYTES, 1024 * 1024);
  assert.equal(tools.MAX_RESULT_CHARS, 24000);
  ["README.md", "SECURITY.md"].forEach((name) => {
    const text = read(name);
    assert.match(text, /50 MB/, name);
    assert.match(text, /500,000 rows/, name);
    assert.match(text, /1 MB/, name);
    assert.match(text, /24,000 characters/, name);
  });
});

test("the README names the protocol versions the code speaks, and the client configuration", () => {
  const { SUPPORTED_VERSIONS } = require("../lib/protocol.js");
  const readme = read("README.md");
  SUPPORTED_VERSIONS.forEach((version) => assert.ok(readme.includes(version), version));
  assert.match(readme, /"mcpServers": \{\n {4}"gtm": \{\n {6}"command": "npx",\n {6}"args": \["-y", "github:shenrydev\/gtmmcpserver", "--root", "\/path\/to\/exports"\]/);
  assert.match(readme, /untrusted data/i);
  assert.match(readme, /node --test/);
  require("../lib/tools.js").definitions().forEach((tool) => assert.ok(readme.includes("### " + tool.name), tool.name));
});

// The worked examples the README shows for the two calculators.
const CAPACITY_EXAMPLE = {
  first_month: "2027-01",
  months: 12,
  target: 6800000,
  quota: 900000,
  attainment: 80,
  ramp: [0, 25, 50, 75, 100],
  non_selling: 8,
  seasonality: [0.8, 0.9, 1.1, 0.9, 1, 1.2, 0.8, 0.7, 1.1, 1, 1.1, 1.4],
  ramped_reps: 5,
  ramping: [{ start: "2026-11", reps: 2 }, { start: "2026-12", reps: 1 }],
  attrition: 15,
  backfill_months: 2,
  planned_hires: [{ start: "2027-02", reps: 1 }, { start: "2027-04", reps: 1 }],
  earliest_hire: "2027-03",
  limit: 4,
};
const LTV_EXAMPLE = {
  spend: [{ name: "Paid media", amount: 180000 }, { name: "Sales team pay", amount: 240000 }, { name: "Marketing team pay", amount: 96000 }, { name: "Tools and software", amount: 24000 }, { name: "Brand and events", amount: 60000, in_cac: false }],
  customers: 120,
  revenue: 500,
  margin: 80,
  churn: 24,
  churn_unit: "year",
  expansion: 5,
  discount: 10,
  cap_months: 60,
  limit: 14,
};
const COMMISSION_EXAMPLE = {"file": "commission-deals.csv", "name": "Q3 2027, made up", "period": "quarter", "on_target_commission": 20000, "tiers_pay": "marginal", "tiers": [{"from": 0, "multiplier": 1}, {"from": 100, "multiplier": 1.5}, {"from": 150, "multiplier": 2}], "threshold": 40, "cap_percent": 200, "reps": [{"name": "Ana Okafor", "quota": 300000}, {"name": "Ben Castillo", "quota": 300000, "draw": 6000, "draw_type": "recoverable"}, {"name": "Chidi Larsen", "quota": 400000, "on_target_commission": 26000}, {"name": "Dana Whitfield", "quota": 250000, "draw": 5000, "draw_type": "recoverable", "balance": 3000}, {"name": "Eli Novak", "quota": 150000, "draw": 8000, "draw_type": "non-recoverable"}], "limit": 2};

test("the sample output in the README is what the tools return for the samples", () => {
  const tools = require("../lib/tools.js");
  const sampleRoot = require("../lib/files.js").openRoot(path.join(root, "sample"));
  const readme = read("README.md");
  const calls = [
    ["preview_file", { file: "leads.csv", rows: 3 }],
    ["pipeline_hygiene", { file: "opportunities.csv", today: "2026-12-15", limit: 3 }],
    ["speed_to_lead", { file: "leads.csv", group_by: ["Owner"], limit: 3 }],
    ["score_accounts", { file: "accounts.csv", rubric: "rubric.json", limit: 3 }],
    ["audit_utms", { file: "links.csv", limit: 3 }],
    ["find_duplicates", { file: "crm-accounts.csv", limit: 3 }],
    ["find_duplicates", { file: "crm-accounts.csv", limit: 1, ignore_values: ["(555) 010-0148", "frontdesk@nowhere.example"] }],
    ["explain_match", { file: "crm-accounts.csv", row: 4 }],
    ["audit_lead_routing", { file: "routed-leads.csv", rules: "routing-rules.json", unassigned: ["Lead Queue"], limit: 4 }],
    ["check_forecast", { file: "forecast.csv", today: "2026-12-15", period_end: "2026-12-31", limit: 3 }],
    ["data_health", { file: "contacts.csv" }],
    ["funnel_conversion", { file: "deal-history.csv", stages: ["Qualification", "Discovery", "Proposal", "Negotiation", "Closed Won"] }],
    ["sales_cycle", { file: "deal-history.csv", segment_column: "Segment" }],
    ["reverse_funnel", { target: 500000, deal_size: 18000, stages: ["Lead", "Qualified lead", "Meeting", "Opportunity", "Closed won"], rates: [25, 40, 50, 22], stage_days: [5, 10, 21, 60], period_start: "2027-01-01", period_end: "2027-03-31", today: "2026-12-29" }],
    [
      "pipeline_coverage",
      { file: "open-deals.csv", target: 1000000, closed_won: 380000, win_rate: 25, cycle_days: 40, as_of: "2027-02-15", period_end: "2027-03-31", average_deal: 35000, stage_rates: ["Discovery=10", "Qualified=15", "Proposal=25", "Negotiation=45", "Contract sent=70"], limit: 3 },
    ],
    ["systems_scorecard", { answers: require("../lib/questions.js").EXAMPLE, limit: 3 }],
    ["sales_capacity", CAPACITY_EXAMPLE],
    ["cac_payback_ltv", LTV_EXAMPLE],
    ["sales_commission", COMMISSION_EXAMPLE],
    ["compare_exports", { file: "export-after.csv", before: "export-before.csv", ignore_columns: ["Modified"], limit: 2 }],
    ["renewals", { file: "renewals.csv", as_of: "2027-02-15", notice_days: 60, limit: 4 }],
    ["suggest_mapping", { file: "open-deals.csv" }],
    ["preview_file", { file: "../package.json" }],
  ];
  calls.forEach(([name, args]) => {
    const outcome = tools.call(tools.find(name), sampleRoot, args);
    assert.ok(readme.includes("```\n" + outcome.text + "\n```"), `the README does not show the current output of ${name}`);
  });
  // list_files shows modified dates, which differ on every machine, so only its shape is checked.
  const listed = tools.call(tools.find("list_files"), sampleRoot, {});
  listed.text.split("\n").slice(0, 4).forEach((line) => assert.ok(readme.includes(line), line));
  listed.data.files.forEach((file) => assert.match(readme, new RegExp(`\\n${file.path.replace(".", "\\.")} +${file.bytes.toLocaleString("en-US")}  \\d{4}-`)));
});

test("the test workflow pins its actions, has read-only permissions and runs three systems on two Node versions", () => {
  const workflow = read(".github/workflows/test.yml");
  const uses = Array.from(workflow.matchAll(/uses:\s*(\S+)/g), (found) => found[1]);
  assert.equal(uses.length, 2);
  uses.forEach((action) => assert.match(action, /^actions\/[a-z-]+@[0-9a-f]{40}$/, action));
  assert.match(workflow, /^permissions:\n {2}contents: read$/m);
  assert.match(workflow, /persist-credentials: false/);
  assert.match(workflow, /os: \[ubuntu-latest, windows-latest\]/);
  assert.match(workflow, /node-version: \[20, 22\]/);
  assert.match(workflow, /- run: node --test\n$/);
  assert.doesNotMatch(workflow, /secrets\.|pull_request_target|npm (install|ci)|write/);
  assert.match(read(".github/dependabot.yml"), /package-ecosystem: github-actions/);
});

test("line endings are fixed, and the license names its holder and year", () => {
  assert.match(read(".gitattributes"), /^\* text=auto eol=lf$/m);
  assert.match(read("LICENSE"), /^MIT License\n\nCopyright \(c\) 2026 Sean Henry\n/);
});

test("the sample data is made up: .example domains, 555-01 phone numbers, no real web addresses", () => {
  fs.readdirSync(path.join(root, "sample")).forEach((name) => {
    const text = read("sample/" + name);
    Array.from(text.matchAll(/[\w.+-]+@([\w.-]+)/g)).forEach((found) => assert.match(found[1], /\.example$/i, `${name}: ${found[0]}`));
    Array.from(text.matchAll(/https?:\/\/([^\s/?#,"]+)/gi)).forEach((found) => assert.match(found[1], /\.example$/i, `${name}: ${found[0]}`));
    Array.from(text.matchAll(/\b[\w-]+\.(com|net|org|io|co|ai|dev|app)\b/gi)).forEach((found) => assert.fail(`${name} names a real-looking domain: ${found[0]}`));
    Array.from(text.matchAll(/\(?\b\d{3}\)?[ .-]\d{3}[ .-]\d{4}\b/g)).forEach((found) => assert.match(found[0].replace(/\D/g, ""), /^55501\d{5}$/, `${name}: ${found[0]}`));
  });
  assert.deepEqual(fs.readdirSync(path.join(root, "sample")).sort(), ["accounts.csv", "commission-deals.csv", "contacts.csv", "crm-accounts.csv", "deal-history.csv", "export-after.csv", "export-before.csv", "forecast.csv", "leads.csv", "links.csv", "open-deals.csv", "opportunities.csv", "renewals.csv", "routed-leads.csv", "routing-rules.json", "rubric.json"]);
});

// The house rules for every file in the repository.

const textFiles = repoFiles.filter((file) => !/\.(png|jpg|gif|ico|xlsx|zip)$/.test(file));

test("no file uses a long dash", () => {
  const dashes = new RegExp("[" + String.fromCharCode(0x2014, 0x2013, 0x2015) + "]");
  textFiles.forEach((file) => assert.doesNotMatch(read(file), dashes, file));
});

test("no file names an AI model or its maker", () => {
  const names = reversed(["edualc", "ciporhtna", "tpg", "ianepo", "inimeg", "amall", "lartsim", "tolipoc", "tennos", "ukiah", "supo", "kcepeed", "korg", "dnegim"]);
  const pattern = new RegExp("\\b(" + names.join("|") + ")", "i");
  textFiles.forEach((file) => assert.doesNotMatch(read(file), pattern, file));
});

test("no file names a CRM or spreadsheet product", () => {
  const names = reversed(["ecrofselas", "topsbuh", "evirdepip", "lecxe", "steehs elgoog", "ohoz", "scimanyd", "elbatria", "tfosorcim", "ollopa", "hcaertuo", "tfolselas"]);
  const pattern = new RegExp("\\b(" + names.join("|") + ")\\b", "i");
  // The matching engine carries a list of free mail domains, which is data it
  // needs. That list is set aside here and nothing else in the file is.
  const withoutMailDomains = (text) => text.replace(/var FREE_EMAIL_DOMAINS = \[[^\]]*\];/, "").replace(/return \/\^\(yahoo\|hotmail\|outlook\|live\)[^\n]*\n/, "");
  textFiles.forEach((file) => assert.doesNotMatch(file === "lib/match.js" ? withoutMailDomains(read(file)) : read(file), pattern, file));
});

test("no file mentions pricing or a sales call", () => {
  // This file is left out, because it has to spell the phrases to look for them.
  textFiles.filter((file) => file !== "test/security.test.js").forEach((file) => assert.doesNotMatch(read(file), /book a call|schedule a demo|our pricing|pricing plan|\bper (month|seat)\b|free trial|contact sales/i, file));
});

test("no secrets or private paths are in the repository", () => {
  textFiles.forEach((file) => {
    const text = read(file);
    assert.doesNotMatch(text, /-----BEGIN [A-Z ]*PRIVATE KEY-----|\bAKIA[0-9A-Z]{16}\b|ghp_[A-Za-z0-9]{30,}|xox[abp]-[A-Za-z0-9-]{10,}/, file);
    assert.doesNotMatch(text, /\/home\/[a-z]+\/|\/Users\/(?!you\/)[A-Za-z]+\/|C:\\Users\\(?!you\b)/, file);
  });
});

// ---- Guard against the pattern used by malicious agent skills and packages ----

test("no bundled packages, no encoded blobs and no code built from text", () => {
  const { execFileSync } = require("node:child_process");
  const fs = require("node:fs");
  const path = require("node:path");
  const top = path.join(__dirname, "..");
  const tracked = execFileSync("git", ["ls-files"], { cwd: top, encoding: "utf8" }).split("\n").filter(Boolean);
  // A payload hidden in a bundled dependency folder is the common trick. There is no such folder here.
  assert.deepEqual(tracked.filter((file) => /(^|\/)node_modules\//.test(file)), []);
  assert.deepEqual(tracked.filter((file) => /\.(mjs|cjs|exe|dll|bin|sh|ps1|bat|cmd|wasm)$/i.test(file)), []);
  const manifest = JSON.parse(fs.readFileSync(path.join(top, "package.json"), "utf8"));
  ["dependencies", "devDependencies", "optionalDependencies", "peerDependencies", "bundledDependencies", "bundleDependencies"].forEach((key) => assert.equal(manifest[key], undefined, key));
  ["preinstall", "install", "postinstall", "prepare"].forEach((key) => assert.equal((manifest.scripts || {})[key], undefined, key));
  tracked
    .filter((file) => /\.(js|json|md|yml|yaml)$/.test(file) && !file.startsWith("test/"))
    .forEach((file) => {
      const text = fs.readFileSync(path.join(top, file), "utf8");
      assert.doesNotMatch(text, /runInThisContext|runInNewContext|node:vm|require\(["']vm["']\)|new Function|\beval\(/, file);
      assert.doesNotMatch(text, /[A-Za-z0-9+\/]{200,}={0,2}/, file + " holds a long encoded string");
      assert.doesNotMatch(text, /Action-Required/i, file);
    });
});
