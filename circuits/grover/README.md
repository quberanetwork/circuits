# Search

One of eight answers is the right one, and the circuit has a step that recognises it. Trying them one by one takes 4.5 tries on average. After two rounds of this search the right answer comes out in about 95% of the runs.

![Three qubits: H gates, then Mark and Lift, twice](circuit.svg)

```console
$ node circuits run grover --seed 1
000  ━                       7
001  ━                       6
010  ━                       8
011  ━                       6
100  ━                       6
101  ━━━━━━━━━━━━━━━━━━━━  952
110  ━                       6
111  ━                       9

101 came out most often.
```

**Result:** 101 in about 95% of the runs. The other seven answers share the rest.

**Why:** at the start all eight answers have the same weight, which physicists call an amplitude. *Mark* changes the sign of the right one. *Lift* turns every weight around the average, so the marked one grows and the others shrink. For a million answers it takes about 785 rounds of this. Trying them one by one takes about 500,000 tries on average.

**Try:** in `circuits/scripts/library.js`, change both `x(1)` in the line that starts with `const mark` to `x(2)`. Then `node circuits/scripts/library.js grover` writes the new `circuit.json`, and 011 comes out in about 95% of the runs.
