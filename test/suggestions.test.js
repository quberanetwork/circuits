// SPDX-FileCopyrightText: 2026 Qubera
// SPDX-License-Identifier: AGPL-3.0-or-later

// Every page ends with something to try. These tests do it, and see what the page says you see.

import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { LIBRARY } from "../scripts/library.js";
import { amplitudes, probabilities, READINGS, simulate } from "../src/index.js";
import { direction, energy, score } from "../src/readings.js";

const { PI } = Math;
const seed = 1;
const copy = (name) => structuredClone(LIBRARY[name]);
const run = (spec, shots = 10_000) => simulate({ ...spec, shots, seed }).counts;
const share = (counts, where) => {
  const all = Object.entries(counts);
  const sum = (list) => list.reduce((total, [, n]) => total + n, 0);
  return sum(all.filter(([key]) => where(key))) / sum(all);
};
const near = (value, wanted, room) => assert.ok(Math.abs(value - wanted) < room, `${value} is not near ${wanted}`);

test("random-bit: eight qubits give a random number from 0 to 255", () => {
  const spec = { ...copy("random-bit"), qubits: 8 };
  for (const q of [1, 2, 3, 4, 5, 6, 7]) spec.circuit.push({ g: "h", q: [q] });
  const [[key]] = Object.entries(run(spec, 1));
  assert.match(key, /^[01]{8}$/);
  assert.equal(Object.keys(run(spec, 100_000)).length, 256);
});

test("interference: an angle of 0 always gives 0, and π always gives 1", () => {
  const spec = copy("interference");
  spec.circuit[1].a = [0];
  assert.deepEqual(run(spec), { 0: 10_000 });
  spec.circuit[1].a = [3.14159265];
  assert.deepEqual(run(spec), { 1: 10_000 });
});

test("interference: the arrows for 0 add up to 0.866, and the arrows for 1 leave 0.5", () => {
  const { re, im } = amplitudes(copy("interference"));
  near(Math.hypot(re[0], im[0]), 0.866, 0.0005);
  near(Math.hypot(re[1], im[1]), 0.5, 0.0005);
});

test("bell: with an X gate at the end the two qubits always differ", () => {
  const spec = copy("bell");
  spec.circuit.push({ g: "x", q: [1] });
  assert.deepEqual(Object.keys(run(spec)).sort(), ["01", "10"]);
});

test("ghz: the chain goes on to 20 qubits", () => {
  const spec = copy("ghz");
  spec.qubits = 20;
  for (let q = 4; q < 19; q++) spec.circuit.push({ g: "cx", q: [q, q + 1] });
  assert.deepEqual(Object.keys(run(spec)).sort(), ["0".repeat(20), "1".repeat(20)]);
});

test("ghz: the gates after a flip pass it on", () => {
  const spec = copy("ghz");
  spec.circuit.splice(4, 0, { g: "x", q: [3] });
  assert.deepEqual(Object.keys(run(spec)).sort(), ["00111", "11000"]);
});

test("chsh: the eight outcomes in the list are the right ones, together 85% of the measurements", () => {
  const counts = run(copy("chsh"));
  const right = Object.keys(counts).filter(([b, a, second, first]) => (first === second) === !(a === "1" && b === "1"));
  const list = Object.keys(counts).sort((a, b) => counts[b] - counts[a]).slice(0, 8);
  assert.deepEqual(right.sort(), list.sort());
  near(share(counts, (key) => right.includes(key)), 0.85, 0.01);
});

test("chsh: without the second gate the score drops to about 0", () => {
  const spec = copy("chsh");
  near(score(run(spec, 100_000)), 2.83, 0.03);
  spec.circuit.splice(1, 1);
  near(score(run(spec, 100_000)), 0, 0.03);
});

test("teleportation: qubit 2 follows the angle of the first gate", () => {
  const spec = copy("teleportation");
  for (const angle of [0, 1, 2, PI]) {
    spec.circuit[0].a = [angle];
    near(share(run(spec), (key) => key[0] === "1"), Math.sin(angle / 2) ** 2, 0.02);
  }
  for (const [angle, words] of [[2 * PI / 3, "a 75.0%"], [2.35, "an 85.1%"], [0.68, "an 11.1%"], [0.88, "an 18.1%"], [1.98, "a 69.9%"]]) {
    spec.circuit[0].a = [angle];
    assert.ok(READINGS.teleportation(run(spec), spec).endsWith(`gave qubit 0\n${words} chance of 1.`), words);
  }
});

test("bit-flip-code: qubit 0 stays right with the error on any qubit, or without one", () => {
  const spec = copy("bit-flip-code");
  const place = spec.circuit.findIndex((step) => step.g === "x");
  const says = { 0: "The error was on qubit 0.", 1: "The error was on qubit 1.", 2: "The error was on qubit 2." };
  for (const q of [0, 1, 2]) {
    spec.circuit[place].q = [q];
    const counts = run(spec);
    near(share(counts, (key) => key[2] === "1"), 0.75, 0.02);
    assert.ok(READINGS["bit-flip-code"](counts, spec).includes(says[q]));
  }
  spec.circuit.splice(place, 1);
  const counts = run(spec);
  near(share(counts, (key) => key[2] === "1"), 0.75, 0.02);
  assert.ok(READINGS["bit-flip-code"](counts, spec).includes("All three qubits agreed."));
});

