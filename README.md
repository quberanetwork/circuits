# Circuits

Thirteen quantum circuits with explanations, from a coin flip to a hydrogen molecule, and a simulator to run them on your own computer. You need [Node.js](https://nodejs.org) 20 or newer and git.

```sh
git clone https://github.com/quberanetwork/circuits
node circuits run bell --seed 1
```

The two qubits agree in all 1,000 runs:

```console
$ node circuits run bell --seed 1
00  ━━━━━━━━━━━━━━━━━━━━  503
11  ━━━━━━━━━━━━━━━━━━━━  497
```

`--seed 1` gives you the same counts as on the page.

<h2></h2>

### The circuits

The first ones are the easiest. Every page ends with a change to try: edit the file it names and run the same command again.

| Circuit | What it shows |
|:--|:--|
| [coin](circuits/coin) | One qubit as a fair coin |
| [interference](circuits/interference) | Two ways to one answer that add up or cancel out |
| [bell](circuits/bell) | Two qubits that always agree |
| [ghz](circuits/ghz) | Five qubits that all agree |
| [chsh](circuits/chsh) | Test that shows entanglement |
| [teleportation](circuits/teleportation) | State of one qubit moves to another |
| [bit-flip-code](circuits/bit-flip-code) | One error, found and repaired |
| [bernstein-vazirani](circuits/bernstein-vazirani) | Five hidden bits, found with one question |
| [grover](circuits/grover) | One right answer out of eight, found in two rounds |
| [phase-estimation](circuits/phase-estimation) | Angle of a gate, read as a number |
| [maxcut](circuits/maxcut) | Six people at a round table, in two teams |
| [ising](circuits/ising) | Eight small magnets in a sideways field |
| [hydrogen](circuits/hydrogen) | Energy of a hydrogen molecule |

<h2></h2>

### Your own circuit

Your circuit is a list of gates in a JSON file. Save this as `mine.json`:

```json
{
  "qubits": 3,
  "circuit": [
    { "g": "h", "q": [0] },
    { "g": "cx", "q": [0, 1] },
    { "g": "ry", "q": [2], "a": [1.0472] }
  ]
}
```

`g` is the gate, `q` the qubits it works on and `a` the angle in radians. The gates are h, x, y, z, s, sdg, t, tdg, sx, rx, ry, rz, cx, cz and swap.

```console
$ node circuits show mine.json
q0 ──────H──────●──
                │
q1 ─────────────⊕──
q2 ──Ry(1.047)─────

$ node circuits run mine.json --seed 1
000  ━━━━━━━━━━━━━━━━━━━━  401
011  ━━━━━━━━━━━━━━━━━     337
100  ━━━━━━━               131
111  ━━━━━━━               131
```

In an outcome, qubit 0 is the rightmost character. The simulator runs circuits of up to 26 qubits.

OpenQASM files work too, in version 2 and 3, with the measurements at the end. [Qiskit](https://github.com/Qiskit/qiskit) and other quantum programs read and write this format. This command writes the Bell pair in version 3:

```sh
node circuits export bell > bell.qasm
```

`node circuits` lists every command and option.

<h2></h2>

### On Qubera

[Qubera](https://qubera.network) is a decentralized compute network. The `circuit.json` files here use the format of its quantum simulator, and `node circuits check mine.json` checks your own circuit against it.

<h2></h2>

### License

© 2026 Qubera. This code is published under the [GNU GPL, version 3 or later](LICENSE). If you share software that contains it, share its source too, under the same license.
