# Eight small magnets

Eight magnets stand in a row and all point up at the start. Then a sideways field turns them, while neighbors try to point the same way. The circuit follows them for a short time and measures whether each one points up or down. This is the Ising model, which physicists use to study magnetic materials.

![Eight qubits: the field and the neighbors act one after the other](circuit.svg)

```text
$ node circuits run ising --seed 1
00000000  924  ━━━━━━━━━━━━━━
00000001  532  ━━━━━━━━
10000000  526  ━━━━━━━━
00000011  416  ━━━━━━
11000000  384  ━━━━━━
10000001  274  ━━━━
00000111  260  ━━━━
10000011  222  ━━━
and 202 other outcomes

The average direction is 0.24.
It started at 1.
```

**How to read it:** 0 is up and 1 is down. The average direction counts up as 1 and down as -1, over all magnets and all 10,000 measurements.

**Why:** two things happen in the material at the same time: the field turns each magnet, and neighbors try to point the same way. The circuit cuts the time into ten slices, and in each slice the field and the neighbors act one after the other. That makes a small error: averaged over many more measurements, ten slices give 0.246 and twenty give 0.241, while the exact answer is 0.239.

For eight magnets this simulator keeps 256 numbers, one for each pattern of up and down. For fifty magnets that is more than a million billion numbers. On a quantum computer fifty qubits are enough.

**Try:** in [`circuits/scripts/library.js`](../../scripts/library.js), change `zz(-2 * step, q, q + 1)` to `zz(0, q, q + 1)`. Then `node circuits/scripts/library.js ising` writes the new `circuit.json`. Run the circuit again: the field now turns every magnet on its own, and the average direction goes to about -0.42.
