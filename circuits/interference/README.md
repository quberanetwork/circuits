# Interference

The H gate from the coin circuit comes twice, with a small turn in between, and the qubit is measured only at the end. An ordinary coin stays random when you throw it twice. Here 0 comes out three times as often as 1.

![One qubit with an H gate, an Rz gate and an H gate](circuit.svg)

```console
$ node circuits run interference --seed 1
0  ━━━━━━━━━━━━━━━━━━━━  738
1  ━━━━━━━               262
```

**Result:** 0 in about 75% of the runs.

**Why:** the first H gate opens two ways to every answer, one through 0 and one through 1. The Rz gate turns one of the ways by an angle. At the second H gate the two ways to 0 mostly add up, and the two ways to 1 mostly cancel out. Many quantum algorithms are built on this effect: the ways to a wrong answer cancel out.

**Try:** change the angle in `circuit.json`. With 0 the answer is always 0, and with π (3.14159265) it is always 1.
