// SPDX-FileCopyrightText: 2026 Qubera
// SPDX-License-Identifier: AGPL-3.0-or-later

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { CIRCUITS, load, MAX_QUBITS, probabilities, simulate } from "../src/index.js";

const reference = JSON.parse(readFileSync(new URL("reference.json", import.meta.url), "utf8"));
const close = (ours, theirs, name) => {
  assert.equal(ours.length, theirs.length, name);
  ours.forEach((p, i) => assert.ok(Math.abs(p - theirs[i]) < 1e-9, `${name}, outcome ${i}: ${p} and ${theirs[i]}`));
};

test("every circuit in this repository gives the chances that Qiskit calculates", () => {
  assert.deepEqual(Object.keys(reference.library).sort(), Object.keys(CIRCUITS).sort());
  for (const name of Object.keys(CIRCUITS)) close(probabilities(load(name).spec), reference.library[name], name);
});

test("60 random circuits give the chances that Qiskit calculates", () => {
  assert.equal(reference.random.length, 60);
  reference.random.forEach(({ chances, ...spec }, i) => close(probabilities(spec), chances, `random circuit ${i}`));
});

test("every gate is in the random circuits", async () => {
  const { GATES } = await import("../src/rules.js");
  const used = new Set(reference.random.flatMap((c) => c.circuit.map((op) => op.g)));
  assert.deepEqual([...used].sort(), Object.keys(GATES).sort());
});

test("the counts add up to the number of runs, and follow the chances", () => {
  for (const name of Object.keys(CIRCUITS)) {
    const { spec } = load(name);
    const { counts, bitOrder, schema } = simulate({ ...spec, shots: 100_000, seed: 7 });
    assert.equal(bitOrder, "q0-rightmost");
    assert.equal(schema, "sim.counts.v0");
    assert.equal(Object.values(counts).reduce((a, b) => a + b, 0), 100_000);
    // Chi-squared per outcome that is expected at least 20 times. With the seed fixed this always gives the same answer.
    const chances = probabilities(spec);
    let sum = 0;
    let outcomes = 0;
    chances.forEach((p, i) => {
      const expected = p * 100_000;
      const seen = counts[i.toString(2).padStart(spec.qubits, "0")] ?? 0;
      if (p < 1e-12) assert.equal(seen, 0, `${name}: an outcome that cannot happen`);
      if (expected < 20) return;
      sum += (seen - expected) ** 2 / expected;
      outcomes++;
    });
    assert.ok(sum < outcomes + 4 * Math.sqrt(2 * outcomes) + 4, `${name}: ${sum} over ${outcomes} outcomes`);
  }
});

test("the same seed gives the same counts, and another seed gives others", () => {
  const { spec } = load("ising");
  assert.deepEqual(simulate({ ...spec, seed: 5 }), simulate({ ...spec, seed: 5 }));
  assert.notDeepEqual(simulate({ ...spec, seed: 5 }), simulate({ ...spec, seed: 6 }));
});

test("one run gives one outcome", () => {
  const { counts } = simulate({ qubits: 1, shots: 1, circuit: [{ g: "h", q: [0] }] });
  assert.deepEqual(Object.values(counts), [1]);
});

test("qubit 0 is the rightmost character", () => {
  assert.deepEqual(simulate({ qubits: 3, shots: 10, circuit: [{ g: "x", q: [0] }] }).counts, { "001": 10 });
});

test("a circuit that is too large for this simulator is refused before it takes any memory", () => {
  const circuit = [{ g: "h", q: [0] }];
  assert.throws(() => simulate({ qubits: MAX_QUBITS + 1, circuit }), /27 qubits, and this simulator takes up to 26/);
});
