// SPDX-FileCopyrightText: 2026 Qubera
// SPDX-License-Identifier: AGPL-3.0-or-later

// Draws a circuit as text: one line for each qubit, time from left to right.

const NAMES = { sdg: "S†", tdg: "T†", sx: "√X" };

/** An angle as people write it: π/2, 3π/4, or a number with three decimals. */
export function angleText(angle) {
  if (Math.abs(angle) < 1e-9) return "0";
  for (const under of [1, 2, 3, 4, 5, 6, 8, 12, 16, 32, 64]) {
    const over = (angle / Math.PI) * under;
    const whole = Math.round(over);
    if (whole === 0 || Math.abs(whole) > 64 || Math.abs(over - whole) > 1e-9) continue;
    const top = Math.abs(whole) === 1 ? "π" : `${Math.abs(whole)}π`;
    return `${whole < 0 ? "-" : ""}${top}${under === 1 ? "" : `/${under}`}`;
  }
  return String(Number(angle.toFixed(3)));
}

/** What stands on the line of a qubit for one gate. */
export function symbols({ g, q, a }) {
  if (g === "cx") return new Map([[q[0], "●"], [q[1], "⊕"]]);
  if (g === "cz") return new Map([[q[0], "●"], [q[1], "●"]]);
  if (g === "swap") return new Map([[q[0], "×"], [q[1], "×"]]);
  const name = NAMES[g] ?? g[0].toUpperCase() + g.slice(1);
  return new Map([[q[0], a?.length ? `${name}(${angleText(a[0])})` : name]]);
}

/** Places every gate in the first column where it fits, so gates that can happen together stand together. */
export function columns(spec) {
  const free = new Array(spec.qubits).fill(0);
  const result = [];
  for (const op of spec.circuit) {
    const low = Math.min(...op.q);
    const high = Math.max(...op.q);
    let column = 0;
    for (let q = low; q <= high; q++) column = Math.max(column, free[q]);
    for (let q = low; q <= high; q++) free[q] = column + 1;
    (result[column] ??= []).push({ op, low, high, symbols: symbols(op) });
  }
  return result;
}

const pad = (text, width, fill) => {
  const left = Math.floor((width - text.length) / 2);
  return fill.repeat(left) + text + fill.repeat(width - text.length - left);
};

/** The drawing, in blocks that fit in `width` characters. `most` limits the number of columns. */
export function draw(spec, { width = 76, most = 200 } = {}) {
  const all = columns(spec);
  const shown = all.slice(0, most);
  const names = Array.from({ length: spec.qubits }, (_, q) => `q${q}`);
  const margin = Math.max(...names.map((n) => n.length));
  const blocks = [];
  let rows;
  const start = () => {
    rows = Array.from({ length: 2 * spec.qubits - 1 }, (_, r) =>
      r % 2 ? " ".repeat(margin + 2) : `${names[r / 2].padEnd(margin)} ─`,
    );
    blocks.push(rows);
  };
  start();
  for (const column of shown) {
    const cell = Math.max(...column.flatMap((g) => [...g.symbols.values()].map((s) => s.length))) + 2;
    if (rows[0].length + cell > width && rows[0].length > margin + 2) start();
    for (let q = 0; q < spec.qubits; q++) {
      const gate = column.find((g) => g.low <= q && q <= g.high);
      const symbol = gate?.symbols.get(q);
      rows[2 * q] += pad(symbol ? symbol : gate ? "┼" : "", cell, "─");
      if (q < spec.qubits - 1) rows[2 * q + 1] += pad(gate && q < gate.high ? "│" : "", cell, " ");
    }
  }
  const text = blocks
    .map((b) => b.map((row, r) => (r % 2 ? row : `${row}─`).trimEnd()).filter((row, r) => r % 2 === 0 || row.trim()).join("\n"))
    .join("\n\n");
  const left = all.length - shown.length;
  return left > 0 ? `${text}\n\nand ${left} more columns` : text;
}

/** The counts as bars, the highest first when there are more than `most` outcomes. */
export function bars(counts, { most = 16, width = 20 } = {}) {
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  let rows = Object.entries(counts).sort(([a], [b]) => (a < b ? -1 : 1));
  const all = rows.length;
  if (all > most) rows = rows.sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).slice(0, most);
  const highest = Math.max(...rows.map(([, n]) => n));
  const digits = String(highest).length;
  const lines = rows.map(([key, n]) => {
    const length = Math.max(1, Math.round((n / highest) * width));
    return { key, bar: "━".repeat(length).padEnd(width), count: String(n).padStart(digits), share: n / total };
  });
  return { lines, hidden: all - rows.length };
}
