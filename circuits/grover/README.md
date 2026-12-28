# Search

One of eight answers is the right one, and the circuit only knows how to recognise it. Guessing takes 4.5 tries on average. After two rounds of this search the right answer comes out in 95% of the runs.

<p>
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="circuit-dark.svg">
  <img alt="Three qubits: H gates, then Mark and Lift, twice" src="circuit-light.svg">
</picture>
</p>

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

**Result:** 101 in about 95% of the runs, and the seven wrong answers now and then.

**Why:** at the start all eight answers are equally likely. *Mark* changes the sign of the right answer, which nobody can see yet. *Lift* turns every answer around the average, so the marked one grows and the others shrink. For a million answers it takes about 785 rounds of this, where guessing takes 500,000 tries on average.

**Try:** the X gates around each *Mark* choose the answer. Put them on other qubits and another answer comes out.
