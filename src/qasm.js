// SPDX-FileCopyrightText: 2026 Qubera
// SPDX-License-Identifier: AGPL-3.0-or-later

// OpenQASM is the common file format for quantum circuits. This file writes OpenQASM 3 and reads versions 2 and 3.

import { GATES } from "./rules.js";

/** The circuit as an OpenQASM 3 program that measures every qubit at the end. */
export function toQasm(spec) {
  const lines = ["OPENQASM 3.0;", 'include "stdgates.inc";', `qubit[${spec.qubits}] q;`, `bit[${spec.qubits}] c;`];
  for (const { g, q, a } of spec.circuit)
    lines.push(`${g}${a?.length ? `(${a.map(String).join(", ")})` : ""} ${q.map((x) => `q[${x}]`).join(", ")};`);
  lines.push("c = measure q;");
  return `${lines.join("\n")}\n`;
}

const op = (g, q, a) => (a === undefined ? { g, q } : { g, q, a: [a] });
const h = Math.PI / 2;

/** cz with an angle: turns the state by `angle` when both qubits are 1. Exact up to a phase that nobody can measure. */
const controlledPhase = (angle, a, b) => [
  op("rz", [a], angle / 2), op("cx", [a, b]), op("rz", [b], -angle / 2), op("cx", [a, b]), op("rz", [b], angle / 2),
];
/** Turns qubit c around when a and b are both 1. */
const toffoli = (a, b, c) => [
  op("h", [c]), op("cx", [b, c]), op("tdg", [c]), op("cx", [a, c]), op("t", [c]), op("cx", [b, c]), op("tdg", [c]),
  op("cx", [a, c]), op("t", [b]), op("t", [c]), op("h", [c]), op("cx", [a, b]), op("t", [a]), op("tdg", [b]), op("cx", [a, b]),
];
/** Turns the state by `angle` when every qubit in `q` is 1: a turn for each group of qubits that holds an odd number of ones. */
const allOnes = (angle, q) => {
  const gates = [];
  for (let group = 1; group < 1 << q.length; group++) {
    const rest = q.filter((_, i) => (group >> i) & 1);
    const last = rest.pop();
    const meet = rest.map((x) => op("cx", [x, last]));
    gates.push(...meet, op("rz", [last], (rest.length % 2 ? -angle : angle) / 2 ** (q.length - 1)), ...meet);
  }
  return gates;
};
const general = (theta, phi, lambda, q) => [op("rz", [q], lambda), op("ry", [q], theta), op("rz", [q], phi)];

/** `general` on qubit b when qubit a is 1. */
const controlledGeneral = (theta, phi, lambda, a, b) => [
  op("rz", [a], (lambda + phi) / 2), op("rz", [b], (lambda - phi) / 2), op("cx", [a, b]),
  ...general(-theta / 2, 0, -(phi + lambda) / 2, b), op("cx", [a, b]), ...general(theta / 2, phi, 0, b),
];
/** `gates` between two H gates on each qubit in `q`. */
const between = (q, gates) => [...q.map((x) => op("h", [x])), ...gates, ...q.map((x) => op("h", [x]))];
/** Turns qubit c by an eighth at a time, with a cx from each qubit in `from` in between. */
const eighths = (from, c) => from.flatMap((x, i) => [op(i % 2 ? "tdg" : "t", [c]), op("cx", [x, c])]);

