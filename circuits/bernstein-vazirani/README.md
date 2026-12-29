# Hidden number in one question

The number 10110 is hidden in the middle of the circuit. To find it, you ask questions. A question is five bits of your choice. Count the places where your bits and the hidden number both have a 1. The answer says whether that count is odd or even. An ordinary program learns at most one bit from each answer, so it needs five questions. This circuit needs one.

![Six qubits with H gates on both sides of three CX gates](circuit.svg)

```text
$ node circuits run bernstein-vazirani --seed 1
110110  1000  ━━━━━━━━━━━━━━

The hidden number is 10110.
```

**How to read it:** the first character is qubit 5, a helper. The other five are the hidden number.

**Why:** after the first H gates the circuit holds all 32 possible questions, each with an [arrow](../interference). Each 1 in the hidden number is a CX gate. When a question has a 1 there too, the gate flips the helper. An X and an H gate prepare the helper, so that each flip reverses the arrow of that question. An even count leaves the arrow as it was, an odd count reverses it. The last H gates turn that pattern into the number.

**Try:** in [`circuit.json`](circuit.json), add `{ "g": "cx", "q": [0, 5] }` after the other CX gates. The hidden number is now 10111.
