// Pins what this server shares with the scripts in GTM Agent Skills: the
// header names each check guesses a column from, the words that mean won,
// lost and closed, and small worked examples. The same lists and the same
// numbers are pinned in that repository's test/parity.test.js, so the two
// give the same answer on the same file.
const test = require("node:test");
const assert = require("node:assert/strict");
const csv = require("../lib/csv.js");
const funnel = require("../lib/funnel.js");

const namesOf = (columns, key) => columns.find((column) => column.key === key).names;

test("funnel conversion guesses the stage and furthest stage columns from the shared lists", () => {
  assert.deepEqual(namesOf(funnel.COLUMNS, "stage"), ["stage", "stage name", "deal stage", "opportunity stage", "sales stage", "pipeline stage", "status"]);
  assert.deepEqual(namesOf(funnel.COLUMNS, "furthest"), [
    "furthest stage",
    "furthest stage reached",
    "stage reached",
    "stage before lost",
    "lost at stage",
    "lost in stage",
    "lost stage",
    "stage when lost",
    "last stage",
    "last open stage",
    "stage before close",
    "previous stage",
    "prior stage",
  ]);
});

// Ten records: three open, three won and four lost, each lost one with the
// stage it was lost in. Both repositories pin the same counts for it.
const FUNNEL_ROWS = "1,A,\n2,B,\n3,C,\n4,Closed Won,\n5,Closed Won,\n6,Closed Won,\n7,Closed Lost,A\n8,Closed Lost,B\n9,Closed Lost,B\n10,Closed Lost,C\n";

test("funnel conversion reads the header the skills pack sample uses, and gives the shared worked example", () => {
  ["Stage Before Lost", "Furthest Stage", "Lost In Stage", "Prior Stage"].forEach((header) => {
    const result = funnel.analyse(csv.parse(`Deal,Stage,${header}\n` + FUNNEL_ROWS), { stages: ["A", "B", "C", "Closed Won"] });
    assert.equal(result.columns.furthest, 2, header);
    assert.equal(result.byFurthest, 4, header);
    assert.deepEqual(result.stages.map((entry) => entry.reached), [10, 8, 5, 3], header);
    assert.deepEqual(result.stages.map((entry) => (entry.rate === null ? null : Number((entry.rate * 100).toFixed(1)))), [80, 62.5, 60, null], header);
  });
});