/** The other gates in the standard files of OpenQASM and Qiskit, as gates of the Task API. `n` is qubits, `p` is angles. */
const TRANSLATED = {
  id: { n: 1, p: 0, to: () => [] },
  p: { n: 1, p: 1, to: ([l], [q]) => [op("rz", [q], l)] },
  u1: { n: 1, p: 1, to: ([l], [q]) => [op("rz", [q], l)] },
  u2: { n: 1, p: 2, to: ([f, l], [q]) => general(h, f, l, q) },
  u3: { n: 1, p: 3, to: ([t, f, l], [q]) => general(t, f, l, q) },
  u: { n: 1, p: 3, to: ([t, f, l], [q]) => general(t, f, l, q) },
  U: { n: 1, p: 3, to: ([t, f, l], [q]) => general(t, f, l, q) },
  sxdg: { n: 1, p: 0, to: (_, [q]) => [op("rx", [q], -h)] },
  cy: { n: 2, p: 0, to: (_, [a, b]) => [op("sdg", [b]), op("cx", [a, b]), op("s", [b])] },
  ch: { n: 2, p: 0, to: (_, [a, b]) => [op("ry", [b], -Math.PI / 4), op("cz", [a, b]), op("ry", [b], Math.PI / 4)] },
  cp: { n: 2, p: 1, to: ([l], [a, b]) => controlledPhase(l, a, b) },
  cu1: { n: 2, p: 1, to: ([l], [a, b]) => controlledPhase(l, a, b) },
  crz: { n: 2, p: 1, to: ([l], [a, b]) => [op("rz", [b], l / 2), op("cx", [a, b]), op("rz", [b], -l / 2), op("cx", [a, b])] },
  rzz: { n: 2, p: 1, to: ([l], [a, b]) => [op("cx", [a, b]), op("rz", [b], l), op("cx", [a, b])] },
  crx: { n: 2, p: 1, to: ([l], [a, b]) => between([b], TRANSLATED.crz.to([l], [a, b])) },
  cry: { n: 2, p: 1, to: ([l], [a, b]) => [op("ry", [b], l / 2), op("cx", [a, b]), op("ry", [b], -l / 2), op("cx", [a, b])] },
  csx: { n: 2, p: 0, to: (_, [a, b]) => between([b], controlledPhase(h, a, b)) },
  cu3: { n: 2, p: 3, to: ([t, f, l], [a, b]) => controlledGeneral(t, f, l, a, b) },
  cu: { n: 2, p: 4, to: ([t, f, l, g], [a, b]) => [op("rz", [a], g), ...controlledGeneral(t, f, l, a, b)] },
  rxx: { n: 2, p: 1, to: ([l], q) => between(q, TRANSLATED.rzz.to([l], q)) },
  ccx: { n: 3, p: 0, to: (_, [a, b, c]) => toffoli(a, b, c) },
  cswap: { n: 3, p: 0, to: (_, [a, b, c]) => [op("cx", [c, b]), ...toffoli(a, b, c), op("cx", [c, b])] },
  rccx: { n: 3, p: 0, to: (_, [a, b, c]) => between([c], [...eighths([b, a, b], c), op("tdg", [c])]) },
  rc3x: { n: 4, p: 0, to: (_, [a, b, c, d]) => {
    const end = between([d], [...eighths([c], d), op("tdg", [d])]);
    return [...end, op("cx", [a, d]), ...eighths([b, a, b], d), op("tdg", [d]), ...end];
  } },
  c3x: { n: 4, p: 0, to: (_, q) => between([q[3]], allOnes(Math.PI, q)) },
  c3sqrtx: { n: 4, p: 0, to: (_, q) => between([q[3]], allOnes(h, q)) },
  c4x: { n: 5, p: 0, to: (_, q) => between([q[4]], allOnes(Math.PI, q)) },
  u0: { n: 1, p: 1, to: () => [] },
};
TRANSLATED.phase = TRANSLATED.p;
TRANSLATED.cphase = TRANSLATED.cp;

/** The value of an angle such as `-3*pi/4`. `names` holds the angles of the own gate it stands in. */
function value(text, names = {}) {
  const parts = text.match(/\d+\.?\d*(?:[eE][-+]?\d+)?|\.\d+(?:[eE][-+]?\d+)?|[A-Za-zπτ_]\w*|[-+*/()]/g) ?? [];
  const wrong = () => new SyntaxError(`cannot read the angle ${text.trim()}`);
  if (parts.join("") !== text.replace(/\s+/g, "")) throw wrong();
  let at = 0;
  const sum = () => {
    let left = product();
    while (parts[at] === "+" || parts[at] === "-") left = parts[at++] === "+" ? left + product() : left - product();
    return left;
  };
  const product = () => {
    let left = signed();
    while (parts[at] === "*" || parts[at] === "/") left = parts[at++] === "*" ? left * signed() : left / signed();
    return left;
  };
  const signed = () => {
    if (parts[at] === "-") return at++, -signed();
    if (parts[at] === "+") return at++, signed();
    return single();
  };
  const single = () => {
    const part = parts[at++];
    if (part === undefined) throw wrong();
    if (part === "(") {
      const inside = sum();
      if (parts[at++] !== ")") throw wrong();
      return inside;
    }
    if (Object.hasOwn(names, part)) return names[part];
    if (part === "pi" || part === "π") return Math.PI;
    if (part === "tau" || part === "τ") return 2 * Math.PI;
    if (/^[\d.]/.test(part)) return Number(part);
    throw wrong();
  };
  const result = sum();
  if (at !== parts.length || !Number.isFinite(result)) throw wrong();
  return result;
}

