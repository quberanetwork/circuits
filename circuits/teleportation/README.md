# Teleportation

Qubit 0 starts in a state that gives 1 in 75% of the runs. At the end qubit 2 is in that state.

![Three qubits: qubits 1 and 2 become a Bell pair, qubit 0 meets qubit 1, and the last two gates correct qubit 2](circuit.svg)

```console
$ node circuits run teleportation --seed 1
000  ━━━━━                  49
001  ━━━━━━━                68
010  ━━━━━━━━               75
011  ━━━━━━                 60
100  ━━━━━━━━━━━━━━━━━━━   192
101  ━━━━━━━━━━━━━━━━━     168
110  ━━━━━━━━━━━━━━━━━━━━  197
111  ━━━━━━━━━━━━━━━━━━━   191

Qubit 2 is 1 in 74.8% of the runs. Qubit 0 started with 75.0%.
```

**Result:** qubit 2, on the left, is 1 in about 75% of the runs. Qubits 0 and 1 are two fair coins by then.

**Why:** qubits 1 and 2 form a Bell pair. Qubits 0 and 1 then interact, and each of them controls one of the last two gates, which correct qubit 2. In a laboratory two people do this over a distance: one measures and sends two ordinary bits, and the other corrects. The state moves from qubit 0 to qubit 2.

**Try:** in `circuit.json`, change the angle of the first gate. Qubit 2 follows.
