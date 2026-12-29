// SPDX-FileCopyrightText: 2026 Qubera
// SPDX-License-Identifier: AGPL-3.0-or-later

// Runs every command on the pages of this repository and compares what it prints with what the page says.

import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readdirSync, readFileSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { CIRCUITS } from "../src/index.js";
import { LIBRARY } from "../scripts/library.js";
import { format } from "../src/format.js";

const root = fileURLToPath(new URL("..", import.meta.url));
const page = (path) => readFileSync(join(root, path), "utf8").replaceAll("\r\n", "\n");

/** An empty folder in which this repository is called circuits, as after git clone. */
function folder() {
  const empty = mkdtempSync(join(tmpdir(), "circuits-"));
  symlinkSync(root, join(empty, "circuits"), "junction");
  return empty;
}
const run = (command, cwd) => {
  const [program, ...words] = command.split(" ");
  assert.equal(program, "node", command);
  return execFileSync(process.execPath, words, {
    cwd,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
    env: { ...process.env, NO_COLOR: "1" },
  });
};
/** Every command after a $ in the blocks of a page, with the text that has to come out. */
const examples = (text) =>
  [...text.matchAll(/```text\n(\$ [\s\S]*?)```/g)].flatMap(([, block]) =>
    block.split(/^\$ /m).slice(1).map((part) => {
      const [command, ...lines] = part.trimEnd().split("\n");
      return { command, output: lines.join("\n") };
    }),
  );

test("the page of every circuit shows what its command prints", () => {
  const cwd = folder();
  const folders = readdirSync(join(root, "circuits"), { withFileTypes: true }).filter((entry) => entry.isDirectory());
  assert.deepEqual(folders.map((entry) => entry.name).sort(), Object.keys(CIRCUITS).sort());
  for (const name of Object.keys(CIRCUITS)) {
    const found = examples(page(`circuits/${name}/README.md`));
    assert.equal(found.length, 1, name);
    assert.equal(found[0].command, `node circuits run ${name} --seed 1`);
    assert.equal(run(found[0].command, cwd).trimEnd(), found[0].output, name);
  }
});

test("the first page shows what its commands print", () => {
  const cwd = folder();
  const text = page("README.md");
  writeFileSync(join(cwd, "mine.json"), text.match(/```text\n(\{[\s\S]*?)```/)[1]);
  const found = examples(text);
  assert.equal(found.length, 3);
  for (const { command, output } of found) assert.equal(run(command, cwd).trimEnd(), output, command);
  assert.equal(run("node circuits check mine.json", cwd), "Valid: 3 qubits, 3 gates.\n");
  assert.ok(text.includes("\nnode circuits export bell > bell.qasm\n"));
  writeFileSync(join(cwd, "bell.qasm"), run("node circuits export bell", cwd));
  assert.equal(run("node circuits check bell.qasm", cwd), "Valid: 2 qubits, 2 gates.\n");
});

test("a phone shows every row and every line below it: at most 30 characters", () => {
  const cwd = folder();
  for (const name of Object.keys(CIRCUITS))
    for (const line of run(`node circuits run ${name} --seed 1`, cwd).split("\n")) assert.ok(line.length <= 30, `${name}: ${line}`);
});

test("help shows the same list as no command at all", () => {
  const cwd = folder();
  assert.match(run("node circuits", cwd), /run <circuit>/);
  for (const words of ["help", "--help"]) assert.equal(run(`node circuits ${words}`, cwd), run("node circuits", cwd));
});

test("the commands also work inside the repository, after cd circuits", () => {
  assert.match(run("node circuits run bell --seed 1", root), /^00  503  ━+\n11  497  ━+\n$/);
});

test("the example in src/index.js runs in your own program", () => {
  const cwd = folder();
  const example = page("src/index.js").split("\n").filter((line) => line.startsWith("//   ")).map((line) => line.slice(5));
  writeFileSync(join(cwd, "mine.mjs"), example.join("\n"));
  assert.match(run("node mine.mjs", cwd), /'00': 2\d\d\d/);
});

test("every page names the file to change", () => {
  for (const name of Object.keys(CIRCUITS))
    assert.match(page(`circuits/${name}/README.md`), /^\*\*Try:\*\* in \[`(circuit\.json`\]\(circuit\.json|circuits\/scripts\/library\.js`\]\(\.\.\/\.\.\/scripts\/library\.js)\), /m, name);
});

test("the first page lists every circuit", () => {
  const rows = [...page("README.md").matchAll(/^\| \[(.+?)\]\(circuits\/(.+?)\) \| (.+?) \|$/gm)].map((m) => [m[1], m[3]]);
  assert.deepEqual(rows, Object.entries(CIRCUITS));
});

test("circuit.json holds what scripts/library.js writes", () => {
  for (const [name, { qubits, circuit }] of Object.entries(LIBRARY)) {
    const { shots } = JSON.parse(page(`circuits/${name}/circuit.json`));
    assert.equal(page(`circuits/${name}/circuit.json`), format({ qubits, shots, circuit }), name);
  }
});

test("a mistake gives one clear line and exit code 1", () => {
  const cwd = folder();
  for (const [command, reason] of [
    ["node circuits run nothing", /no circuit or file called nothing/],
    ["node circuits run", /Which circuit/],
    ["node circuits fly", /no command fly/],
    ["node circuits run bell --shots many", /shots: must be a whole number/],
    ["node circuits run bell --shots 0", /shots: must be a whole number from 1/],
  ])
    assert.throws(() => run(command, cwd), (error) => error.status === 1 && reason.test(error.stderr) && !/ {4}at /.test(error.stderr));
});
