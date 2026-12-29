# Teleportation

Qubit 0 starts in a state that gives 1 in 75% of the runs. At the end qubit 2 is in that state.

![Three qubits: qubits 1 and 2 become a Bell pair, qubit 0 meets qubit 1, and the last two gates correct qubit 2](circuit.svg)

```text
$ node circuits run teleportation --seed 1
000   49  ━━━
001   68  ━━━━━
010   75  ━━━━━
011   60  ━━━━
100  192  ━━━━━━━━━━━━━━
101  168  ━━━━━━━━━━━━
110  197  ━━━━━━━━━━━━━━
111  191  ━━━━━━━━━━━━━━

Qubit 2 is 1 in 74.8% of runs.
Qubit 0 started with 75.0%.
```

**How to read it:** qubit 2 is the character on the left. Qubits 0 and 1 are fair coins by then: the state has left qubit 0.

**Why:** qubits 1 and 2 form a Bell pair. The next two gates connect qubits 0 and 1. Now each of the four possible values of qubits 0 and 1 goes with its own version of the state on qubit 2. The last two gates turn every version into the right one. In 2012 physicists did this [over 143 kilometres](https://arxiv.org/abs/1205.3909). They measured on La Palma, sent the outcome to Tenerife and corrected the state there.

**Try:** in `circuit.json`, change the angle of the first gate. Both percentages change with it.
