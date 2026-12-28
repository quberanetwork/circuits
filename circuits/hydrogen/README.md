# The energy of hydrogen

In a hydrogen molecule, two atoms share two electrons. This circuit puts two qubits in the state of those electrons and measures their energy. Scientists use the same method to study larger molecules and new materials.

![Three qubits: qubits 0 and 1 get the state of the electrons, and qubit 2 chooses the measurement](circuit.svg)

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

**Result:** six outcomes that together give the energy in hartree, a unit for the energy of molecules. The simulated answer lies within a few thousandths of the exact one.

**Why:** the first three gates make the state with the lowest energy. That energy consists of parts that need two different measurements, so qubit 2 is a coin that chooses which one happens. `src/readings.js` multiplies each part by its number and adds them up. The numbers belong to two atoms that are 0.735 ångström apart, in a small standard model of their electrons (STO-3G).

**Try:** in `circuit.json`, change the angle -0.223536998 to 0, and the energy rises to about -1.117. That is also how the best angle is found: try angles and keep the one with the lowest energy.
