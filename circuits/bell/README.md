# Bell pair

Each of these two qubits gives 0 or 1 at random, and they always give the same answer. This is the smallest example of entanglement.

![Two qubits: an H gate, then a CX gate from qubit 0 to qubit 1](circuit.svg)

```text
$ node circuits run bell --seed 1
00  503  ━━━━━━━━━━━━━━
11  497  ━━━━━━━━━━━━━━
```

**Why:** after the H gate, qubit 0 gives 0 or 1 with equal chance. The next gate, CX, flips qubit 1 when qubit 0 is 1. From then on the two qubits share one state, made of 00 and 11 in equal parts. One random bit, written down twice, also gives 00 and 11 equally often. The [CHSH test](../chsh) shows the difference.

**Try:** in [`circuit.json`](circuit.json), add `{ "g": "x", "q": [1] }` at the end of the list. This gate flips qubit 1, so the two now always differ and you get 01 and 10.
