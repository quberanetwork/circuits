# Interference

The qubit starts at 0. After one H gate, 0 and 1 are [equally likely](../random-bit). Two H gates in a row undo each other, so you always get 0. This circuit puts a turn of 60 degrees in between, and 0 comes out about three times as often as 1.

![One qubit with an H gate, an Rz gate and an H gate](circuit.svg)

```text
$ node circuits run interference --seed 1
0  738  ━━━━━━━━━━━━━━
1  262  ━━━━━
```

**Why:** after the first H gate the qubit is part 0 and part 1. The second H gate splits each part into 0 and 1 again, so there are two paths to each outcome. Picture each path as an arrow of length 0.5. The Rz gate turns the two arrows 60 degrees apart. For 0 they add up to a length of 0.866. For 1, the second H gate reverses one arrow, so they partly cancel and leave 0.5. Square those lengths and you have the chances: 75% and 25%.

**Try:** in [`circuit.json`](circuit.json), change the angle, which is in radians. With 0 the outcome is always 0, and with π (3.14159265) it is always 1.
