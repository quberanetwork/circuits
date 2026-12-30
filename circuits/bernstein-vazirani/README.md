# Hidden number in one question

The number 10110 is hidden in the middle of the circuit. To find it, you ask questions. Each question is five bits of your choice. Count the places where your bits and the hidden number both have a 1. The answer says whether that count is odd or even. Regular computers learn at most one bit from each answer, so they need five questions. This circuit needs one.

![Six qubits with H gates on both sides of three CX gates](circuit.svg)

```text
$ node circuits run bernstein-vazirani --seed 1
110110  1000  ━━━━━━━━━━━━━━

The hidden number is 10110.
```

**How to read it:** the first character is qubit 5, a helper. The other five are the hidden number.

**Why:** after the first H gates the circuit holds all 32 possible questions, each with an [arrow](../interference). Each 1 in the hidden number is a CX gate. When a question has a 1 in the same place, the gate flips the helper. The helper gets an X and an H gate first, so that each flip reverses the arrow of that question. Even counts leave the arrow as it was, and odd counts reverse it. The last H gates turn that pattern into the number.

**Try:** in [`circuit.json`](circuit.json), add `{ "g": "cx", "q": [0, 5] }` right after the last CX gate. The hidden number is now 10111.
