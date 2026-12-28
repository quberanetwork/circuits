# Eight small magnets

Eight magnets stand in a row and all point up, in a field that pulls them sideways. The circuit follows them for a moment and measures where they point. Physicists use this model, the Ising model, to study magnetic materials.

<p>
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="circuit-dark.svg">
  <img alt="Eight qubits: the field and the neighbours take turns" src="circuit-light.svg">
</picture>
</p>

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

**Result:** a few outcomes that come out often and many that are rare. The average direction starts at 1 and is about 0.24 at the end.

**Why:** two things happen in the material at the same time: the field turns each magnet, and neighbours try to point the same way. The circuit takes turns in ten small steps. The exact value is 0.239, and this circuit gives 0.246 when you count every possibility. Smaller steps bring it closer. Eight magnets have 256 possible states, which any computer can follow. Fifty magnets have more than a million billion, and that is where a quantum computer comes in.

**Try:** in `scripts/library.js`, change `zz(-2 * step, q, q + 1)` to `zz(0, q, q + 1)`, so that neighbours no longer feel each other. Then `node circuits/scripts/library.js ising` writes the new `circuit.json`. Every magnet now turns alone, and the average direction goes to about -0.42.
