// SPDX-FileCopyrightText: 2026 Qubera
// SPDX-License-Identifier: AGPL-3.0-or-later

// The functions behind the commands, for example:
//
//   import { load, simulate } from "./circuits/src/index.js";
//
//   const { spec } = load("bell");
//   const { counts } = simulate({ ...spec, shots: 5000 });
//   console.log(counts);

export { bars, draw } from "./draw.js";
export { format, resultText } from "./format.js";
export { CIRCUITS, load } from "./library.js";
export { fromQasm, toQasm } from "./qasm.js";
export { READINGS } from "./readings.js";
export { GATES, LIMITS, METHODS, problems } from "./rules.js";
export { chanceAfter, whenToStop } from "./search.js";
export { amplitudes, MAX_QUBITS, probabilities, simulate } from "./simulator.js";
