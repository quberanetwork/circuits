// SPDX-FileCopyrightText: 2026 Qubera
// SPDX-License-Identifier: AGPL-3.0-or-later

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { amplitudes, CIRCUITS, fromQasm, load, probabilities, toQasm } from "../src/index.js";

const same = (a, b) => a.forEach((p, i) => assert.ok(Math.abs(p - b[i]) < 1e-9, `outcome ${i}: ${p} and ${b[i]}`));

test("every circuit is the same after writing and reading OpenQASM", () => {
  for (const name of Object.keys(CIRCUITS)) {
    const { spec } = load(name);
    assert.deepEqual(fromQasm(toQasm(spec)), { qubits: spec.qubits, circuit: spec.circuit }, name);
  }
});

test("the programs that Qiskit wrote give the chances that Qiskit calculates", () => {
  const programs = JSON.parse(readFileSync(new URL("from-qiskit.json", import.meta.url), "utf8"));
  assert.ok(programs.some((p) => p.qasm.includes("$1")) && programs.some((p) => p.qasm.includes("OPENQASM 2.0")));
  for (const { qasm, chances } of programs) same(probabilities(fromQasm(qasm)), chances);
});

test("version 2 is read, with registers, comments and angles", () => {
  const { qubits, circuit } = fromQasm(`OPENQASM 2.0;
    include "qelib1.inc"; // the standard gates
    qreg a[2]; qreg b[1]; creg c[3];
    h a; /* both
    qubits */ cx a[0], b[0];
    rz(-3*pi/4) a[1];
    rx(2*(pi/8)+.5) b[0];
    barrier a, b;
    measure a[0] -> c[0];
    measure b[0] -> c[2];`);
  assert.equal(qubits, 3);
  assert.deepEqual(circuit, [
    { g: "h", q: [0] }, { g: "h", q: [1] }, { g: "cx", q: [0, 2] },
    { g: "rz", q: [1], a: [(-3 * Math.PI) / 4] }, { g: "rx", q: [2], a: [Math.PI / 4 + 0.5] },
  ]);
});

