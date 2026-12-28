"""Calculates the chances in test/reference.json with Qiskit, a different program than the simulator here.

    pip install qiskit
    python3 scripts/reference.py
"""

import json
import random
from pathlib import Path

import qiskit
from qiskit import QuantumCircuit, qasm3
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

# OpenQASM as Qiskit writes it, to test that this repository reads it.
example = QuantumCircuit(3)
example.h(0)
example.cp(0.75, 0, 1)
example.ccx(0, 1, 2)
example.u(0.3, 0.2, 0.1, 2)
example.barrier()
example.cy(1, 2)
example.rzz(0.4, 0, 2)
example.measure_all()
(ROOT / "test" / "from-qiskit.qasm").write_text(qasm3.dumps(example))
(ROOT / "test" / "from-qiskit.json").write_text(
    json.dumps([round(float(p), 12) for p in Statevector(example.remove_final_measurements(inplace=False)).probabilities()]) + "\n"
)
print(f"Qiskit {qiskit.__version__}: {len(library)} circuits and {len(cases)} random ones")
