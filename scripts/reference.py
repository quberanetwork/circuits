# SPDX-FileCopyrightText: 2026 Qubera
# SPDX-License-Identifier: AGPL-3.0-or-later

"""Calculates the chances in test/reference.json and test/from-qiskit.json with Qiskit, a different program than the
simulator here.

    pip install qiskit
    python3 scripts/reference.py
"""

import json
import random
from pathlib import Path

import qiskit
from qiskit import QuantumCircuit, qasm2, qasm3, transpile
from qiskit.quantum_info import Statevector

ROOT = Path(__file__).resolve().parent.parent
ONE = ["h", "x", "y", "z", "s", "sdg", "t", "tdg", "sx"]
TURN = ["rx", "ry", "rz"]
TWO = ["cx", "cz", "swap"]


def build(spec):
    circuit = QuantumCircuit(spec["qubits"])
    for op in spec["circuit"]:
        getattr(circuit, op["g"])(*op.get("a", []), *op["q"])
    return circuit


def chances(spec):
    return [round(float(p), 12) for p in Statevector(build(spec)).probabilities()]


def random_circuit(rng, qubits, gates):
    circuit = []
    for _ in range(gates):
        kind = rng.choice(ONE + 3 * TURN + (3 * TWO if qubits > 1 else []))
        if kind in TWO:
            circuit.append({"g": kind, "q": rng.sample(range(qubits), 2)})
        elif kind in TURN:
            circuit.append({"g": kind, "q": [rng.randrange(qubits)], "a": [round(rng.uniform(-7, 7), 6)]})
        else:
            circuit.append({"g": kind, "q": [rng.randrange(qubits)]})
    return {"qubits": qubits, "circuit": circuit}


rng = random.Random(2026)
library = {}
for file in sorted((ROOT / "circuits").glob("*/circuit.json")):
    library[file.parent.name] = chances(json.loads(file.read_text()))
cases = []
for number in range(60):
    spec = random_circuit(rng, 1 + number % 6, 10 + number)
    cases.append({**spec, "chances": chances(spec)})

rows = ",\n".join("    " + json.dumps(case, separators=(",", ":")) for case in cases)
names = ",\n".join(f"    {json.dumps(name)}: {json.dumps(values, separators=(',', ':'))}" for name, values in library.items())
(ROOT / "test" / "reference.json").write_text(
    f'{{\n  "madeWith": "Qiskit {qiskit.__version__}",\n  "library": {{\n{names}\n  }},\n  "random": [\n{rows}\n  ]\n}}\n'
)

# OpenQASM as Qiskit writes it, to test that this repository reads it: every common gate, in versions 2 and 3. Some
# programs are fitted to real hardware first, which moves the qubits to other places.
def random_program(rng, qubits, gates):
    circuit = QuantumCircuit(qubits)
    names = ONE + ["sxdg", "id", "ch", "cy", "ccx"] + TURN + ["p", "u"] + TWO + ["cp", "crz", "rzz"]
    angles = {"rx": 1, "ry": 1, "rz": 1, "p": 1, "u": 3, "cp": 1, "crz": 1, "rzz": 1}
    size = {"ch": 2, "cy": 2, "cx": 2, "cz": 2, "swap": 2, "cp": 2, "crz": 2, "rzz": 2, "ccx": 3}
    for name in rng.choices(names, k=gates):
        turns = [round(rng.uniform(-3, 3), 6) for _ in range(angles.get(name, 0))]
        getattr(circuit, name)(*turns, *rng.sample(range(qubits), size.get(name, 1)))
    return circuit


programs = []
for number in range(16):
    circuit = random_program(rng, 3 + number % 2, 20)
    measured = circuit.copy()
    measured.measure_all()
    if number % 4 > 1:
        line = [[q, q + 1] for q in range(circuit.num_qubits - 1)]
        measured = transpile(measured, basis_gates=["rz", "sx", "x", "cx"], coupling_map=line, optimization_level=1, seed_transpiler=number)
    write = qasm2.dumps if number % 8 > 3 else qasm3.dumps
    chance = [round(float(p), 12) for p in Statevector(circuit).probabilities()]
    programs.append({"qasm": write(measured), "chances": chance})
(ROOT / "test" / "from-qiskit.json").write_text("[\n" + ",\n".join("  " + json.dumps(p) for p in programs) + "\n]\n")
print(f"Qiskit {qiskit.__version__}: {len(library)} circuits, {len(cases)} random ones and {len(programs)} programs")
