# Two teams at a round table

Six people sit at a round table. Divide them into two teams, so that neighbours are never in the same team. There are 64 ways to divide them, and two are right.

<p>
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="circuit-dark.svg">
  <img alt="Six qubits: H gates, then Compare and Mix, three times" src="circuit-light.svg">
</picture>
</p>

```console
$ node circuits run maxcut --seed 1
010101  ━━━━━━━━━━━━━━━━━━━━  503
101010  ━━━━━━━━━━━━━━━━━━━━  497

One team is 1, 3, 5 and the other is 0, 2, 4, so neighbours are never in the same team.
```

**What you see:** only the two right answers, each in about half of the runs.

**How it works:** the circuit starts with all 64 divisions at once. *Compare* turns each of them by an angle that depends on how many neighbours are in different teams. *Mix* lets the divisions run into each other, so that good ones add up and bad ones cancel out. The angles were calculated on an ordinary computer first. The method is called QAOA, and people study it for planning, delivery routes and networks.

**Try this:** remove the last *Compare* and *Mix*, which are the last 24 gates. The right answers still come out most, and wrong ones appear next to them.
