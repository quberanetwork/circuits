# Hidden number in one question

The number 10110 is hidden in the middle of the circuit, and you find it by asking questions. A question is five bits of your choice. The answer says whether your bits and the hidden number both have a 1 in an odd number of places. An ordinary program learns one bit from each answer and needs five questions. This circuit needs one.

![Six qubits with H gates on both sides of three CX gates](circuit.svg)

```console
$ node circuits run bernstein-vazirani --seed 1
110110  ━━━━━━━━━━━━━━━━━━━━  1000

The hidden number is 10110.
```

**Result:** the same outcome in every run. The first character belongs to the helper, qubit 5, and the other five are the hidden number.

**Why:** the H gates put all 32 possible questions into the circuit at the same time. The three CX gates are the place where the number is hidden: there is one for every 1. They change the sign of some of the questions, and the last H gates turn that pattern of signs into the number itself.

**Try:** move, add or remove a CX gate. The outcome shows your own number.
