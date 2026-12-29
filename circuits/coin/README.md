# Fair coin

A qubit is the bit of a quantum computer, and a gate is an operation on one or more qubits. This circuit has one of each. The qubit starts at 0. After the H gate, a measurement gives 0 or 1 with equal chance.

![One qubit with an H gate](circuit.svg)

```text
$ node circuits run coin --seed 1
0  503  ━━━━━━━━━━━━━━
1  497  ━━━━━━━━━━━━━━
```

Leave out `--seed 1` and you get a new draw every time.

**Why:** on a quantum computer the outcome is random by nature. This simulator calculates its random numbers from the seed, so the same seed gives the same counts.

**Try:** in [`circuit.json`](circuit.json), set `qubits` to 8 and add an H gate for each of the qubits 1 to 7. Then `node circuits run coin --shots 1` runs it once and gives a random number from 0 to 255, in binary.
