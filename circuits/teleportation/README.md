# Teleportation

Qubit 0 starts in a state that gives 1 in 75% of the runs. At the end qubit 2 is in that state instead.

<p>
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="circuit-dark.svg">
  <img alt="Three qubits with seven gates" src="circuit-light.svg">
</picture>
</p>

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

Qubit 2 is 1 in 74.8% of the runs. Qubit 0 started with 75%.
```

**What you see:** qubit 2, on the left, is 1 in about 75% of the runs. Qubits 0 and 1 are random and tell nothing about the state.

**How it works:** qubits 1 and 2 form a Bell pair. Qubit 0 meets qubit 1, and what comes out of that meeting says how qubit 2 has to be corrected. In a laboratory two people do this over a distance: one measures and sends two ordinary bits, and the other corrects. Here the last two gates do the correction. The state moves and is not copied: qubit 0 no longer has it.

**Try this:** change the angle of the first gate. Qubit 2 follows.
