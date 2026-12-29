// SPDX-FileCopyrightText: 2026 Qubera
// SPDX-License-Identifier: AGPL-3.0-or-later

const { PI, asin, floor, sin, sqrt } = Math;

// Every round brings a quantum search closer to
// the right answer, and later past it. Pi tells
// after how many rounds it has to stop.
export function whenToStop(answers) {
  return floor((PI / 4) * sqrt(answers));
}

// The chance that the right answer comes out.
// It goes up until then, and down after that.
export function chanceAfter(rounds, answers) {
  const turn = asin(1 / sqrt(answers));
  return sin((2 * rounds + 1) * turn) ** 2;
}

// One right answer among a million:
//   whenToStop(1_000_000)          785 rounds
//   chanceAfter(785, 1_000_000)    99.999996%
//   chanceAfter(1570, 1_000_000)   0.000035%
