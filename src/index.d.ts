// SPDX-FileCopyrightText: 2026 Qubera
// SPDX-License-Identifier: AGPL-3.0-or-later

export type Gate = {
  /** The name of the gate. */
  g: "h" | "x" | "y" | "z" | "s" | "sdg" | "t" | "tdg" | "sx" | "rx" | "ry" | "rz" | "cx" | "cz" | "swap";
  /** The qubits it works on, counted from 0. */
  q: number[];
  /** The angle of rx, ry and rz, in radians. */
  a?: number[];
};

/** A circuit, in the form of the `parameters` of a simulation in the Task API. */
export type Circuit = {
  qubits: number;
  circuit: Gate[];
  shots?: number;
  seed?: number;
  method?: "automatic" | "statevector" | "mps" | "density_matrix";
  precision?: "double" | "single";
};

/** The counts of every outcome, with qubit 0 as the rightmost character. */
export type Result = { bitOrder: "q0-rightmost"; counts: Record<string, number>; schema: "sim.counts.v0" };

export declare const MAX_QUBITS: number;
/** Runs a circuit and measures every qubit at the end. */
export declare function simulate(circuit: Circuit): Result;
/** The chance of every outcome, by position: qubit k is bit k of the position. */
export declare function probabilities(circuit: Circuit): Float64Array;
/** The state after the last gate. */
export declare function amplitudes(circuit: Circuit): { re: Float64Array; im: Float64Array };

/** After how many rounds a quantum search has to stop, with one right answer among this many. */
export declare function whenToStop(answers: number): number;
/** The chance that the right answer comes out after a number of rounds. */
export declare function chanceAfter(rounds: number, answers: number): number;

/** Everything that is wrong with a circuit. An empty list means that the Task API accepts it. */
export declare function problems(circuit: unknown): { path: string; message: string }[];
export declare const GATES: Record<Gate["g"], { qubits: 1 | 2; angles: 0 | 1 }>;
export declare const LIMITS: { qubits: number; shots: number; gates: number; seed: number; angle: number };
export declare const METHODS: Record<NonNullable<Circuit["method"]>, { double: number; single: number }>;

/** Writes OpenQASM 3. */
export declare function toQasm(circuit: Circuit): string;
/** Reads OpenQASM 2 or 3. */
export declare function fromQasm(text: string): { qubits: number; circuit: Gate[] };

/** The circuits of this repository: name and description. */
export declare const CIRCUITS: Record<string, string>;
/** Reads a circuit of this repository by name, or from a .json or .qasm file. */
export declare function load(nameOrFile: string): { name: string; about: string; spec: Circuit };
/** What the counts of a circuit of this repository mean. */
export declare const READINGS: Record<string, (counts: Result["counts"], circuit: Circuit) => string>;

/** Draws a circuit as text. */
export declare function draw(circuit: Circuit, options?: { width?: number; most?: number }): string;
export declare function bars(
  counts: Result["counts"],
  options?: { most?: number; width?: number },
): { lines: { key: string; bar: string; count: string; share: number }[]; hidden: number };
/** A circuit as JSON with one gate on each line. */
export declare function format(circuit: Circuit): string;
/** Counts as JSON with the outcomes in order. */
export declare function resultText(result: Result): string;
