# Five that agree

All five qubits agree every time, like the two in a [Bell pair](../bell). Physicists call this a GHZ state, after Greenberger, Horne and Zeilinger.

![Five qubits: an H gate, then a chain of four CX gates](circuit.svg)

```text
$ node circuits run ghz --seed 1
00000  503  ━━━━━━━━━━━━━━
11111  497  ━━━━━━━━━━━━━━
```

**Why:** each CX gate links the next qubit to the chain. On real hardware noise can flip a qubit, and later gates can pass that flip on. Then you get a mix such as 00111. A longer chain gives noise more chances. In 2025 physicists made this state with [120 qubits](https://arxiv.org/abs/2510.09520).

**Try:** in [`circuit.json`](circuit.json), set `qubits` higher and add a CX gate for each new qubit. Each extra qubit doubles the memory it needs. At 26 qubits, the most this simulator takes, that is about 1 GB.
