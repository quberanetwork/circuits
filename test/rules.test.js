// SPDX-FileCopyrightText: 2026 Qubera
// SPDX-License-Identifier: AGPL-3.0-or-later

import assert from "node:assert/strict";
import test from "node:test";
import { CIRCUITS, load, problems } from "../src/index.js";

const good = { qubits: 2, shots: 1000, circuit: [{ g: "h", q: [0] }, { g: "cx", q: [0, 1] }] };
const paths = (spec) => problems(spec).map((p) => p.path);
const withGate = (op) => ({ ...good, circuit: [op] });

test("every circuit in this repository keeps to the rules of the Task API", () => {
  for (const name of Object.keys(CIRCUITS)) assert.deepEqual(problems(load(name).spec), [], name);
});

test("a rule that is broken is named", () => {
  assert.deepEqual(problems(good), []);
  assert.deepEqual(paths({ ...good, qubits: 0 }), ["qubits", "circuit.0.q", "circuit.1.q"]);
  assert.deepEqual(paths({ ...good, qubits: 101 }), ["qubits"]);
  assert.deepEqual(paths({ ...good, shots: 100_001 }), ["shots"]);
  assert.deepEqual(paths({ ...good, shots: 1.5 }), ["shots"]);
  assert.deepEqual(paths({ ...good, seed: -1 }), ["seed"]);
  assert.deepEqual(paths({ ...good, circuit: [] }), ["circuit"]);
  assert.deepEqual(paths({ ...good, extra: 1 }), ["extra"]);
  assert.deepEqual(paths(withGate({ g: "ccx", q: [0, 1, 2] })), ["circuit.0.g"]);
  assert.deepEqual(paths(withGate({ g: "toString", q: [0] })), ["circuit.0.g"]);
  assert.deepEqual(paths(withGate({ g: "cx", q: [0] })), ["circuit.0.q"]);
  assert.deepEqual(paths(withGate({ g: "cx", q: [1, 1] })), ["circuit.0.q"]);
  assert.deepEqual(paths(withGate({ g: "h", q: [2] })), ["circuit.0.q"]);
  assert.deepEqual(paths(withGate({ g: "rx", q: [0] })), ["circuit.0.a"]);
  assert.deepEqual(paths(withGate({ g: "h", q: [0], a: [1] })), ["circuit.0.a"]);
  assert.deepEqual(paths(withGate({ g: "rx", q: [0], a: [Number.NaN] })), ["circuit.0.a"]);
  assert.deepEqual(paths(null), ["(root)"]);
  assert.deepEqual(paths([]), ["(root)"]);
});

test("each method has its own number of qubits", () => {
  const large = (qubits, rest) => paths({ qubits, circuit: [{ g: "h", q: [0] }], ...rest });
  assert.deepEqual(large(28, { method: "statevector" }), []);
  assert.deepEqual(large(29, { method: "statevector" }), ["qubits"]);
  assert.deepEqual(large(30, { method: "statevector", precision: "single" }), []);
  assert.deepEqual(large(13, { method: "density_matrix" }), ["qubits"]);
  assert.deepEqual(large(100, { method: "mps" }), []);
  assert.deepEqual(large(5, { method: "magic" }), ["method"]);
});
