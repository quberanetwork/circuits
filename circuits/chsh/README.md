# The CHSH test

Two players get a question each, at the same moment, and cannot talk. With the best plan they can agree on in advance, their average score is 2 at most. With a Bell pair it is 2.83. Experiments like this one, with real particles, earned the Nobel Prize in Physics in 2022.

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

The score is 2.83. Without entanglement it stays at 2 or below.
```

**Result:** sixteen outcomes that look random. The first two characters are the questions, and the last two are the answers. For each pair of questions, take the share of runs in which the answers agree and subtract the share in which they differ. The score adds these numbers for the questions 00, 01 and 10, and subtracts the one for 11.

**Why:** qubits 0 and 1 are the Bell pair, one for each player. Qubits 2 and 3 are coins that choose the questions. Every question turns the qubit of its player by another angle before the measurement. For three pairs of questions the players then agree in 85% of the runs, and for the fourth pair they differ in 85%. No plan made in advance reaches that.

**Try:** remove the second gate from `circuit.json`, the CX that connects the players. The score drops to about 0.