/** Splits on commas that are not between brackets. */
function split(text) {
  const parts = [];
  let depth = 0;
  let part = "";
  for (const c of text) {
    if (c === "(") depth++;
    if (c === ")") depth--;
    if (c === "," && depth === 0) parts.push(part), (part = "");
    else part += c;
  }
  return part.trim() || parts.length ? [...parts, part] : [];
}

/** The statements of a program with the line on which each one starts. Blocks between braces stay in one piece. */
function statements(source) {
  const result = [];
  let line = 1;
  let first = 1;
  let text = "";
  let depth = 0;
  const end = () => {
    if (text.trim()) result.push({ line: first, text: text.trim().replace(/\s+/g, " ") });
    text = "";
  };
  for (const c of source) {
    if (!text.trim() && c.trim()) first = line;
    if (c === "\n") line++;
    if (c === "{") depth++;
    if (c === "}") depth--;
    if (c === ";" && depth === 0) end();
    else {
      text += c;
      if (c === "}" && depth === 0) end();
    }
  }
  end();
  return result;
}

const NAME = "[A-Za-z_]\\w*";
const GATE = new RegExp(`^(${NAME}) ?(\\(.*\\))? ?((?:${NAME}|\\$)[^()]*)$`);
const OWN_GATE = new RegExp(`^gate (${NAME}) ?(?:\\(([^)]*)\\))? ?([^{]*?) ?\\{(.*)\\}$`);
const IGNORED = /^(OPENQASM [\d.]+|include ".*"|barrier\b.*)$/;
const REGISTER = /^(?:([qc])reg (\w+) ?\[ ?(\d+) ?\]|(qu)?bit(?: ?\[ ?(\d+) ?\] ?| )(\w+))$/;
const MEASURE = /^(?:(.+?) ?= ?)?measure ([^>=]+?)(?: ?-> ?(.+))?$/;
/** Parts of OpenQASM that do more than list gates. */
const PROGRAM = /^(?:for|while|if|else|switch|def|let|const|input|output|reset|delay|box|extern|opaque)\b|^(?:ctrl|negctrl|inv|pow)\b.*?@/;

/**
 * Reads an OpenQASM 2 or 3 program into { qubits, circuit }. It takes qubits, gates, own gates, barriers and the
 * measurements at the end. Anything else, such as a loop, is refused with the line it stands on. An outcome shows the
 * qubits in order, so when a program measures them into bits in another order, each qubit gets the number of its bit.
 */
