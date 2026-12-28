# The energy of hydrogen

Two atoms that share two electrons make a hydrogen molecule. This circuit puts two qubits in the state of those electrons and measures their energy. Scientists use the same method to study larger molecules and new materials.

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

**Result:** six outcomes that together give the energy. The simulated answer lies within a few thousandths of the exact one.

**Why:** the first three gates make the state with the lowest energy. That energy consists of parts that need two different measurements, so qubit 2 is a coin that chooses which one happens. `src/readings.js` multiplies each part by its number and adds them up. The numbers belong to two atoms that are 0.735 ångström apart, in a small standard model of their electrons (STO-3G).

**Try:** change the angle -0.2235 in `circuit.json` to 0, and the energy rises to about -1.117. The method finds the right angle by turning it until the energy stops falling.
