# Fair coin

One qubit and one gate. The H gate puts the qubit halfway between 0 and 1, and only the measurement decides which of the two it becomes.

<p>
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="circuit-dark.svg">
  <img alt="One qubit with an H gate" src="circuit-light.svg">
</picture>
</p>

```console
$ node circuits run coin --seed 1
0  ━━━━━━━━━━━━━━━━━━━━  503
1  ━━━━━━━━━━━━━━━━━━━━  497
```

**Result:** about as many zeros as ones, and other counts every time you leave out the seed.

**Why:** a quantum computer has no program that picks the number. Before the measurement both answers are equally possible, and nothing in the qubit says which one comes out. On this simulator a random number takes over that last step.

**Try:** set `qubits` in `circuit.json` to 8 and add an H gate for each of the qubits 1 to 7. With `--shots 1` you get a random number from 0 to 255, in binary.
