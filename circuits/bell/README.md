# Bell pair

Two qubits that always give the same answer, although neither of them has an answer before you measure. This is the smallest example of entanglement.

![Two qubits: an H gate, then a CX gate from qubit 0 to qubit 1](circuit.svg)

```console
$ node circuits run bell --seed 1
00  ━━━━━━━━━━━━━━━━━━━━  503
11  ━━━━━━━━━━━━━━━━━━━━  497
```

**Result:** only 00 and 11, each in about half of the runs.

**Why:** the H gate makes qubit 0 a fair coin. The next gate, CX, turns qubit 1 around when qubit 0 is 1. From then on the pair is in one state together: both 0 or both 1.

**Try:** add `{ "g": "x", "q": [1] }` at the end. Now the two qubits always differ.
