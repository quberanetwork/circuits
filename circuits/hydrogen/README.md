# The energy of hydrogen

In a hydrogen molecule, two atoms share two electrons. This circuit uses two qubits as a model of those electrons and estimates the energy of the molecule.

![Three qubits: qubits 0 and 1 get the state of the electrons, and qubit 2 chooses the measurement](circuit.svg)

```text
$ node circuits run hydrogen --seed 1
001  49482  ━━━━━━━━━━━━━━
010    623  ━
100   9690  ━━━
101  15128  ━━━━
110  15351  ━━━━
111   9726  ━━━

The energy is -1.137 hartree.
The exact answer is -1.137.
```

**How to read it:** the energy is in hartree, a unit used in quantum chemistry. Exact means exact for this model. In the same model, two separate hydrogen atoms have -0.933, so it takes 0.204 to pull the molecule apart.

**Why:** the first three gates make the state with the lowest energy. Estimating that energy takes two kinds of measurement, and qubit 2 is a coin that picks one in each of the 100,000 runs. [readings.js](../../src/readings.js) weights the results and adds them up. The weights are for two atoms 0.0735 nanometres apart. They were calculated with STO-3G, a standard set of simple shapes for electron clouds.

**Try:** in `circuit.json`, change the angle -0.223536998 to 0, and the energy rises to about -1.117. Trying many angles and keeping the lowest energy is a method called VQE.
