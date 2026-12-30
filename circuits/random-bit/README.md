# Random bit

Qubits are the bits of a quantum computer, and gates are the steps that change them. This circuit has one of each. The qubit starts at 0. After the H gate, a measurement gives 0 or 1 with equal chance.

![One qubit with an H gate](circuit.svg)

```text
$ node circuits run random-bit --seed 1
0  503  ━━━━━━━━━━━━━━
1  497  ━━━━━━━━━━━━━━
```

Leave out `--seed 1` and the counts vary from run to run.

**Why:** on a quantum computer the outcome is random by nature. This simulator calculates its random numbers from the seed, so the same seed gives the same counts.

**Try:** in [`circuit.json`](circuit.json), set `qubits` to 8 and add an H gate for each of the qubits 1 to 7. Then `node circuits run random-bit --shots 1` measures once and gives a random number from 0 to 255, in binary.
