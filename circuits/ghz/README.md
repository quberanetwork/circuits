# Five that agree

The Bell pair, with five qubits. Physicists call this a GHZ state, after Greenberger, Horne and Zeilinger.

![Five qubits: an H gate, then a chain of four CX gates](circuit.svg)

```console
$ node circuits run ghz --seed 1
00000  ━━━━━━━━━━━━━━━━━━━━  503
11111  ━━━━━━━━━━━━━━━━━━━━  497
```

**Result:** all zeros in about half of the runs, and all ones in the other half.

**Why:** each CX gate passes the value of one qubit on to the next. When noise flips a qubit halfway along the chain, the answer is a mix of zeros and ones, such as 00111. That makes this circuit a common first test for a new quantum computer.

**Try:** in `circuit.json`, set `qubits` higher and add a CX gate for each new qubit. This simulator holds 26 qubits, and each extra qubit doubles the memory it needs.