export function fromQasm(text) {
  const source = text.replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, " ")).replace(/\/\/[^\n]*/g, "");
  const registers = { qubits: new Map(), bits: new Map() };
  const total = { qubits: 0, bits: 0 };
  const own = new Map();
  const measured = new Set();
  const places = [];
  const circuit = [];
  let line = 1;
  const stop = (why) => {
    throw new SyntaxError(`line ${line}: ${why}`);
  };
  const angle = (part, names) => {
    try {
      return value(part, names);
    } catch (error) {
      return stop(error.message);
    }
  };
  /** Adds a register of qubits or bits when these words make one, and gives its name. */
  const declare = (words) => {
    const m = words.match(REGISTER);
    if (!m) return undefined;
    const kind = m[1] === "q" || m[4] ? "qubits" : "bits";
    const name = m[2] ?? m[6];
    if (registers.qubits.has(name) || registers.bits.has(name)) stop(`${name} exists already`);
    if (kind === "qubits" && total.qubits && !registers.qubits.size) stop(`${name} next to qubits with a number`);
    const size = Number(m[3] ?? m[5] ?? 1);
    registers[kind].set(name, { start: total[kind], size });
    total[kind] += size;
    return name;
  };
  /** The qubits or bits that a name such as q, q[2] or $2 stands for. */
  const find = (name, kind = "qubits") => {
    const wire = kind === "qubits" && name.trim().match(/^\$(\d+)$/);
    if (wire) {
      // Qubits of real hardware have a number and no register: Qiskit writes them after it fits a circuit to that hardware.
      if (registers.qubits.size) return stop(`${name.trim()} next to qubits with a name`);
      total.qubits = Math.max(total.qubits, Number(wire[1]) + 1);
      return [Number(wire[1])];
    }
    const m = name.trim().match(new RegExp(`^(${NAME})\\s*(?:\\[\\s*(\\d+)\\s*\\])?$`));
    const r = m && registers[kind].get(m[1]);
    if (!r) return stop(`no ${kind} with the name ${name.trim()}`);
    if (m[2] === undefined) return Array.from({ length: r.size }, (_, i) => r.start + i);
    if (Number(m[2]) >= r.size) return stop(`${name.trim()} does not exist`);
    return [r.start + Number(m[2])];
  };
  /** Adds one gate. Gates of your own add the gates they consist of. */
  const add = (name, a, q, depth = 0) => {
    if (circuit.length > 1_000_000 || depth > 50) stop(`${name} becomes too many gates`);
    if (new Set(q).size !== q.length) stop(`${name} needs different qubits`);
    const count = (n, angles) => {
      if (q.length !== n) stop(`${name} needs ${n} qubit${n === 1 ? "" : "s"}`);
      if (a.length !== angles) stop(`${name} has the wrong number of angles`);
    };
    const made = own.get(name);
    if (made) {
      count(made.qubits.length, made.angles.length);
      const names = Object.fromEntries(made.angles.map((n, i) => [n, a[i]]));
      for (const part of made.body) {
        const operands = part.operands.map((n) => {
          const at = made.qubits.indexOf(n);
          return at < 0 ? stop(`${name} uses ${n}, which it does not have`) : q[at];
        });
        add(part.name, part.angles.map((x) => angle(x, names)), operands, depth + 1);
      }
    } else if (Object.hasOwn(GATES, name) || name === "CX") {
      const gate = name === "CX" ? "cx" : name;
      count(GATES[gate].qubits, GATES[gate].angles);
      circuit.push(a.length ? { g: gate, q, a } : { g: gate, q });
    } else if (Object.hasOwn(TRANSLATED, name)) {
      count(TRANSLATED[name].n, TRANSLATED[name].p);
      circuit.push(...TRANSLATED[name].to(a, q));
    } else stop(`unknown gate ${name}`);
  };
  /** Takes `rx(pi/2) q[0]` apart. */
  const gate = (statement) => {
    const m = statement.match(GATE);
    if (!m) return stop(`cannot read ${statement.slice(0, 60)}`);
    return { name: m[1], angles: split((m[2] ?? "()").slice(1, -1)), operands: split(m[3]).map((x) => x.trim()) };
  };

  /** Writes down that a qubit is measured, and into which bit. */
  const measure = (from, to) => {
    const q = find(from);
    for (const x of q) measured.add(x);
    if (to === undefined) return;
    const bits = find(declare(to) ?? to, "bits");
    if (bits.length !== q.length) stop("these registers have different sizes");
    q.forEach((qubit, i) => {
      if (places.some((place) => place.qubit === qubit || place.bit === bits[i])) stop("measure each qubit only once, into its own bit");
      places.push({ qubit, bit: bits[i] });
    });
  };
  /** The number that each qubit gets: its own, or the number of its bit when the bits are in another order. */
  const numbers = () => {
    const order = places.toSorted((a, b) => a.bit - b.bit).map((place) => place.qubit);
    if (order.every((q, i) => i === 0 || q > order[i - 1])) return (q) => q;
    if (order.length < total.qubits) stop("the bits are in another order than the qubits, and some qubits have no bit");
    return (q) => order.indexOf(q);
  };

  for (const statement of statements(source)) {
    line = statement.line;
    const { text: words } = statement;
    let m;
    if (IGNORED.test(words) || declare(words)) continue;
    if ((m = words.match(PROGRAM))) stop(`"${m[0]}" is not supported. Use only gates, with the measurements at the end.`);
    if ((m = words.match(OWN_GATE))) {
      const list = (part) => split(part ?? "").map((x) => x.trim());
      const body = m[4].split(";").map((x) => x.trim()).filter((x) => x && !x.startsWith("barrier")).map(gate);
      own.set(m[1], { angles: list(m[2]), qubits: list(m[3]), body });
    } else if ((m = words.match(MEASURE))) measure(m[2], m[1] ?? m[3]);
    else {
      const { name, angles, operands } = gate(words);
      const lists = operands.map((name) => find(name));
      const a = angles.map((x) => angle(x));
      const times = Math.max(...lists.map((l) => l.length));
      if (lists.some((l) => l.length !== times && l.length !== 1)) stop("these registers have different sizes");
      for (let i = 0; i < times; i++) {
        const q = lists.map((l) => l[l.length === 1 ? 0 : i]);
        if (q.some((x) => measured.has(x))) stop("this gate comes after a measurement. Measure at the end.");
        add(name, a, q);
      }
    }
  }
  if (!total.qubits) stop("there are no qubits");
  const number = numbers();
  return { qubits: total.qubits, circuit: circuit.map((gate) => ({ ...gate, q: gate.q.map(number) })) };
}
