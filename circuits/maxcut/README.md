# Two teams at a round table

Six people sit at a round table. Divide them into two teams, so that neighbours are always in different teams. Each person joins team 0 or team 1. That gives 64 ways to divide them, and two are right.

![Six qubits: H gates, then Compare and Mix, three times](circuit.svg)

```text
$ node circuits run maxcut --seed 1
010101  503  ━━━━━━━━━━━━━━
101010  497  ━━━━━━━━━━━━━━

Teams: 1, 3, 5 and 0, 2, 4.
Neighbours apart: 6 of 6.
```

**Why:** the circuit starts with all 64 divisions at once, and every division has an [arrow](../interference). *Compare* turns an arrow further for every pair of neighbours in different teams. *Mix* lets the arrows add up or cancel out. After three rounds only the two right divisions are left. An ordinary computer worked out the angles of *Compare* and *Mix* first. The whole method is called QAOA.

**Try:** in `circuit.json`, remove the last 24 gates, which are the third *Compare* and *Mix*. The two right divisions drop to about 24% of the runs, and they are still the most common.
