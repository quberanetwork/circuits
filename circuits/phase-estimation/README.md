# Read an angle

One gate turns a qubit by an unknown angle, and this circuit reads that angle as a number. Programs that calculate the energy of a molecule or take a large number apart have this circuit inside them.

<p>
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="circuit-dark.svg">
  <img alt="Five qubits: four turns of growing size, then Read" src="circuit-light.svg">
</picture>
</p>

```console
$ node circuits run phase-estimation --seed 1
10101  ━━━━━━━━━━━━━━━━━━━━  1000

Qubits 3 to 0 read 0101 most often, which is 5. That is 5/16 of a turn.
```

**Result:** the same outcome in every run. The first character is qubit 4, on which the gate works. The other four read 0101, which is 5, so the gate makes 5/16 of a turn.

**Why:** the gate runs once for qubit 0, twice for qubit 1, four times for qubit 2 and eight times for qubit 3. That gives four qubits that are turned further and further. *Read* is the inverse quantum Fourier transform, which turns those four angles into the digits of a number.

**Try:** in `scripts/library.js`, change `5 / 16` to `1 / 3`. Then `node circuits/scripts/library.js phase-estimation` writes the new `circuit.json`. The angle now lies between 5/16 and 6/16, and 5 comes out in about 68% of the runs.
