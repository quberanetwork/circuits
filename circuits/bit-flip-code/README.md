# Find and repair an error

Three qubits carry the state of one. One error turns qubit 0 around, and the circuit finds and repairs it without looking at the state itself.

<p>
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="circuit-dark.svg">
  <img alt="Three qubits: spread, error, compare and repair" src="circuit-light.svg">
</picture>
</p>

```console
$ node circuits run bit-flip-code --seed 1
110  ━━━━━━━               252
111  ━━━━━━━━━━━━━━━━━━━━  748

Qubits 2 and 1 read 11, so the error was on qubit 0. Qubit 0 is 1 in 74.8% of the runs.
```

**Result:** qubits 2 and 1 always read 11, so the error was on qubit 0. After the repair qubit 0 gives 1 in about 75% of the runs, as it did before the error.

**Why:** two CX gates spread the state over three qubits. After the error the same two gates compare qubit 0 with the others. When both of them differ from qubit 0, the last step turns qubit 0 back. Quantum computers that repair their own errors build on this idea, with many more qubits.

**Try:** move the X gate to qubit 1 or 2, or remove it. Qubit 0 stays right every time.
