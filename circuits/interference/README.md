# Interference

The coin from the first circuit is thrown twice, with a small turn in between. Two throws of an ordinary coin stay random. Here 0 comes out three times as often as 1.

<p>
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="circuit-dark.svg">
  <img alt="One qubit with an H gate, an Rz gate and an H gate" src="circuit-light.svg">
</picture>
</p>

```console
$ node circuits run interference --seed 1
0  ━━━━━━━━━━━━━━━━━━━━  738
1  ━━━━━━━               262
```

**What you see:** 0 in about 75% of the runs.

**How it works:** the first H gate opens two ways to every answer, one through 0 and one through 1. The Rz gate turns one of the ways by an angle. At the second H gate the two ways to 0 mostly add up, and the two ways to 1 mostly cancel out. Every quantum algorithm works like this: it lets the wrong answers cancel out.

**Try this:** change the angle in `circuit.json`. With 0 the answer is always 0, and with π (3.14159265) it is always 1.
