# Five that agree

The Bell pair, with five qubits. Physicists call this a GHZ state, after Greenberger, Horne and Zeilinger.

<p>
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="circuit-dark.svg">
  <img alt="Five qubits: an H gate, then a chain of four CX gates" src="circuit-light.svg">
</picture>
</p>

```console
$ node circuits run ghz --seed 1
00000  ━━━━━━━━━━━━━━━━━━━━  503
11111  ━━━━━━━━━━━━━━━━━━━━  497
```

**What you see:** all zeros or all ones, and nothing in between.

**How it works:** each CX gate passes the value of one qubit on to the next. A single error in the chain gives mixed answers such as 00111, and that makes this circuit a common first test for a new quantum computer.

**Try this:** make the chain longer. This simulator holds 26 qubits, and each extra qubit doubles the memory it needs.
