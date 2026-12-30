# Read an angle

This circuit measures how far a gate turns the [arrow](../interference) of a qubit. Shor's algorithm, which splits a large number into its factors, uses the same method.

![Five qubits: four turns of growing size, then Read](circuit.svg)

```text
$ node circuits run phase-estimation --seed 1
10101  1000  ━━━━━━━━━━━━━━

0101 is 5, so 5/16 of a turn.
```

**How to read it:** the gate works on qubit 4, the character on the left. The X gate at the start sets it to 1, and it stays 1. The other four form a number from 0 to 15, which counts the angle in sixteenths of a turn.

**Why:** qubits 0 to 3 are switches: at 1 the gate works, at 0 it does not. After the H gates each switch has an arrow for 0 and one for 1, and the gate turns only the arrow for 1. For qubit 0 it turns by the angle itself, for qubit 1 by twice the angle, for qubit 2 by four times and for qubit 3 by eight times. Eight times 5/16 is two and a half turns. Whole turns leave no trace, and the half turn shows that the number is odd: its last bit is 1. *Read*, the inverse quantum Fourier transform, uses that bit to find the next one, and so on.

**Try:** in [`circuits/scripts/library.js`](../../scripts/library.js), change `5 / 16` to `1 / 3`. Then `node circuits/scripts/library.js phase-estimation` writes the new `circuit.json`. Run the circuit again: the angle now lies between 5/16 and 6/16, and 5 comes out in about 68% of the measurements.
