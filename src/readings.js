// SPDX-FileCopyrightText: 2026 Qubera
// SPDX-License-Identifier: AGPL-3.0-or-later

// What the counts of a circuit mean. Every function gets the counts and the circuit, and gives one or two sentences.

/** The average of f over the runs that `where` picks, or NaN when it picks none. Both get a function that gives the value of a qubit. */
function average(counts, f, where = () => true) {
  let runs = 0;
  let sum = 0;
  for (const [key, n] of Object.entries(counts)) {
    const bit = (q) => Number(key[key.length - 1 - q]);
    if (!where(bit)) continue;
    runs += n;
    sum += n * f(bit);
  }
  return sum / runs;
}

/** 1 when a qubit is 0 and -1 when it is 1, which is how physicists count. */
const sign = (bit) => 1 - 2 * bit;
const percent = (share) => `${(100 * share).toFixed(1)}%`;
const mostSeen = (counts) => Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0];

/** How often qubits 0 and 1 agree minus how often they differ, for the setting that qubits 2 and 3 choose. */
const agreement = (counts, a, b) =>
  average(counts, (bit) => sign(bit(0)) * sign(bit(1)), (bit) => bit(2) === a && bit(3) === b);

export function score(counts) {
  return agreement(counts, 0, 0) + agreement(counts, 0, 1) + agreement(counts, 1, 0) - agreement(counts, 1, 1);
}

/** Hydrogen with its atoms 0.735 ångström apart, in the smallest standard model (STO-3G). Energies in hartree. */
export const HYDROGEN = { alone: -0.3324042513238693, z0: 0.39793742484318045, z1: -0.39793742484318045, zz: -0.01128010425623538, xx: 0.18093119978423156 };

export function energy(counts) {
  const z = (bit) => bit(2) === 0;
  const x = (bit) => bit(2) === 1;
  const both = (bit) => sign(bit(0)) * sign(bit(1));
  return (
    HYDROGEN.alone +
    HYDROGEN.z0 * average(counts, (bit) => sign(bit(0)), z) +
    HYDROGEN.z1 * average(counts, (bit) => sign(bit(1)), z) +
    HYDROGEN.zz * average(counts, both, z) +
    HYDROGEN.xx * average(counts, both, x)
  );
}

export const direction = (counts) =>
  average(counts, (bit) => [0, 1, 2, 3, 4, 5, 6, 7].reduce((sum, q) => sum + sign(bit(q)), 0) / 8);

export const READINGS = {
  chsh: (counts) =>
    Number.isNaN(score(counts))
      ? "The score needs all four pairs of questions. Run it with more shots."
      : `The score is ${score(counts).toFixed(2)}. The classical limit is 2.`,
  teleportation: (counts, { circuit }) =>
    `Qubit 2 is 1 in ${percent(average(counts, (bit) => bit(2)))} of the runs. Qubit 0 started with ${percent(Math.sin(circuit[0].a[0] / 2) ** 2)}.`,
  "bit-flip-code": (counts) => {
    const read = mostSeen(counts).slice(0, 2);
    const error = { "00": "all three qubits agreed", "01": "the error was on qubit 1", 10: "the error was on qubit 2", 11: "the error was on qubit 0" };
    return `Qubits 2 and 1 read ${read}, so ${error[read]}. Qubit 0 is 1 in ${percent(average(counts, (bit) => bit(0)))} of the runs.`;
  },
  "bernstein-vazirani": (counts) => `The hidden number is ${mostSeen(counts).slice(1)}.`,
  grover: (counts) => `${mostSeen(counts)} came out most often.`,
  "phase-estimation": (counts) => {
    const read = mostSeen(counts).slice(1);
    const number = Number.parseInt(read, 2);
    return `Qubits 3 to 0 read ${read} most often, which is ${number}. That is ${number}/16 of a turn.`;
  },
  maxcut: (counts) => {
    const key = mostSeen(counts);
    const people = [0, 1, 2, 3, 4, 5];
    const team = (value) => people.filter((q) => key[5 - q] === value).join(", ");
    const pairs = people.filter((q) => key[5 - q] !== key[5 - ((q + 1) % 6)]).length;
    return `One team is ${team("0")} and the other is ${team("1")}. Pairs of neighbours in different teams: ${pairs} of 6.`;
  },
  ising: (counts) => `The average direction is ${direction(counts).toFixed(2)}. It started at 1, with every magnet up.`,
  hydrogen: (counts) =>
    Number.isNaN(energy(counts))
      ? "The energy needs both measurements. Run it with more shots."
      : `The energy is ${energy(counts).toFixed(3)} hartree. The exact answer of this model is -1.137.`,
};
