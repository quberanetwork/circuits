# Find and repair an error

The first gate puts qubit 0 in a state with a 75% chance of 1. Then three qubits carry that state together. One X gate makes the error: it flips qubit 0. The circuit compares the qubits to find the error, and repairs it.

![Three qubits: spread, error, compare and repair](circuit.svg)

```text
$ node circuits run bit-flip-code --seed 1
110  252  ━━━━━
111  748  ━━━━━━━━━━━━━━

The error was on qubit 0.
In 74.8% of the measurements,
qubit 0 read 1.
```

**How to read it:** qubit 0 is the character on the right. Each 1 to the left of it marks a qubit that differed from qubit 0 after the error. Here both did, so qubit 0 is the odd one out.

**Why:** two CX gates spread the state over the three qubits. After the error the same two gates compare qubits 1 and 2 with qubit 0: equal gives 0, different gives 1. If both give 1, the last part of the circuit flips qubit 0 back. Bit flips are one kind of error. To repair every kind on any one qubit, you need [at least five qubits](https://arxiv.org/abs/quant-ph/9602019).

**Try:** in [`circuit.json`](circuit.json), put the X gate on qubit 1 or 2, or remove it. Qubit 0 still gives 1 in about 75% of the measurements.
