# Read an angle

This circuit measures how far a gate turns the [arrow](../interference) of a qubit. Shor's algorithm, which splits a large number into its factors, uses the same method.

![Five qubits: four turns of growing size, then Read](circuit.svg)

```text
$ node circuits run phase-estimation --seed 1
10101  1000  ━━━━━━━━━━━━━━

0101 is 5, so 5/16 of a turn.
```

**How to read it:** the gate works on qubit 4, the character on the left. The other four form a number from 0 to 15, which counts the angle in sixteenths of a turn.

**Why:** qubit 0 controls the gate once, qubit 1 twice, qubit 2 four times and qubit 3 eight times. Qubit 4 itself stays the same. On each control, the arrow for 1 turns instead. In binary, 5/16 is 0.0101. Every doubling shifts the digits one place to the left, and full turns count as zero. *Read* turns the four angles into the digits 0101. Its full name is the inverse quantum Fourier transform.

**Try:** in `circuits/scripts/library.js`, change `5 / 16` to `1 / 3`. Then `node circuits/scripts/library.js phase-estimation` writes the new `circuit.json`. The angle now lies between 5/16 and 6/16, and 5 comes out in about 68% of the runs.
