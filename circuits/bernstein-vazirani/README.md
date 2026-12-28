# Hidden number in one question

The number 10110 is hidden in the middle of the circuit, and you find it by asking questions. A question is five bits of your choice. Count the places where your bits and the hidden number both have a 1. The answer says whether that count is odd or even. An ordinary program learns at most one bit from each answer, so it needs five questions. This circuit needs one.

![Six qubits with H gates on both sides of three CX gates](circuit.svg)

```console
$ node circuits run bernstein-vazirani --seed 1
110110  ━━━━━━━━━━━━━━━━━━━━  1000

The hidden number is 10110.
```

**Result:** the same outcome in every run. The first character belongs to the helper, qubit 5, and the other five are the hidden number.

**Why:** the H gates put all 32 possible questions into the circuit at the same time. The three CX gates hide the number: there is one for every 1, between its qubit and the helper. They change the sign of some of the questions, and the last H gates turn that pattern of signs into the number itself.

**Try:** in `circuit.json`, move, add or remove a CX gate. The outcome shows your own number.