test("bernstein-vazirani: other CX gates hide another number", () => {
  const spec = copy("bernstein-vazirani");
  spec.circuit = spec.circuit.filter((step) => !(step.g === "cx" && step.q[0] === 2));
  assert.deepEqual(Object.keys(run(spec)), ["110010"]);
  const more = copy("bernstein-vazirani");
  more.circuit.splice(more.circuit.findLastIndex((step) => step.g === "cx") + 1, 0, { g: "cx", q: [0, 5] });
  assert.deepEqual(Object.keys(run(more)), ["110111"]);
});

test("phase-estimation: an angle between two numbers gives the nearest one in about 68% of the measurements", async () => {
  const { readAngle } = await import("../scripts/library.js");
  near(share(run({ qubits: 5, circuit: readAngle(1 / 3) }, 100_000), (key) => key.slice(1) === "0101"), 0.68, 0.01);
});

test("phase-estimation: every number of sixteenths is read exactly", async () => {
  const { readAngle } = await import("../scripts/library.js");
  for (let n = 0; n < 16; n++)
    assert.deepEqual(Object.keys(run({ qubits: 5, circuit: readAngle(n / 16) })), [`1${n.toString(2).padStart(4, "0")}`]);
});

test("maxcut: without the last Compare and Mix the right answers still lead, with wrong ones next to them", () => {
  const spec = copy("maxcut");
  spec.circuit = spec.circuit.slice(0, -24);
  const counts = Object.entries(run(spec)).sort((a, b) => b[1] - a[1]);
  assert.deepEqual(counts.slice(0, 2).map(([key]) => key).sort(), ["010101", "101010"]);
  near((counts[0][1] + counts[1][1]) / 10_000, 0.24, 0.02);
  assert.ok(counts.length > 10);
});

test("ising: the circuit gives 0.246 on average, and twenty slices give 0.241", async () => {
  const { magnets } = await import("../scripts/library.js");
  const average = (circuit) => {
    const chances = probabilities({ qubits: 8, circuit });
    return direction(Object.fromEntries(Array.from(chances, (chance, i) => [i.toString(2).padStart(8, "0"), chance])));
  };
  near(average(magnets()), 0.246, 0.0005);
  near(average(magnets(20)), 0.241, 0.0005);
});

test("ising: magnets that do not feel each other turn to about -0.42", () => {
  const spec = copy("ising");
  near(direction(run(spec, 100_000)), 0.246, 0.01);
  // The generator writes zz(angle) as cx, rz(angle), cx, and these are the only rz gates.
  for (const step of spec.circuit) if (step.g === "rz") step.a = [0];
  near(direction(run(spec, 100_000)), -0.42, 0.01);
});

test("hydrogen: with an angle of 0 the energy rises to about -1.117", () => {
  const spec = copy("hydrogen");
  near(energy(run(spec, 100_000)), -1.137, 0.004);
  spec.circuit[1].a = [0];
  near(energy(run(spec, 100_000)), -1.117, 0.004);
});

test("a change in circuit.json shows in the next run, and the generator writes only the circuit you name", (t) => {
  const folder = mkdtempSync(join(tmpdir(), "circuits-"));
  t.after(() => rmSync(folder, { recursive: true, force: true }));
  const root = fileURLToPath(new URL("..", import.meta.url));
  for (const part of ["cli.js", "package.json", "src", "scripts", "circuits"]) cpSync(join(root, part), join(folder, "circuits", part), { recursive: true });
  const node = (...words) => execFileSync(process.execPath, words, { cwd: folder, encoding: "utf8", env: { ...process.env, NO_COLOR: "1" } });
  const file = join(folder, "circuits", "circuits", "chsh", "circuit.json");
  const spec = JSON.parse(readFileSync(file, "utf8"));
  spec.circuit.splice(1, 1);
  writeFileSync(file, JSON.stringify(spec));
  near(Number(node("circuits", "run", "chsh", "--seed", "1").match(/The score is (-?[\d.]+)\./)[1]), 0, 0.1);

  const generator = join(folder, "circuits", "scripts", "library.js");
  writeFileSync(generator, readFileSync(generator, "utf8").replace("5 / 16", "1 / 3"));
  assert.match(node("circuits/scripts/library.js", "phase-estimation"), /^phase-estimation: 5 qubits, 61 gates\n$/);
  assert.match(node("circuits", "run", "phase-estimation", "--seed", "1"), /0101 is 5, so 5\/16 of a turn\./);
  assert.deepEqual(JSON.parse(readFileSync(file, "utf8")), spec);
  const line = readFileSync(generator, "utf8").match(/^ *const mark .*$/m)[0];
  assert.equal(line.split("x(1)").length, 3);
  writeFileSync(generator, readFileSync(generator, "utf8").replace(line, line.replaceAll("x(1)", "x(2)")));
  node("circuits/scripts/library.js", "grover");
  assert.match(node("circuits", "run", "grover", "--seed", "1"), /^011  9[3-6]\d  ━+$/m);
  writeFileSync(generator, readFileSync(generator, "utf8").replace("zz(-2 * step, q, q + 1)", "zz(0, q, q + 1)"));
  node("circuits/scripts/library.js", "ising");
  assert.match(node("circuits", "run", "ising", "--seed", "1"), /The average direction is -0\.4\d\./);
});

test("too few measurements for a score or an energy give a sentence, not a number", () => {
  assert.match(READINGS.chsh({ "0000": 1 }), /The score needs all four pairs/);
  assert.match(READINGS.hydrogen({ "001": 3 }), /The energy needs both kinds of measurement/);
});
