# The CHSH test

Two players sit in separate rooms and cannot talk. Each gets a random question, 0 or 1, and answers 0 or 1. They win when they give the same answer, except when both questions are 1: then the answers have to differ. The best plan without entangled qubits wins 75% of the time. With a Bell pair they win 85%. Experiments of this kind, with photons, earned the [Nobel Prize in Physics in 2022](https://www.nobelprize.org/prizes/physics/2022/press-release/).

![Four qubits: a Bell pair, two coins, and three turns](circuit.svg)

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

**How to read it:** the first two characters are the questions, and the last two are the answers. The eight outcomes in the list are the wins, together 85% of the 10,000 runs. For the score, subtract the share of losses from the share of wins for each pair of questions, and add up the four results. Always winning gives 4 and guessing gives about 0. The plan that wins 75% gives 2, which physicists call the classical limit.

**Why:** qubits 0 and 1 are the Bell pair, one for each player. Qubits 2 and 3 are coins that choose the questions. Each question sets the angle at which its player measures. At the same angle this pair always agrees, and the further the angles are apart, the more often it differs. For three pairs of questions they are 45 degrees apart, which gives the same answer in 85% of the runs. For the fourth they are 135 degrees apart, which gives different answers in 85%.

**Try:** in `circuit.json`, remove the second gate, the CX that connects the players. The score drops to about 0, the same as guessing.
