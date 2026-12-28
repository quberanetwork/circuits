import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { CIRCUITS, fromQasm, load, probabilities, toQasm } from "../src/index.js";

const same = (a, b) => a.forEach((p, i) => assert.ok(Math.abs(p - b[i]) < 1e-9, `outcome ${i}: ${p} and ${b[i]}`));

test("every circuit is the same after writing and reading OpenQASM", () => {
  for (const name of Object.keys(CIRCUITS)) {
    const { spec } = load(name);
    assert.deepEqual(fromQasm(toQasm(spec)), { qubits: spec.qubits, circuit: spec.circuit }, name);
  }
});

test("a file that Qiskit wrote gives the chances that Qiskit calculates", () => {
  const text = readFileSync(new URL("from-qiskit.qasm", import.meta.url), "utf8");
  same(probabilities(fromQasm(text)), JSON.parse(readFileSync(new URL("from-qiskit.json", import.meta.url), "utf8")));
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
    measure b -> c;`);
  assert.equal(qubits, 3);
  assert.deepEqual(circuit, [
    { g: "h", q: [0] }, { g: "h", q: [1] }, { g: "cx", q: [0, 2] },
    { g: "rz", q: [1], a: [(-3 * Math.PI) / 4] }, { g: "rx", q: [2], a: [Math.PI / 4 + 0.5] },
  ]);
});

test("gates that the Task API does not have become gates that it has", () => {
  const chances = (text) => probabilities(fromQasm(`qubit[3] q; ${text}`));
  same(chances("x q[0]; x q[1]; ccx q[0], q[1], q[2];"), chances("x q;"));
  same(chances("h q[0]; sxdg q[0]; sx q[0]; h q[0]; id q[1];"), chances("x q[0]; x q[0];"));
  same(chances("x q[0]; h q[1]; cp(pi) q[0], q[1]; h q[1];"), chances("x q[0]; x q[1];"));
  same(chances("x q[0]; ch q[0], q[1];"), chances("x q[0]; h q[1];"));
  same(chances("x q[0]; h q[1]; crz(pi) q[0], q[1]; h q[1];"), chances("x q[0]; x q[1];"));
  same(chances("u(pi/2, 0, pi) q[0];"), chances("h q[0];"));
  same(chances("x q[0]; cy q[0], q[1];"), chances("x q[0]; y q[1];"));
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
  refuse("qubit[2] q;\nfoo q[0];", /line 2: the gate foo/);
  refuse("qubit[2] q;\n\nh q[5];", /line 3: q\[5\] does not exist/);
  refuse("qubit[2] q;\nh r[0];", /line 2: no qubits with the name r\[0\]/);
  refuse("qreg q[1]; creg c[1];\nmeasure q[0] -> c[0];\nh q[0];", /line 3: a gate after a measurement/);
  refuse("qubit q; rx(pi/) q;", /cannot read the angle/);
  refuse("qubit q; rx(1/0) q;", /cannot read the angle/);
  refuse("qubit[2] q; cx q[0];", /cx needs 2 qubits/);
  refuse("qubit[2] q; if (c == 1) x q[0];", /line 1/);
  refuse("qubit[2] q; cx q[0], q[0];", /cx needs different qubits/);
  refuse("gate a x { a x; } qubit q; a q;", /too many gates/);
  refuse("gate a x { h y; } qubit q; a q;", /uses y, which it does not have/);
  refuse("OPENQASM 3.0;", /there are no qubits/);
});
