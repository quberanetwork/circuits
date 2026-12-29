// SPDX-FileCopyrightText: 2026 Qubera
// SPDX-License-Identifier: AGPL-3.0-or-later

// The search in circuits/grover stops after two rounds. These tests also stop it earlier and later, and count how
// often the right answer, 101, comes out.

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { chanceAfter, load, probabilities, simulate, whenToStop } from "../src/index.js";

const { spec } = load("grover");
const start = spec.circuit.slice(0, 3);
const round = spec.circuit.slice(3, 43);
const search = (rounds) => ({ ...spec, seed: 1, circuit: [...start, ...Array(rounds).fill(round).flat()] });

test("eight answers: pi says two rounds, which find the answer 952 times out of 1,000 and four find it 9 times", () => {
  assert.equal(whenToStop(8), 2);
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
  for (const [rounds, counted] of chance.entries())
    assert.ok(Math.abs(counted - chanceAfter(rounds, answers)) < 1e-9, `${rounds} rounds`);
  assert.equal(whenToStop(answers), 785);
  assert.equal(chance.indexOf(Math.max(...chance)), 785);
  assert.ok(chance[785] > 0.9999999);
  assert.ok(chance[1570] < 0.000001);
});

test("every round turns the state by the same angle, so the chance goes up and down like a wave", () => {
  for (let rounds = 0; rounds <= 5; rounds++)
    assert.ok(Math.abs(probabilities(search(rounds))[0b101] - chanceAfter(rounds, 8)) < 1e-12, `${rounds} rounds`);
});

test("from two answers to a hundred thousand, this is the best moment to stop", () => {
  for (let answers = 2; answers <= 100_000; answers++) {
    const stop = whenToStop(answers);
    const best = Math.max(...[-1, 0, 1].map((later) => chanceAfter(stop + later, answers)));
    assert.ok(best - chanceAfter(stop, answers) < 0.007, `${answers} answers`);
  }
});

test("the example in search.js shows what its functions give", () => {
  const source = readFileSync(new URL("../src/search.js", import.meta.url), "utf8").replace(/ +/g, " ");
  const percent = (rounds) => `${(100 * chanceAfter(rounds, 1_000_000)).toFixed(6)}%`;
  assert.ok(source.includes(`whenToStop(1_000_000) ${whenToStop(1_000_000)} rounds\n`));
  for (const rounds of [785, 1570]) assert.ok(source.includes(`chanceAfter(${rounds}, 1_000_000) ${percent(rounds)}\n`));
});

test("the circuit in this repository is the start and two of these rounds", () => {
  assert.deepEqual(search(2).circuit, spec.circuit);
});

test("the page of this search shows the same counts", () => {
  const page = readFileSync(new URL("../circuits/grover/README.md", import.meta.url), "utf8");
  const shown = [...page.matchAll(/^(\d) rounds? +(\d+) +━+$/gm)].map(([, rounds, times]) => [Number(rounds), Number(times)]);
  assert.deepEqual(shown, [1, 2, 3, 4].map((rounds) => [rounds, simulate(search(rounds)).counts["101"]]));
});
