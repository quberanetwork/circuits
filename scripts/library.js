// SPDX-FileCopyrightText: 2026 Qubera
// SPDX-License-Identifier: AGPL-3.0-or-later

// Writes circuits/<name>/circuit.json, so you can see where each gate comes from.
// node scripts/library.js                      every circuit
// node scripts/library.js phase-estimation     only that one

import { realpathSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { format } from "../src/format.js";
import { whenToStop } from "../src/search.js";

const { PI } = Math;
const one = (g) => (q, a) => (a === undefined ? { g, q: [q] } : { g, q: [q], a: [a] });
const two = (g) => (a, b) => ({ g, q: [a, b] });
const [h, x, z, t, tdg, rx, ry, rz] = ["h", "x", "z", "t", "tdg", "rx", "ry", "rz"].map(one);
const [cx, cz] = ["cx", "cz"].map(two);
const range = (n) => Array.from({ length: n }, (_, i) => i);

/** Changes the sign of the state where qubits a, b and c are all 1. */
const ccz = (a, b, c) => [
  cx(b, c), tdg(c), cx(a, c), t(c), cx(b, c), tdg(c), cx(a, c), t(b), t(c), cx(a, b), t(a), tdg(b), cx(a, b),
];
/** Turns qubit c around when a and b are both 1. */
const ccx = (a, b, c) => [h(c), ...ccz(a, b, c), h(c)];
/** Turns the state by an angle where a and b are both 1. */
const cphase = (angle, a, b) => [rz(a, angle / 2), cx(a, b), rz(b, -angle / 2), cx(a, b), rz(b, angle / 2)];
/** Turns qubit b by an angle when a is 1. */
const cry = (angle, a, b) => [ry(b, angle / 2), cx(a, b), ry(b, -angle / 2), cx(a, b)];
/** An H gate on qubit b when a is 1. */
const ch = (a, b) => [ry(b, -PI / 4), cz(a, b), ry(b, PI / 4)];
/** The energy between two neighbors: turns the state by whether a and b are equal. */
const zz = (angle, a, b) => [cx(a, b), rz(b, angle), cx(a, b)];

function hiddenNumber() {
  const ones = [1, 2, 4]; // 10110, with qubit 0 on the right
  return [x(5), ...range(6).map((q) => h(q)), ...ones.map((q) => cx(q, 5)), ...range(6).map((q) => h(q))];
}

function search() {
  const mark = [x(1), ...ccz(0, 1, 2), x(1)]; // 101
  const all = (gate) => range(3).map((q) => gate(q));
  const lift = [...all(h), ...all(x), ...ccz(0, 1, 2), ...all(x), ...all(h)];
  const rounds = range(whenToStop(8)); // three qubits have eight answers, which takes two rounds
  return [...all(h), ...rounds.flatMap(() => [...mark, ...lift])];
}

export function readAngle(part = 5 / 16) {
  const turn = 2 * PI * part;
  const steps = [x(4), ...range(4).map((q) => h(q))];
  for (const q of range(4)) steps.push(...cphase(turn * 2 ** q, q, 4));
  // The inverse Fourier transform turns the angles of the four qubits into a number.
  steps.push({ g: "swap", q: [0, 3] }, { g: "swap", q: [1, 2] });
  for (const q of range(4)) {
    for (const before of range(q)) steps.push(...cphase(-PI / 2 ** (q - before), before, q));
    steps.push(h(q));
  }
  return steps;
}

function ring() {
  const first = 0.94237267;
  const second = 1.23451273;
  const third = 1.18358144;
  const layer = (cost, mix) => [
    ...range(6).flatMap((q) => zz(cost, q, (q + 1) % 6)),
    ...range(6).map((q) => rx(q, -mix)),
  ];
  return [...range(6).map((q) => h(q)), ...layer(first, third), ...layer(second, second), ...layer(third, first)];
}

export function magnets(slices = 10) {
  const step = 1 / slices; // the slices together make time 1
  const field = (time) => range(8).map((q) => rx(q, -2 * time));
  const neighbors = range(7).flatMap((q) => zz(-2 * step, q, q + 1));
  const steps = [...field(step / 2)];
  for (const n of range(slices)) steps.push(...neighbors, ...field(n < slices - 1 ? step : step / 2));
  return steps;
}

export const LIBRARY = {
  "random-bit": { qubits: 1, circuit: [h(0)] },
  interference: { qubits: 1, circuit: [h(0), rz(0, PI / 3), h(0)] },
  bell: { qubits: 2, circuit: [h(0), cx(0, 1)] },
  ghz: { qubits: 5, circuit: [h(0), cx(0, 1), cx(1, 2), cx(2, 3), cx(3, 4)] },
  chsh: {
    qubits: 4,
    circuit: [h(0), cx(0, 1), h(2), h(3), ...cry(-PI / 2, 2, 0), ry(1, -PI / 4), ...cry(PI / 2, 3, 1)],
  },
  teleportation: {
    qubits: 3,
    circuit: [ry(0, (2 * PI) / 3), h(1), cx(1, 2), cx(0, 1), h(0), cx(1, 2), cz(0, 2)],
  },
  "bit-flip-code": {
    qubits: 3,
    circuit: [ry(0, (2 * PI) / 3), cx(0, 1), cx(0, 2), x(0), cx(0, 1), cx(0, 2), ...ccx(1, 2, 0)],
  },
  "bernstein-vazirani": { qubits: 6, circuit: hiddenNumber() },
  grover: { qubits: 3, circuit: search() },
  "phase-estimation": { qubits: 5, circuit: readAngle() },
  maxcut: { qubits: 6, circuit: ring() },
  ising: { qubits: 8, circuit: magnets() },
  hydrogen: {
    qubits: 3,
    circuit: [
      x(0), ry(1, -0.223536998), cx(1, 0), h(2), ...ch(2, 0), ...ch(2, 1),
    ],
  },
};

const SHOTS = { hydrogen: 100_000, ising: 10_000, chsh: 10_000 };

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const names = process.argv.slice(2);
  for (const name of names.length ? names : Object.keys(LIBRARY)) {
    if (!Object.hasOwn(LIBRARY, name)) throw new Error(`There is no circuit with the name ${name}`);
    const { qubits, circuit } = LIBRARY[name];
    writeFileSync(new URL(`../circuits/${name}/circuit.json`, import.meta.url), format({ qubits, shots: SHOTS[name] ?? 1000, circuit }));
    console.log(`${name}: ${qubits} qubits, ${circuit.length} gates`);
  }
}
