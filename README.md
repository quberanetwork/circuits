# Circuits

Thirteen quantum circuits with explanations, from a coin flip to a hydrogen molecule, and a simulator to run them on your own computer. You need [Node.js](https://nodejs.org) 20 or newer and git.

```text
git clone https://github.com/quberanetwork/circuits
node circuits run bell --seed 1
```

Each row shows an outcome and its count in 1,000 runs. The two qubits agree every time:

```text
$ node circuits run bell --seed 1
00  503  ━━━━━━━━━━━━━━
11  497  ━━━━━━━━━━━━━━
```

With `--seed 1` you get the same counts as on the page.

<h2></h2>

### The circuits

The first ones are the easiest. Every page ends with a change to try.

| Circuit | What it shows |
|:--|:--|
| [coin](circuits/coin) | One qubit as a fair coin |
| [interference](circuits/interference) | Two ways to one answer that add up or cancel out |
| [bell](circuits/bell) | Two qubits that always agree |
| [ghz](circuits/ghz) | Five qubits that all agree |
| [chsh](circuits/chsh) | A game you win more often with a Bell pair |
| [teleportation](circuits/teleportation) | One qubit's state moves to another |
| [bit-flip-code](circuits/bit-flip-code) | One error, found and repaired |
| [bernstein-vazirani](circuits/bernstein-vazirani) | Five hidden bits, found with one question |
| [grover](circuits/grover) | One of eight answers, found in two rounds 95% of the time |
| [phase-estimation](circuits/phase-estimation) | A gate's angle, read as a number |
| [maxcut](circuits/maxcut) | Six people at a round table, in two teams |
| [ising](circuits/ising) | Eight small magnets in a sideways field |
| [hydrogen](circuits/hydrogen) | Energy of a hydrogen molecule |

<h2></h2>

### Your own circuit

Your circuit is a list of gates in a JSON file. Save this as `mine.json`, next to the folder `circuits`:

```text
{
  "qubits": 3,
  "circuit": [
    { "g": "h", "q": [0] },
    { "g": "cx", "q": [0, 1] },
    { "g": "ry", "q": [2],
      "a": [1.0472] }
  ]
}
```

`g` is the gate, `q` the qubits it works on and `a` the angle in radians. The gates are h, x, y, z, s, sdg, t, tdg, sx, rx, ry, rz, cx, cz and swap.

```text
$ node circuits show mine.json
q0 ──────H──────●──
                │
q1 ─────────────⊕──
q2 ──Ry(1.047)─────

$ node circuits run mine.json --seed 1
000  401  ━━━━━━━━━━━━━━
011  337  ━━━━━━━━━━━━
100  131  ━━━━━
111  131  ━━━━━
```

In the drawing, the dot and the plus are the cx gate. In an outcome, qubit 0 is the rightmost character. The simulator runs circuits of up to 26 qubits.

OpenQASM is a common file format for quantum circuits. The simulator reads versions 2 and 3: put the measurements at the end, and leave out loops and conditions. [Qiskit](https://github.com/Qiskit/qiskit) and other programs use this format too. This command writes the Bell circuit in OpenQASM 3:

```text
node circuits export bell > bell.qasm
```

`node circuits` lists the commands and options.

<h2></h2>

### License

© 2026 Qubera. Licensed under the [GNU Affero General Public License](LICENSE), version 3 or later.
