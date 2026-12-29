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

**How to read it:** the energy is in hartree, a unit used in quantum chemistry. Two separate hydrogen atoms have -0.933 in this model, so it takes 0.204 to pull the molecule apart.

**Why:** the first three gates make the state with the lowest energy. That energy has parts that need two kinds of measurement, so qubit 2 is a coin that picks one of them in each of the 100,000 runs. [readings.js](../../src/readings.js) weights the results and adds them up. The weights are for two atoms 0.0735 nanometres apart and come from STO-3G, a simple standard description of where the electrons can be.

**Try:** in `circuit.json`, change the angle -0.223536998 to 0, and the energy rises to about -1.117. The best angle is found this way too: run the circuit with many angles and keep the one with the lowest energy. This is called VQE.
