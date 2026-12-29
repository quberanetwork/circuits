# Hidden number in one question

The number 10110 is hidden in the middle of the circuit, and you find it by asking questions. A question is five bits of your choice. Count the places where your bits and the hidden number both have a 1. The answer says whether that count is odd or even. An ordinary program learns at most one bit from each answer, so it needs five questions. This circuit needs one.

![Six qubits with H gates on both sides of three CX gates](circuit.svg)

```text
$ node circuits run bernstein-vazirani --seed 1
110110  1000  ━━━━━━━━━━━━━━

The hidden number is 10110.
```

**How to read it:** the first character is qubit 5, a helper. The other five are the hidden number.

**Why:** the H gates put all 32 possible questions into the circuit at the same time, each with an arrow as in [interference](../interference). The three CX gates hide the number: there is one for every 1, between its qubit and the helper. The helper has opposite arrows for 0 and 1, so flipping it reverses the arrow of the question. An odd count leaves the arrow reversed, and the last H gates turn that pattern into the number itself.

**Try:** in `circuit.json`, add `{ "g": "cx", "q": [0, 5] }` after the other CX gates. The hidden number is now 10111.
