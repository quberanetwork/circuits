# The CHSH test

Two people sit in separate rooms and cannot talk. Each gets a random question, 0 or 1, and answers 0 or 1. They are right when they give the same answer, except when both questions are 1: then the answers have to differ. The best plan without entangled qubits is right 75% of the time. With a Bell pair, the best plan is right about 85% of the time. Experiments of this kind, with photons, earned the [Nobel Prize in Physics in 2022](https://www.nobelprize.org/prizes/physics/2022/press-release/).

![Four qubits: a Bell pair, two random bits, and three turns](circuit.svg)

```text
$ node circuits run chsh --seed 1
0011  1129  ━━━━━━━━━━━━━━
1110  1090  ━━━━━━━━━━━━━━
0100  1082  ━━━━━━━━━━━━━
1011  1073  ━━━━━━━━━━━━━
1101  1070  ━━━━━━━━━━━━━
0111  1052  ━━━━━━━━━━━━━
0000  1023  ━━━━━━━━━━━━━
1000  1021  ━━━━━━━━━━━━━
and 8 other outcomes

The score is 2.83.
The classical limit is 2.
```

**How to read it:** the first two characters are the questions, and the last two are the answers. The eight outcomes in the list are the right ones, together 85% of the 10,000 measurements. For each pair of questions, take the share of right answers minus the share of wrong ones. Add the four differences to get the score. Always being right gives 4, and answering at random gives about 0. The plan that is right 75% of the time gives 2, which physicists call the classical limit.

**Why:** qubits 0 and 1 are the Bell pair, one for each person. Qubits 2 and 3 are random bits that choose the questions. Each person turns their own qubit before measuring it, and the question sets the angle. At the same angle this pair always agrees, and 180 degrees apart it never does. For three pairs of questions the angles are 45 degrees apart, which gives the same answer in 85% of the measurements. For the fourth they are 135 degrees apart, which gives different answers in 85%.

**Try:** in [`circuit.json`](circuit.json), remove the second gate, the CX that connects qubits 0 and 1. The score drops to about 0, the same as answering at random.
