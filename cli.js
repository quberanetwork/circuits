#!/usr/bin/env node
// SPDX-FileCopyrightText: 2026 Qubera
// SPDX-License-Identifier: AGPL-3.0-or-later

import { readFileSync } from "node:fs";
import { parseArgs } from "node:util";
import { bars, CIRCUITS, draw, load, problems, READINGS, resultText, simulate, toQasm } from "./src/index.js";

const HELP = `Quantum circuits with explanations, and a simulator to run them.

  list               every circuit in this repository
  show <circuit>     draw a circuit
  run <circuit>      simulate a circuit and count the outcomes
  check <circuit>    check that a circuit is valid
  export <circuit>   write a circuit as OpenQASM 3

For <circuit>, give a name from the list or your own .json or .qasm file.

  --shots <number>   how many times it runs, from 1 to 100,000
  --seed <number>    the same number gives the same counts again
  --json             print the counts as JSON
  --version          print the version`;

const colour = process.stdout.isTTY && !process.env.NO_COLOR;
const gold = (text) => (colour ? `\x1b[38;5;179m${text}\x1b[0m` : text);
const number = (n) => n.toLocaleString("en-US");
const plural = (n, word) => `${number(n)} ${word}${n === 1 ? "" : "s"}`;

function option(value, name) {
  if (value === undefined) return undefined;
  if (!/^\d+$/.test(value)) throw new Error(`${name}: must be a whole number`);
  return Number(value);
}

function open(name) {
  if (!name) throw new Error("Which circuit? Run node circuits list to see the names.");
  return load(name);
}

/** Stops with every problem when a circuit breaks a rule. */
function valid(spec) {
  const wrong = problems(spec);
  if (wrong.length) throw new Error(wrong.map((w) => `${w.path}: ${w.message}`).join("\n"));
  return spec;
}

const commands = {
  list() {
    const width = Math.max(...Object.keys(CIRCUITS).map((name) => name.length));
    for (const [name, about] of Object.entries(CIRCUITS)) console.log(`${gold(name.padEnd(width))}  ${about}`);
  },
  show(name) {
    const { about, spec } = open(name);
    valid(spec);
    if (about) console.log(`${about}\n`);
    console.log(draw(spec, { width: Math.min(process.stdout.columns ?? 76, 120), most: 60 }));
  },
  run(name, options) {
    const circuit = open(name);
    const spec = valid({
      shots: 1000,
      ...circuit.spec,
      ...(options.shots === undefined ? {} : { shots: options.shots }),
      ...(options.seed === undefined ? {} : { seed: options.seed }),
    });
    const result = simulate(spec);
    if (options.json) return console.log(resultText(result));
    // The count stands before the bar, and the bars are short, so a row fits on a phone.
    const { lines, hidden } = bars(result.counts, { most: 8, width: 14 });
    for (const { key, bar, count } of lines) console.log(`${key}  ${count}  ${gold(bar)}`);
    if (hidden) console.log(`and ${plural(hidden, "other outcome")}`);
    const reading = READINGS[circuit.name];
    if (reading) console.log(`\n${reading(result.counts, spec)}`);
  },
  check(name) {
    const { spec } = open(name);
    valid(spec);
    console.log(`Valid: ${plural(spec.qubits, "qubit")}, ${plural(spec.circuit.length, "gate")}.`);
  },
  export(name) {
    process.stdout.write(toQasm(valid(open(name).spec)));
  },
};

try {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      shots: { type: "string" },
      seed: { type: "string" },
      json: { type: "boolean" },
      help: { type: "boolean", short: "h" },
      version: { type: "boolean" },
    },
  });
  const [command, name] = positionals;
  if (values.version) console.log(JSON.parse(readFileSync(new URL("package.json", import.meta.url), "utf8")).version);
  else if (values.help || !command || command === "help") console.log(HELP);
  else if (!Object.hasOwn(commands, command)) throw new Error(`There is no command ${command}. Run node circuits to see them all.`);
  else commands[command](name, { json: values.json, shots: option(values.shots, "shots"), seed: option(values.seed, "seed") });
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