test("a gate that the Task API does not have does what OpenQASM says it does", () => {
  const { cos, sin, PI, SQRT1_2 } = Math;
  const i = (angle) => [cos(angle), sin(angle)];
  const times = ([a, b], [c, d]) => [a * c - b * d, a * d + b * c];
  const real = (rows) => rows.map((row) => row.map((x) => [x, 0]));
  const u = (t, f, l) => [
    [[cos(t / 2), 0], times([-sin(t / 2), 0], i(l))],
    [times([sin(t / 2), 0], i(f)), times([cos(t / 2), 0], i(f + l))],
  ];
  const turn = (l) => u(0, 0, l);
  const rz = (l) => [[i(-l / 2), [0, 0]], [[0, 0], i(l / 2)]];
  const h = real([[SQRT1_2, SQRT1_2], [SQRT1_2, -SQRT1_2]]);
  // Qubit 0 decides whether the matrix works on qubit 1. Qubit 0 is the last bit of a position.
  const controlled = (m) => [0, 1, 2, 3].map((to) => [0, 1, 2, 3].map((from) =>
    (to & 1) !== (from & 1) ? [0, 0] : from & 1 ? m[to >> 1][from >> 1] : [Number(to === from), 0]));
  const [a, b, c, d] = [0.7, -1.9, 2.6, 1.3];
  const rx = (t) => [[[cos(t / 2), 0], [0, -sin(t / 2)]], [[0, -sin(t / 2)], [cos(t / 2), 0]]];
  /** A gate that only moves outcomes: `to` says where each of them goes. */
  const moves = (qubits, to) => real(Array.from({ length: 1 << qubits }, (_, x) => Array.from({ length: 1 << qubits }, (_, from) => Number(x === to(from)))));
  const gates = {
    id: real([[1, 0], [0, 1]]),
    [`p(${a})`]: turn(a), [`u1(${a})`]: turn(a), [`u2(${a}, ${b})`]: u(PI / 2, a, b),
    [`u3(${a}, ${b}, ${c})`]: u(a, b, c), [`u(${a}, ${b}, ${c})`]: u(a, b, c), [`U(${a}, ${b}, ${c})`]: u(a, b, c),
    sxdg: [[[0.5, -0.5], [0.5, 0.5]], [[0.5, 0.5], [0.5, -0.5]]],
    cy: controlled([[[0, 0], [0, -1]], [[0, 1], [0, 0]]]), ch: controlled(h),
    [`cp(${a})`]: controlled(turn(a)), [`cu1(${a})`]: controlled(turn(a)), [`crz(${a})`]: controlled(rz(a)),
    [`rzz(${a})`]: [0, 1, 2, 3].map((to) => [0, 1, 2, 3].map((from) => (to !== from ? [0, 0] : i(to === 0 || to === 3 ? -a / 2 : a / 2)))),
    [`phase(${a})`]: turn(a), [`u0(${a})`]: real([[1, 0], [0, 1]]), [`cphase(${a})`]: controlled(turn(a)),
    [`crx(${a})`]: controlled(rx(a)), [`cry(${a})`]: controlled(u(a, 0, 0)), csx: controlled([[[0.5, 0.5], [0.5, -0.5]], [[0.5, -0.5], [0.5, 0.5]]]),
    [`cu3(${a}, ${b}, ${c})`]: controlled(u(a, b, c)),
    [`cu(${a}, ${b}, ${c}, ${d})`]: controlled(u(a, b, c).map((row) => row.map((x) => times(x, i(d))))),
    [`rxx(${a})`]: [0, 1, 2, 3].map((to) => [0, 1, 2, 3].map((from) => (to === from ? [cos(a / 2), 0] : to === 3 - from ? [0, -sin(a / 2)] : [0, 0]))),
    ccx: moves(3, (x) => ((x & 3) === 3 ? x ^ 4 : x)), c3x: moves(4, (x) => ((x & 7) === 7 ? x ^ 8 : x)), c4x: moves(5, (x) => ((x & 15) === 15 ? x ^ 16 : x)),
    cswap: moves(3, (x) => (x === 3 ? 5 : x === 5 ? 3 : x)),
  };
  for (const [gate, wanted] of Object.entries(gates)) {
    const qubits = Math.log2(wanted.length);
    const all = [...Array(qubits).keys()].map((q) => `q[${q}]`);
    const found = wanted.map((_, from) => {
      const start = all.filter((_, q) => (from >> q) & 1).map((q) => `x ${q};`).join(" ");
      return amplitudes(fromQasm(`qubit[${qubits}] q; id q; ${start} ${gate} ${all.join(", ")}; x q[0]; x q[0];`));
    });
    // Nobody can measure one phase for the whole matrix, so the first number that is not 0 sets it.
    const [to, from] = wanted.flatMap((row, r) => row.map((x, k) => [r, k, x])).find(([, , x]) => Math.hypot(...x) > 0.1);
    const phase = times([found[from].re[to], found[from].im[to]], [wanted[to][from][0], -wanted[to][from][1]]);
    const size = Math.hypot(...phase);
    wanted.forEach((row, r) => row.forEach((x, k) => {
      const [re, im] = times(x, phase.map((y) => y / size));
      assert.ok(Math.hypot(found[k].re[r] - re, found[k].im[r] - im) < 1e-9, `${gate}, from ${k} to ${r}`);
    }));
  }
});

