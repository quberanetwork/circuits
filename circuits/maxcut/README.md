# Two teams at a round table

Six people sit at a round table. Divide them into two teams, so that neighbours are always in different teams. Each person joins team 0 or team 1. That gives 64 ways to divide them, and two are right.

![Six qubits: H gates, then Compare and Mix, three times](circuit.svg)

```console
$ node circuits run maxcut --seed 1
010101  ━━━━━━━━━━━━━━━━━━━━  503
101010  ━━━━━━━━━━━━━━━━━━━━  497

One team is 1, 3, 5 and the other is 0, 2, 4. Pairs of neighbours in different teams: 6 of 6.
```

**Result:** the two right answers, each in about half of the runs.

**Why:** the circuit starts with all 64 divisions at once. *Compare* turns each of them by an angle that depends on how many neighbours are in different teams. *Mix* lets the divisions run into each other, so that the right ones add up and the others cancel out. The angles were calculated on an ordinary computer first. The method is called QAOA, and people study it for planning, delivery routes and networks.

**Try:** in `circuit.json`, remove the last 24 gates, which are the third *Compare* and *Mix*. Most runs now give another division, and the two right ones are still the most common.
