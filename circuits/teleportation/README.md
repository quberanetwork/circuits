# Teleportation

The first gate puts qubit 0 in a state with a 75% chance of 1. At the end, qubit 2 has that state and qubit 0 has lost it.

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

In 74.8% of the measurements,
qubit 2 read 1.
The first gate gave qubit 0
a 75.0% chance of 1.
```

**How to read it:** qubit 2 is the character on the left. The state has moved there, and qubits 0 and 1 now give 0 or 1 at random.

**Why:** qubits 1 and 2 form a Bell pair. Then a CX gate links qubits 0 and 1, and an H gate follows on qubit 0. The last two gates use qubits 0 and 1 to correct the state on qubit 2. In 2012 physicists did this [over 143 kilometers](https://arxiv.org/abs/1205.3909). They measured on La Palma, sent the outcome to Tenerife and corrected the state there.

**Try:** in [`circuit.json`](circuit.json), change the angle of the first gate. Both percentages change with it.