test("an outcome reads like the bits of the program", () => {
  const start = "qubit[2] q; x q[0];\n";
  const one = (text) => fromQasm(start + text).circuit;
  for (const text of [
    "bit[2] c; c = measure q;", "bit[2] c; c[0] = measure q[0]; c[1] = measure q[1];", "bit[2] c = measure q;", "measure q;",
    "creg a[1]; creg b[1]; measure q[0] -> a[0]; measure q[1] -> b[0];",
    "creg c[2]; creg meas[2]; measure q[0] -> meas[0]; measure q[1] -> meas[1];", // what measure_all of Qiskit adds
    "bit c; c = measure q[1];",
  ]) assert.deepEqual(one(text), [{ g: "x", q: [0] }], text);
  for (const text of ["bit[2] c; c[1] = measure q[0]; c[0] = measure q[1];", "creg c[2]; measure q[1] -> c[0]; measure q[0] -> c[1];"])
    assert.deepEqual(one(text), [{ g: "x", q: [1] }], text);
  const refuse = (text, reason) => assert.throws(() => one(text), reason, text);
  refuse("creg c[2]; measure q[0] -> c[0]; measure q[1] -> c[0];", /line 2: measure each qubit only once, into its own bit/);
  refuse("bit[3] c; c = measure q;", /line 2: these registers have different sizes/);
  refuse("c = measure q;", /line 2: no bits with the name c/);
  refuse("bit[2] c; c[2] = measure q[0];", /line 2: c\[2\] does not exist/);
  refuse("bit[2] q;", /line 2: q exists already/);
  assert.throws(() => fromQasm("qubit[3] q; bit[2] c; c[0] = measure q[2]; c[1] = measure q[0];"), /some qubits have no bit/);
});

test("the numbered qubits of real hardware are read", () => {
  const { qubits, circuit } = fromQasm("bit[2] c; h $1; cx $1, $3; c[0] = measure $1; c[1] = measure $3;");
  assert.equal(qubits, 4);
  assert.deepEqual(circuit, [{ g: "h", q: [1] }, { g: "cx", q: [1, 3] }]);
  assert.throws(() => fromQasm("qubit q; h $0;"), /\$0 next to qubits with a name/);
  assert.throws(() => fromQasm("h $0; qubit q;"), /q next to qubits with a number/);
});

test("an own gate becomes the gates it consists of", () => {
  const { circuit } = fromQasm(`OPENQASM 3.0;
    gate half(a) x { rz(a/2) x; h x; }
    gate pair(a, b) x, y { half(a) x; cx x, y; half(-b) y; }
    qubit[2] q;
    pair(pi, 1) q[1], q[0];`);
  assert.deepEqual(circuit, [
    { g: "rz", q: [1], a: [Math.PI / 2] }, { g: "h", q: [1] }, { g: "cx", q: [1, 0] },
    { g: "rz", q: [0], a: [-0.5] }, { g: "h", q: [0] },
  ]);
});

test("what it cannot read is refused with the line", () => {
  const refuse = (text, reason) => assert.throws(() => fromQasm(text), reason);
  refuse("qubit[2] q;\nfoo q[0];", /line 2: unknown gate foo/);
  refuse("qubit[2] q;\n\nh q[5];", /line 3: q\[5\] does not exist/);
  refuse("qubit[2] q;\nh r[0];", /line 2: no qubits with the name r\[0\]/);
  refuse("qreg q[1]; creg c[1];\nmeasure q[0] -> c[0];\nh q[0];", /line 3: this gate comes after a measurement/);
  refuse("qubit q; rx(pi/) q;", /cannot read the angle/);
  refuse("qubit q; rx(1/0) q;", /cannot read the angle/);
  refuse("qubit[2] q; cx q[0];", /cx needs 2 qubits/);
  refuse("qubit[2] q; if (c == 1) x q[0];", /line 1: "if" is not supported/);
  refuse("qubit[2] q;\nfor int i in [0:1] { h q[i]; }", /line 2: "for" is not supported/);
  refuse("qubit[2] q; ctrl @ x q[0], q[1];", /line 1: "ctrl @" is not supported/);
  refuse("qubit[2] q; cx q[0], q[0];", /cx needs different qubits/);
  refuse("gate a x { a x; } qubit q; a q;", /too many gates/);
  refuse("gate a x { h y; } qubit q; a q;", /uses y, which it does not have/);
  refuse("OPENQASM 3.0;", /there are no qubits/);
});
