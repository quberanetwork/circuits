# Search

One of eight answers is right. Trying them one by one takes 4.5 tries on average. After two rounds the right answer comes out in about 95% of the measurements.

![Three qubits: H gates, then Mark and Lift, twice](circuit.svg)

```text
$ node circuits run grover --seed 1
000    7  ━
001    6  ━
010    8  ━
011    6  ━
100    6  ━
101  952  ━━━━━━━━━━━━━━
110    6  ━
111    9  ━

101 came out most often.
```

**Why:** at the start all eight answers have the same weight, which physicists call an amplitude. The square of a weight is the chance of that answer. *Mark* changes the sign of the right one. *Lift* mirrors every weight around the average (twice the average, minus the weight), so at first the marked one grows and the others shrink.

**When to stop:** picture the weights together as one compass needle: north is the right answer, east is all the wrong ones. When it points north, the right answer comes out every time. Every round turns the needle by the same angle, first toward north and then past it. When there are many answers, the needle starts almost at east, about a quarter turn from north, or π/2 radians. With N answers, each round turns it by about 2/√N radians. That makes about π/4 × √N rounds.

For eight answers that is π/4 × √8 ≈ 2.2, so this circuit does two rounds. This is how often the right answer, 101, comes out in 1,000 measurements:

```text
1 round   790  ━━━━━━━━━━━━
2 rounds  952  ━━━━━━━━━━━━━━
3 rounds  319  ━━━━━
4 rounds    9  ━
```

For a million answers it is π/4 × √1,000,000 ≈ 785 rounds, while trying them one by one takes about 500,000 tries on average. After 1,570 rounds the right answer is almost never found. The formula is in [search.js](../../src/search.js), and [grover.test.js](../../test/grover.test.js) checks it by going through all one million answers.

**Try:** in [`circuits/scripts/library.js`](../../scripts/library.js), change both `x(1)` calls on the `const mark` line to `x(2)`. Then `node circuits/scripts/library.js grover` writes the new `circuit.json`. Run the circuit again, and 011 comes out in about 95% of the measurements.
