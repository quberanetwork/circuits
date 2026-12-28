# Fair coin

A qubit is the bit of a quantum computer, and a gate is a step that changes it. This circuit has one of each. The H gate gives the qubit an equal chance of 0 and 1, and the measurement decides which of the two it becomes.

![One qubit with an H gate](circuit.svg)

```console
$ node circuits run coin --seed 1
0  ━━━━━━━━━━━━━━━━━━━━  503
1  ━━━━━━━━━━━━━━━━━━━━  497
```

**Result:** about as many zeros as ones. Run `node circuits run coin` for a new draw every time.

**Why:** until you measure, both answers are equally possible. The measurement picks one of them, and on a quantum computer that choice is random by nature. This simulator draws a random number for it.

**Try:** in `circuit.json`, set `qubits` to 8 and add an H gate for each of the qubits 1 to 7. Then `node circuits run coin --shots 1` gives a random number from 0 to 255, in binary.
