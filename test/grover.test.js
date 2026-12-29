// SPDX-FileCopyrightText: 2026 Qubera
// SPDX-License-Identifier: AGPL-3.0-or-later

// The search in circuits/grover stops after two rounds. These tests also stop it earlier and later, and count how
// often the right answer, 101, comes out.

import assert from "node:assert/strict";
import test from "node:test";
import { load, probabilities, simulate } from "../src/index.js";

const { spec } = load("grover");
const start = spec.circuit.slice(0, 3);
const round = spec.circuit.slice(3, 43);
const search = (rounds) => ({ ...spec, seed: 1, circuit: [...start, ...Array(rounds).fill(round).flat()] });

test("two rounds find the answer 952 times out of 1,000, and four rounds find it 9 times", () => {
  const found = [0, 1, 2, 3, 4, 5].map((rounds) => simulate(search(rounds)).counts["101"]);
  assert.deepEqual(found, [126, 790, 952, 319, 9, 542]);
});

test("every round turns the state by the same angle, so the chance goes up and down like a wave", () => {
  const angle = Math.asin(Math.sqrt(1 / 8));
  for (let rounds = 0; rounds <= 5; rounds++) {
    const chance = Math.sin((2 * rounds + 1) * angle) ** 2;
    assert.ok(Math.abs(probabilities(search(rounds))[0b101] - chance) < 1e-12, `${rounds} rounds`);
  }
});

test("the circuit in this repository is the start and two of these rounds", () => {
  assert.deepEqual(search(2).circuit, spec.circuit);
});
