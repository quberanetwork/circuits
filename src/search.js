// SPDX-FileCopyrightText: 2026 Qubera
// SPDX-License-Identifier: AGPL-3.0-or-later

const { PI, asin, floor, sin, sqrt } = Math;

// Pi tells a quantum search when to
// stop: after π/4 × √answers rounds.
export function whenToStop(answers) {
  return floor(PI / 4 * sqrt(answers));
}

// The chance of the right answer grows
// until that round, and then shrinks.
export function chance(rounds, answers) {
  const angle = asin(1 / sqrt(answers));
  const turns = 2 * rounds + 1;
  return sin(turns * angle) ** 2;
}

// One right answer among a million:
//   whenToStop(1_000_000)    785 rounds
//   chance(785, 1_000_000)   99.999996%
//   chance(1570, 1_000_000)  0.000035%
