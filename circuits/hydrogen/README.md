# The energy of hydrogen

A hydrogen molecule has two atoms that share two electrons. This circuit puts two qubits in the state of those electrons and measures their energy. Scientists use the same method to study larger molecules and new materials.

<p>
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="circuit-dark.svg">
  <img alt="Three qubits with ten gates" src="circuit-light.svg">
</picture>
</p>

```console
$ node circuits run hydrogen --seed 1
001  ━━━━━━━━━━━━━━━━━━━━  49482
010  ━                       623
100  ━━━━                   9690
101  ━━━━━━                15128
110  ━━━━━━                15351
111  ━━━━                   9726

The energy is -1.137 hartree. The exact answer of this model is -1.137.
```

**What you see:** six outcomes that together give the energy. The simulated answer lies within a few thousandths of the exact one.

**How it works:** the first three gates make the state with the lowest energy. That energy consists of parts that need two different measurements, so qubit 2 is a coin that chooses which one happens. `src/readings.js` multiplies each part by its number and adds them up. The numbers belong to two atoms that are 0.735 ångström apart, in a small standard model of their electrons (STO-3G).

**Try this:** change the angle -0.2235 in `circuit.json`. Any other angle gives a higher energy, and that is how the method finds the right one when nobody knows it yet.
