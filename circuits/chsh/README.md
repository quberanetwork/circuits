# The CHSH test

Two players in separate rooms each get a question at the same moment. Questions and answers are 0 or 1. When both questions are 1 the answers have to differ, and for every other pair of questions they have to agree. With ordinary coins the best plan scores 2 on average, which physicists call the classical limit. With a Bell pair the players score 2.83. Experiments like this one, with real particles, earned the Nobel Prize in Physics in 2022.

![Four qubits: a Bell pair, two coins, and three turns](circuit.svg)

```console
$ node circuits run chsh --seed 1
0011  ━━━━━━━━━━━━━━━━━━━━  1129
1110  ━━━━━━━━━━━━━━━━━━━   1090
0100  ━━━━━━━━━━━━━━━━━━━   1082
1011  ━━━━━━━━━━━━━━━━━━━   1073
1101  ━━━━━━━━━━━━━━━━━━━   1070
0111  ━━━━━━━━━━━━━━━━━━━   1052
0000  ━━━━━━━━━━━━━━━━━━    1023
1000  ━━━━━━━━━━━━━━━━━━    1021
and 8 other outcomes

The score is 2.83. The classical limit is 2.
```

**Result:** eight outcomes that come out often and eight that are rare. The first two characters are the questions, and the last two are the answers. Put the runs with the same questions together. Each group gets a number: the share in which the answers agree, minus the share in which they differ. The score adds the numbers for the questions 00, 01 and 10, and subtracts the one for 11.

**Why:** qubits 0 and 1 are the Bell pair, one for each player. Qubits 2 and 3 are coins that choose the questions. Each question sets the angle at which its player measures. For three pairs of questions the players then agree in 85% of the runs, and for the fourth pair they differ in 85%. The best plan with ordinary coins reaches 75% on average.

**Try:** in `circuit.json`, remove the second gate, the CX that connects the players. The score drops to about 0.
