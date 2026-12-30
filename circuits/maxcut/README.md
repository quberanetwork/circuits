# Two teams at a round table

Six people sit at a round table. Divide them into two teams, so that neighbors are always on different teams. Each person, numbered 0 to 5, joins team 0 or team 1. That gives 64 ways to divide them, and two are right.

![Six qubits: H gates, then Compare and Mix, three times](circuit.svg)

```text
$ node circuits run maxcut --seed 1
010101  503  ━━━━━━━━━━━━━━
101010  497  ━━━━━━━━━━━━━━

Teams: 1, 3, 5 and 0, 2, 4.
Neighbors apart: 6 of 6.
```

**Why:** the circuit starts with an [arrow](../interference) for each of the 64 divisions. *Compare* turns an arrow a bit more for every pair of neighbors on different teams. *Mix* lets the arrows add up or cancel out. After three rounds only the two right divisions are left. The angles of *Compare* and *Mix* are calculated beforehand on a regular computer. The whole method is called QAOA.

**Try:** in [`circuit.json`](circuit.json), remove the last 24 gates, which are the third *Compare* and *Mix*. The two right divisions are still the most common, and together they come out in about 24% of the measurements.
