// SPDX-FileCopyrightText: 2026 Qubera
// SPDX-License-Identifier: AGPL-3.0-or-later

// The rules for a circuit in the Qubera Task API, as its documentation gives them.

/** Every gate with its number of qubits and of angles. */
export const GATES = {
  h: { qubits: 1, angles: 0 },
  x: { qubits: 1, angles: 0 },
  y: { qubits: 1, angles: 0 },
  z: { qubits: 1, angles: 0 },
  s: { qubits: 1, angles: 0 },
  sdg: { qubits: 1, angles: 0 },
  t: { qubits: 1, angles: 0 },
  tdg: { qubits: 1, angles: 0 },
  sx: { qubits: 1, angles: 0 },
  rx: { qubits: 1, angles: 1 },
  ry: { qubits: 1, angles: 1 },
  rz: { qubits: 1, angles: 1 },
  cx: { qubits: 2, angles: 0 },
  cz: { qubits: 2, angles: 0 },
  swap: { qubits: 2, angles: 0 },
};

export const LIMITS = { qubits: 100, shots: 100_000, gates: 10_000, seed: 2_147_483_647, angle: 10_000 };

/** How many qubits each method of the Task API holds. */
export const METHODS = {
  automatic: { double: 100, single: 100 },
  statevector: { double: 28, single: 30 },
  mps: { double: 100, single: 100 },
  density_matrix: { double: 12, single: 12 },
};

const FIELDS = new Set(["qubits", "shots", "circuit", "method", "precision", "seed"]);
const whole = (value, low, high) => Number.isInteger(value) && value >= low && value <= high;
const many = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;

/**
 * Everything that is wrong with a circuit, as a list of { path, message }. An empty list means that the Task API
 * accepts it. Stops after 20 problems.
 */
export function problems(spec) {
  const found = [];
  const say = (path, message) => found.push({ path, message });
  if (spec === null || typeof spec !== "object" || Array.isArray(spec)) {
    say("(root)", "must be an object with qubits, shots and circuit");
    return found;
  }
  for (const field of Object.keys(spec)) if (!FIELDS.has(field)) say(field, "is not a field of a circuit");
  if (!whole(spec.qubits, 1, LIMITS.qubits)) say("qubits", `must be a whole number from 1 to ${LIMITS.qubits}`);
  if (spec.shots !== undefined && !whole(spec.shots, 1, LIMITS.shots))
    say("shots", "must be a whole number from 1 to 100,000");
  if (spec.seed !== undefined && !whole(spec.seed, 0, LIMITS.seed))
    say("seed", "must be a whole number from 0 to 2,147,483,647");
  const method = spec.method ?? "automatic";
  const precision = spec.precision ?? "double";
  if (!Object.hasOwn(METHODS, method)) say("method", `must be ${Object.keys(METHODS).join(", ")}`);
  if (precision !== "double" && precision !== "single") say("precision", "must be double or single");
  const most = METHODS[method]?.[precision];
  if (whole(spec.qubits, 1, LIMITS.qubits) && most && spec.qubits > most)
    say("qubits", `must be ${most} or fewer for ${method} in ${precision} precision`);

  if (!Array.isArray(spec.circuit) || !whole(spec.circuit.length, 1, LIMITS.gates)) {
    say("circuit", "must be a list of 1 to 10,000 gates");
    return found;
  }
  for (let i = 0; i < spec.circuit.length && found.length < 20; i++) {
    const op = spec.circuit[i];
    const path = `circuit.${i}`;
    const gate = op && typeof op === "object" && Object.hasOwn(GATES, op.g) ? GATES[op.g] : null;
    if (!gate) {
      say(`${path}.g`, `must be one of ${Object.keys(GATES).join(", ")}`);
      continue;
    }
    for (const field of Object.keys(op)) if (!["g", "q", "a"].includes(field)) say(`${path}.${field}`, "is not a field of a gate");
    if (!Array.isArray(op.q) || op.q.length !== gate.qubits) say(`${path}.q`, `${op.g} needs ${many(gate.qubits, "qubit")}`);
    else if (op.q.some((q) => !whole(q, 0, (spec.qubits ?? 1) - 1)))
      say(`${path}.q`, `must be qubit numbers from 0 to ${(spec.qubits ?? 1) - 1}`);
    else if (new Set(op.q).size !== op.q.length) say(`${path}.q`, `${op.g} needs two different qubits`);
    const angles = op.a ?? [];
    if (!Array.isArray(angles) || angles.length !== gate.angles)
      say(`${path}.a`, gate.angles ? `${op.g} needs ${many(gate.angles, "angle")}` : `${op.g} has no angle`);
    else if (angles.some((x) => typeof x !== "number" || !Number.isFinite(x) || Math.abs(x) > LIMITS.angle))
      say(`${path}.a`, "must be an angle in radians from -10,000 to 10,000");
  }
  return found;
}
