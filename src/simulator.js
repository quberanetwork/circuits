// SPDX-FileCopyrightText: 2026 Qubera
// SPDX-License-Identifier: AGPL-3.0-or-later

// A state-vector simulator for the gates of the Qubera Task API. It has no dependencies.
//
// The state of n qubits is a list of 2^n complex numbers, one for each outcome. Bit k of the position in that list
// is the value of qubit k, so qubit 0 is the rightmost character of an outcome. Each gate changes the list in place.

import { problems } from "./rules.js";

/** The largest circuit this simulator accepts. 26 qubits need 1 GB of memory, and every qubit more doubles that. */
export const MAX_QUBITS = 26;

const R = Math.SQRT1_2;

/** The 2 x 2 matrix of a gate on one qubit, as [a, b, c, d] with every number as [real, imaginary]. */
function matrix(gate, angle = 0) {
  const c = Math.cos(angle / 2);
  const s = Math.sin(angle / 2);
  switch (gate) {
    case "h": return [[R, 0], [R, 0], [R, 0], [-R, 0]];
    case "x": return [[0, 0], [1, 0], [1, 0], [0, 0]];
    case "y": return [[0, 0], [0, -1], [0, 1], [0, 0]];
    case "z": return [[1, 0], [0, 0], [0, 0], [-1, 0]];
    case "s": return [[1, 0], [0, 0], [0, 0], [0, 1]];
    case "sdg": return [[1, 0], [0, 0], [0, 0], [0, -1]];
    case "t": return [[1, 0], [0, 0], [0, 0], [R, R]];
    case "tdg": return [[1, 0], [0, 0], [0, 0], [R, -R]];
    case "sx": return [[0.5, 0.5], [0.5, -0.5], [0.5, -0.5], [0.5, 0.5]];
    case "rx": return [[c, 0], [0, -s], [0, -s], [c, 0]];
    case "ry": return [[c, 0], [-s, 0], [s, 0], [c, 0]];
    case "rz": return [[c, -s], [0, 0], [0, 0], [c, s]];
  }
}

/** One gate on one qubit: every pair of outcomes that differ only in that qubit is multiplied by the matrix. */
function applyOne(re, im, qubit, [a, b, c, d]) {
  const step = 2 ** qubit;
  for (let block = 0; block < re.length; block += 2 * step) {
    for (let i = block; i < block + step; i++) {
      const j = i + step;
      const re0 = re[i], im0 = im[i], re1 = re[j], im1 = im[j];
      re[i] = a[0] * re0 - a[1] * im0 + b[0] * re1 - b[1] * im1;
      im[i] = a[0] * im0 + a[1] * re0 + b[0] * im1 + b[1] * re1;
      re[j] = c[0] * re0 - c[1] * im0 + d[0] * re1 - d[1] * im1;
      im[j] = c[0] * im0 + c[1] * re0 + d[0] * im1 + d[1] * re1;
    }
  }
}

/** cx, cz and swap move numbers around or change their sign. `visit` gets the position where both qubits are 0. */
function applyTwo(re, im, gate, first, second) {
  const p = 2 ** first;
  const q = 2 ** second;
  const low = Math.min(p, q);
  const high = Math.max(p, q);
  for (let outer = 0; outer < re.length; outer += 2 * high) {
    for (let middle = outer; middle < outer + high; middle += 2 * low) {
      for (let i = middle; i < middle + low; i++) {
        if (gate === "cz") {
          re[i + p + q] = -re[i + p + q];
          im[i + p + q] = -im[i + p + q];
        } else {
          // cx exchanges 10 and 11 (written as first, second), swap exchanges 10 and 01.
          const from = i + p;
          const to = gate === "cx" ? i + p + q : i + q;
          const r = re[from], m = im[from];
          re[from] = re[to];
          im[from] = im[to];
          re[to] = r;
          im[to] = m;
        }
      }
    }
  }
}

/** The state after the last gate: two lists of 2^n numbers, the real and the imaginary parts. */
export function amplitudes(spec) {
  const wrong = problems(spec);
  if (wrong.length) throw new TypeError(wrong.map((w) => `${w.path}: ${w.message}`).join("\n"));
  if (spec.qubits > MAX_QUBITS)
    throw new RangeError(`This circuit has ${spec.qubits} qubits. The limit is ${MAX_QUBITS}.`);
  const re = new Float64Array(2 ** spec.qubits);
  const im = new Float64Array(2 ** spec.qubits);
  re[0] = 1;
  for (const { g, q, a } of spec.circuit) {
    if (q.length === 1) applyOne(re, im, q[0], matrix(g, a?.[0]));
    else applyTwo(re, im, g, q[0], q[1]);
  }
  return { re, im };
}

/** The chance of every outcome, by position. */
export function probabilities(spec) {
  const { re, im } = amplitudes(spec);
  for (let i = 0; i < re.length; i++) re[i] = re[i] * re[i] + im[i] * im[i];
  return re;
}

/** Random numbers from 0 to 1 that are the same for the same seed (the SplitMix32 generator). */
export function randomNumbers(seed) {
  let state = seed >>> 0;
  const next = () => {
    state = (state + 0x9e3779b9) | 0;
    let z = state ^ (state >>> 16);
    z = Math.imul(z, 0x21f0aaad);
    z ^= z >>> 15;
    z = Math.imul(z, 0x735a2d97);
    return (z ^ (z >>> 15)) >>> 0;
  };
  // 53 bits, as many as a number in JavaScript holds.
  return () => (next() * 2 ** 21 + (next() >>> 11)) / 2 ** 53;
}

/** An outcome as text, with qubit 0 on the right. */
export const label = (position, qubits) => position.toString(2).padStart(qubits, "0");

/**
 * Runs a circuit and measures every qubit at the end, `shots` times.
 * The result has the same form as `result.json` of the Task API.
 */
export function simulate(spec) {
  const chance = probabilities(spec);
  const { qubits, shots = 1000, seed = Math.floor(Math.random() * 2 ** 31) } = spec;
  const random = randomNumbers(seed);
  const numbers = Float64Array.from({ length: shots }, random).sort();
  const counts = {};
  let total = 0;
  let counted = 0;
  let last = 0;
  for (let i = 0; i < chance.length && counted < shots; i++) {
    if (chance[i] === 0) continue;
    total += chance[i];
    last = i;
    let n = 0;
    while (counted < shots && numbers[counted] < total) {
      n++;
      counted++;
    }
    if (n) counts[label(i, qubits)] = n;
  }
  // The chances add up to 1 except for the last few bits of a number. What is left belongs to the last outcome.
  if (counted < shots) {
    const key = label(last, qubits);
    counts[key] = (counts[key] ?? 0) + shots - counted;
  }
  return { bitOrder: "q0-rightmost", counts, schema: "sim.counts.v0" };
}
