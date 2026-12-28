# Eight small magnets

Eight magnets stand in a row and all point up, in a field that pulls them sideways. The circuit follows them for a moment and measures where they point. Physicists use this model, the Ising model, to study magnetic materials.

![Eight qubits: the field and the neighbours take turns](circuit.svg)

```console
$ node circuits run ising --seed 1
00000000  ━━━━━━━━━━━━━━━━━━━━  924
00000001  ━━━━━━━━━━━━          532
10000000  ━━━━━━━━━━━           526
00000011  ━━━━━━━━━             416
11000000  ━━━━━━━━              384
10000001  ━━━━━━                274
00000111  ━━━━━━                260
10000011  ━━━━━                 222
and 202 other outcomes

The average direction is 0.24. It started at 1, with every magnet up.
```

**Result:** in an outcome, 0 is up and 1 is down. Up counts as 1 and down as -1, so the average direction starts at 1. At the end it is about 0.24.

**Why:** two things happen in the material at the same time: the field turns each magnet, and neighbours try to point the same way. The circuit does them one after the other, in ten small steps. The exact answer is 0.239. This circuit gives 0.246 on average, and smaller steps bring it closer. For eight magnets this simulator keeps 256 numbers, one for each pattern of up and down. For fifty magnets that is more than a million billion numbers. A quantum computer needs fifty qubits.

**Try:** in `circuits/scripts/library.js`, change `zz(-2 * step, q, q + 1)` to `zz(0, q, q + 1)`. Then `node circuits/scripts/library.js ising` writes the new `circuit.json`. The field now turns every magnet on its own, and the average direction goes to about -0.42.
