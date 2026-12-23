const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const tools = require("../lib/tools.js");

test("the help text names every tool the server offers", () => {
  const help = spawnSync(process.execPath, [path.join(__dirname, "..", "bin", "gtm-mcp.js"), "--help"], { encoding: "utf8" }).stderr;
  const names = tools.definitions().map((tool) => tool.name);
  assert.equal(names.length, 10);
  names.forEach((name) => assert.ok(help.includes(name), name));
});
