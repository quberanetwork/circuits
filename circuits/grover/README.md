# Search

One of eight answers is the right one, and the circuit recognises it. Trying them one by one takes 4.5 tries on average. After two rounds of this search the right answer comes out in about 95% of the runs.

![Three qubits: H gates, then Mark and Lift, twice](circuit.svg)

```text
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

**Why:** at the start all eight answers have the same weight, which physicists call an amplitude. *Mark* changes the sign of the right one. *Lift* turns every weight around the average, so the marked one grows and the others shrink.

**When to stop:** together the weights act like a compass needle, with the right answer at north. Every round turns the needle by the same angle, first towards north and then past it. Pi tells when to stop. The needle starts about a quarter turn away, which is π/2, and with N answers each round turns it by about 2/√N. That makes π/4 × √N rounds.

For eight answers it is π/4 × √8 ≈ 2.2, so this circuit does two rounds. This is how often 101 comes out in 1,000 runs:

```text
1 round   ━━━━━━━━━━━━━━━━━     790
2 rounds  ━━━━━━━━━━━━━━━━━━━━  952
3 rounds  ━━━━━━━               319
4 rounds  ━                       9
```

For a million answers it is π/4 × √1,000,000 ≈ 785 rounds, while trying them one by one takes about 500,000 tries on average. After 1,570 rounds the right answer is almost never found. [grover.test.js](../../test/grover.test.js) checks the counts and both round numbers, 785 and 1,570.

**Try:** in `circuits/scripts/library.js`, change both `x(1)` in the line that starts with `const mark` to `x(2)`. Then `node circuits/scripts/library.js grover` writes the new `circuit.json`, and 011 comes out in about 95% of the runs.
