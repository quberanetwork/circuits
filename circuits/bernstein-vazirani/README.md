# A hidden number in one question

The number 10110 is hidden in the middle of the circuit. An ordinary program asks for one bit at a time and needs five questions. This circuit needs one.

<p>
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="circuit-dark.svg">
  <img alt="Six qubits with H gates on both sides of three CX gates" src="circuit-light.svg">
</picture>
</p>

```console
$ node circuits run bernstein-vazirani --seed 1
110110  ━━━━━━━━━━━━━━━━━━━━  1000

The hidden number is 10110.
```

**What you see:** the same outcome in every run. The first character belongs to the helper, qubit 5, and the other five are the hidden number.

**How it works:** the H gates put all 32 possible questions into the circuit at the same time. The three CX gates are the place where the number is hidden: there is one for every 1. They change the sign of some of the questions, and the last H gates turn that pattern of signs into the number itself.

**Try this:** move, add or remove a CX gate. The outcome shows your own number.
