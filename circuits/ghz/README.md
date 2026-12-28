# Five that agree

The Bell pair, with five qubits. Physicists call this a GHZ state, after Greenberger, Horne and Zeilinger.

![Five qubits: an H gate, then a chain of four CX gates](circuit.svg)

```console
$ node circuits run ghz --seed 1
00000  ━━━━━━━━━━━━━━━━━━━━  503
11111  ━━━━━━━━━━━━━━━━━━━━  497
```

**Result:** all zeros or all ones, and nothing in between.

**Why:** each CX gate passes the value of one qubit on to the next. When one qubit in the chain turns around by mistake, the answer is mixed, such as 00111. That makes this circuit a common first test for a new quantum computer.

**Try:** make the chain longer. This simulator holds 26 qubits, and each extra qubit doubles the memory it needs.
