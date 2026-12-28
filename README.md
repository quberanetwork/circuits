<p>
<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/images/cover-dark.webp">
  <img alt="Gold instrument with three rings and an arrow, the sphere on which one qubit is drawn" src=".github/images/cover-light.webp" width="100%">
</picture>
</p>

# Circuits

Quantum circuits with their explanation, and a simulator to run them on your own computer. There is nothing to install: you need [Node.js](https://nodejs.org) 20 or newer, and git.

```sh
git clone https://github.com/quberanetwork/circuits
node circuits run bell
```

Two qubits, and they always give the same answer:

```console
$ node circuits run bell --seed 1
00  ━━━━━━━━━━━━━━━━━━━━  503
11  ━━━━━━━━━━━━━━━━━━━━  497
```

## The circuits

Each name opens a page with the drawing, the result and the reason behind it. The first ones are the easiest.

| | |
|:--|:--|
| [coin](circuits/coin) | One qubit as a fair coin |
| [interference](circuits/interference) | Two ways to the same answer that add up or cancel out |
| [bell](circuits/bell) | Two qubits that always give the same answer |
| [ghz](circuits/ghz) | Five qubits that all give the same answer |
| [chsh](circuits/chsh) | The test that ordinary coins fail and qubits pass |
| [teleportation](circuits/teleportation) | The state of one qubit moves to another |
| [bit-flip-code](circuits/bit-flip-code) | One error, found and repaired |
| [bernstein-vazirani](circuits/bernstein-vazirani) | Five hidden bits, found with one question |
| [grover](circuits/grover) | One right answer out of eight, found in two steps |
| [phase-estimation](circuits/phase-estimation) | The angle of a gate, read as a number |
| [maxcut](circuits/maxcut) | Six people at a round table, in two teams |
| [ising](circuits/ising) | Eight small magnets that turn each other around |
| [hydrogen](circuits/hydrogen) | The energy of a hydrogen molecule |

## Your own circuit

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

Qubit 0 is the rightmost character of an outcome. The simulator holds 26 qubits.

| Command | |
|:--|:--|
| `list` | every circuit in this repository |
| `show <circuit>` | draw a circuit |
| `run <circuit>` | simulate a circuit and count the outcomes |
| `check <circuit>` | test a circuit against the rules of the Task API |
| `export <circuit>` | write a circuit as OpenQASM 3 |

`run` takes `--shots` for how often the circuit runs, `--seed` for the same counts every time, and `--json` for the result as JSON.

## Other quantum software

OpenQASM is the common file format for quantum circuits. `export` writes version 3, and every command reads files in version 2 and 3. This takes the Bell pair to another program:

```sh
node circuits export bell > bell.qasm
```

## In your own program

```js
import { load, simulate } from "./circuits/src/index.js";

const { spec } = load("bell");
const { counts } = simulate({ ...spec, shots: 5000 });
console.log(counts);
```

## On Qubera

[Qubera](https://qubera.network) is a decentralized compute network. Its Task API takes every `circuit.json` in this repository as the `parameters` of a simulation. The [SDK](https://github.com/quberanetwork/sdk) orders one from Python or JavaScript, and has a test server to try that on your own computer.

## Tests

`node --test` in this folder compares the simulator with [Qiskit](https://github.com/Qiskit/qiskit), for these circuits and for 60 random ones. It also runs every command on this page and on the pages of the circuits, and everything those pages suggest to try.

## License

[MIT](LICENSE). The Qubera name and logo are not part of it.
