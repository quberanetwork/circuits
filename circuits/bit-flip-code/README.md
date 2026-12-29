# Find and repair an error

Qubit 0 gives 1 in 75% of the runs, and three qubits carry that state together. An X gate makes the error: it flips qubit 0. The circuit compares the qubits with each other to find the error, and repairs it.

![Three qubits: spread, error, compare and repair](circuit.svg)

```text
$ node circuits run bit-flip-code --seed 1
110  252  ━━━━━
111  748  ━━━━━━━━━━━━━━

The error was on qubit 0.
Qubit 0 is 1 in 74.8% of runs.
```

**How to read it:** qubit 0 is the character on the right. Each 1 to the left of it marks a qubit that differed from qubit 0 after the error. Here both did, so qubit 0 is the odd one out.

**Why:** two CX gates spread the state over the three qubits. After the error the same two gates make the comparison. If qubits 1 and 2 both read 1, the last part of the circuit flips qubit 0 back. A flip is one kind of error. To repair any error on one of its qubits, a code needs [at least five](https://arxiv.org/abs/quant-ph/9602019).

**Try:** in `circuit.json`, put the X gate on qubit 1 or 2, or remove it. Qubit 0 still gives 1 in about 75% of the runs.
