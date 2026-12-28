# Circuits

Thirteen quantum circuits with explanations, from a coin flip to a hydrogen molecule, and a simulator to run them on your own computer. All you need is [Node.js](https://nodejs.org) 20 or newer and git.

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

<h2></h2>

### The circuits

Each name opens a page with the drawing, the result and the reason behind it. The first ones are the easiest. Every page ends with a change to try: edit the file it names and run the same command again.

| Circuit | What it shows |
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

| Command | What it does |
|:--|:--|
| `list` | Lists every circuit in this repository |
| `show <circuit>` | Draws a circuit |
| `run <circuit>` | Simulates a circuit and counts the outcomes |
| `check <circuit>` | Tells whether a circuit fits the format of Qubera, and what is wrong if it does not |
| `export <circuit>` | Writes a circuit as OpenQASM 3 |

`run` takes `--shots` for how often the circuit runs, `--seed` for the same counts every time, and `--json` for the result as JSON.

<h2></h2>

### Other quantum software

OpenQASM is the common file format for quantum circuits. `export` writes version 3, and this takes the Bell pair to another program:

```sh
node circuits export bell > bell.qasm
```

`show`, `run`, `check` and `export` also read `.qasm` files in version 2 and 3, the way [Qiskit](https://github.com/Qiskit/qiskit) writes them. The measurements have to be at the end, and there can be no loops or conditions.

<h2></h2>

### In your own program

```js
import { load, simulate } from "./circuits/src/index.js";

const { spec } = load("bell");
const { counts } = simulate({ ...spec, shots: 5000 });
console.log(counts);
```

<h2></h2>

### On Qubera

[Qubera](https://qubera.network) is a decentralized compute network. The `circuit.json` files here use the format of its quantum simulator, and `check` tells you whether a circuit of your own fits.

<h2></h2>

### Tests

`node --test` in this folder compares the simulator with results from Qiskit: for these circuits, for 60 random ones and for 18 programs that Qiskit wrote. It also runs every command on this page and on the pages of the circuits, and tries what those pages suggest.

<h2></h2>

### License

[MIT](LICENSE). The Qubera name and logo are not part of it.
