// SPDX-FileCopyrightText: 2026 Qubera
// SPDX-License-Identifier: AGPL-3.0-or-later

// The search in circuits/grover stops after two rounds. These tests also stop it earlier and later, and count how
// often the right answer, 101, comes out.

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { load, probabilities, simulate } from "../src/index.js";

const { spec } = load("grover");
const start = spec.circuit.slice(0, 3);
const round = spec.circuit.slice(3, 43);
const search = (rounds) => ({ ...spec, seed: 1, circuit: [...start, ...Array(rounds).fill(round).flat()] });

// When to stop: a quarter of pi, times the square root of the number of possible answers.
const stop = (answers) => (Math.PI / 4) * Math.sqrt(answers);

test("eight answers: pi says 2.2 rounds, two find the answer 952 times out of 1,000 and four find it 9 times", () => {
  assert.equal(stop(8).toFixed(2), "2.22");
  const found = [0, 1, 2, 3, 4, 5].map((rounds) => simulate(search(rounds)).counts["101"]);
  assert.deepEqual(found, [126, 790, 952, 319, 9, 542]);
});

test("a million answers: pi says 785 rounds, which is the best moment, and after 1,570 the answer is lost", () => {
  const answers = 1_000_000;
  const right = 123_456;
  const state = new Float64Array(answers).fill(1 / Math.sqrt(answers));
  const chance = [state[right] ** 2];
  for (let rounds = 1; rounds <= 1570; rounds++) {
    state[right] = -state[right]; // mark the right answer
    let sum = 0;
    for (let i = 0; i < answers; i++) sum += state[i];
    const average = sum / answers;
    for (let i = 0; i < answers; i++) state[i] = 2 * average - state[i]; // mirror every value around the average
    chance.push(state[right] ** 2);
  }
  assert.equal(Math.round(stop(answers)), 785);
  assert.equal(chance.indexOf(Math.max(...chance)), 785);
  assert.ok(chance[785] > 0.9999999);
  assert.ok(chance[1570] < 0.000001);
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

test("the page of this search shows the same counts", () => {
  const page = readFileSync(new URL("../circuits/grover/README.md", import.meta.url), "utf8");
  const shown = [...page.matchAll(/^(\d) rounds? +(\d+) +━+$/gm)].map(([, rounds, times]) => [Number(rounds), Number(times)]);
  assert.deepEqual(shown, [1, 2, 3, 4].map((rounds) => [rounds, simulate(search(rounds)).counts["101"]]));
});
