// SPDX-FileCopyrightText: 2026 Qubera
// SPDX-License-Identifier: AGPL-3.0-or-later

// The circuits in this repository, in the order in which they are easiest to learn.

import { existsSync, readFileSync } from "node:fs";
import { extname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { fromQasm } from "./qasm.js";

const FOLDER = fileURLToPath(new URL("../circuits", import.meta.url));

export const CIRCUITS = {
  "random-bit": "One qubit that gives 0 or 1 at random",
  interference: "Two paths to the same outcome add up or cancel out",
  bell: "Two qubits that always agree",
  ghz: "Five qubits that all agree",
  chsh: "Shows that two qubits are entangled",
  teleportation: "One qubit's state moves to another",
  "bit-flip-code": "One bit flip, found and repaired",
  "bernstein-vazirani": "Five hidden bits, found with one question",
  grover: "One of eight answers, found in two rounds 95% of the time",
  "phase-estimation": "Reads the angle of a gate as a number",
  maxcut: "Six people at a round table, in two teams",
  ising: "Eight small magnets in a sideways field",
  hydrogen: "Works out the energy of a hydrogen molecule",
};

/** Reads a circuit by its name in this repository, or from a .json or .qasm file. */
export function load(nameOrFile) {
  if (Object.hasOwn(CIRCUITS, nameOrFile))
    return { name: nameOrFile, about: CIRCUITS[nameOrFile], ...read(join(FOLDER, nameOrFile, "circuit.json")) };
  if (!existsSync(nameOrFile))
    throw new Error(`There is no circuit or file called ${nameOrFile}. Run node circuits list to see the circuits.`);
  return { name: nameOrFile, about: "", ...read(nameOrFile) };
}

function read(file) {
  const text = readFileSync(file, "utf8");
  if (extname(file) === ".qasm") return { spec: fromQasm(text) };
  let data;
  try {
    data = JSON.parse(text);
  } catch (error) {
    throw new Error(`${file} is not JSON: ${error.message}`);
  }
  // An order for the Task API holds the circuit under "parameters".
  return { spec: data?.kind === "QUANTUM_SIM" && data.parameters ? data.parameters : data };
}
