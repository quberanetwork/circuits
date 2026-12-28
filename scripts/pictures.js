// Draws circuit-dark.svg and circuit-light.svg for every circuit in this repository.
// node scripts/pictures.js

import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { angleText, symbols } from "../src/draw.js";
import { label, probabilities } from "../src/simulator.js";
import { LIBRARY } from "./library.js";

const THEMES = {
  dark: { wire: "#8A6D3B", edge: "#E7C87D", fill: "#2B2218", text: "#FFF4D6", quiet: "#C9A968", bar: "#E0B955", ground: "#2B2218" },
  light: { wire: "#B08D4C", edge: "#97773C", fill: "#FBF1D9", text: "#40311B", quiet: "#7D5F2C", bar: "#C19C53", ground: "#FBF1D9" },
};
const FONT = `font-family="Geist, -apple-system, 'Segoe UI', Helvetica, Arial, sans-serif"`;
const ROW = 58;
const BOX = 40;

const block = (text, from, to, small) => ({ block: text, from, to, small });
const gates = (name, from, to) => LIBRARY[name].circuit.slice(from, to);
/** Long circuits are drawn as the steps they consist of. */
const STEPS = {
  grover: [...gates("grover", 0, 3), ...[1, 2].flatMap(() => [block("Mark", 0, 2, "101"), block("Lift", 0, 2)])],
  "phase-estimation": [
    ...gates("phase-estimation", 0, 5),
    ...[1, 2, 4, 8].map((n, q) => ({ control: q, block: "Turn", from: 4, to: 4, small: `${n} ×` })),
    block("Read", 0, 3),
  ],
  maxcut: [...gates("maxcut", 0, 6), ...[1, 2, 3].flatMap(() => [block("Compare", 0, 5), block("Mix", 0, 5)])],
  ising: [block("Field", 0, 7, "½ step"), block("Neighbours", 0, 7), block("Field", 0, 7), block("Neighbours", 0, 7), { dots: true }, block("Neighbours", 0, 7), block("Field", 0, 7, "½ step")],
  chsh: [
    ...gates("chsh", 0, 4),
    { control: 2, block: "Ry", from: 0, to: 0, small: "-π/2" },
    ...gates("chsh", 8, 9),
    { control: 3, block: "Ry", from: 1, to: 1, small: "π/2" },
  ],
  "bit-flip-code": [...gates("bit-flip-code", 0, 3), { ...gates("bit-flip-code", 3, 4)[0], error: true }, ...gates("bit-flip-code", 4, 6), { repair: true }],
  hydrogen: [...gates("hydrogen", 0, 4), { control: 2, block: "H", from: 0, to: 0 }, { control: 2, block: "H", from: 1, to: 1 }],
};

/** A rectangle with cut corners, the shape of the Qubera mark. */
const plate = (x, y, w, h, cut = 9) =>
  `M${x + cut} ${y}H${x + w - cut}L${x + w} ${y + cut}V${y + h - cut}L${x + w - cut} ${y + h}H${x + cut}L${x} ${y + h - cut}V${y + cut}Z`;

function parts(item) {
  if (item.dots) return { low: 0, high: 7, width: 40 };
  if (item.repair) return { low: 0, high: 2, width: BOX };
  if (item.block) {
    const low = Math.min(item.from, item.control ?? item.from);
    const high = Math.max(item.to, item.control ?? item.to);
    const width = Math.max(BOX, 22 + Math.max(item.block.length * 8.4, (item.small?.length ?? 0) * 7.2));
    return { low, high, width };
  }
  const wide = item.a?.length ? Math.max(BOX, 20 + angleText(item.a[0]).length * 7.6) : BOX;
  return { low: Math.min(...item.q), high: Math.max(...item.q), width: wide };
}

function picture(name, theme) {
  const spec = LIBRARY[name];
  const c = THEMES[theme];
  const items = STEPS[name] ?? spec.circuit;
  const free = new Array(spec.qubits).fill(0);
  const placed = [];
  const widths = [];
  for (const item of items) {
    const p = parts(item);
    let column = 0;
    for (let q = p.low; q <= p.high; q++) column = Math.max(column, free[q]);
    for (let q = p.low; q <= p.high; q++) free[q] = column + 1;
    widths[column] = Math.max(widths[column] ?? 0, p.width);
    placed.push({ item, column, ...p });
  }
  const left = 44;
  const gap = 22;
  const middle = [];
  let x = left + gap;
  for (const w of widths) middle.push(x + w / 2), (x += w + gap);
  const end = x;
  const y = (q) => 34 + q * ROW;
  const out = [];
  const height = 34 + (spec.qubits - 1) * ROW + 34;
  for (let q = 0; q < spec.qubits; q++) {
    out.push(`<text x="${left - 12}" y="${y(q) + 5}" text-anchor="end" font-size="14" fill="${c.quiet}">q${q}</text>`);
    out.push(`<path d="M${left} ${y(q)}H${end}" stroke="${c.wire}" stroke-width="1.5"/>`);
  }
  const text = (x, y, value, size, fill = c.text, weight = 500) =>
    out.push(`<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" font-weight="${weight}" fill="${fill}">${value}</text>`);
  const box = (cx, top, bottom, w, main, small) => {
    out.push(`<path d="${plate(cx - w / 2, top, w, bottom - top)}" fill="${c.fill}" stroke="${c.edge}" stroke-width="1.5"/>`);
    const cy = (top + bottom) / 2;
    text(cx, small ? cy - 1 : cy + 5.5, main, small ? 14 : 16);
    if (small) text(cx, cy + 13, small, 11.5, c.quiet, 400);
  };
  const dot = (cx, cy) => out.push(`<circle cx="${cx}" cy="${cy}" r="5.5" fill="${c.edge}"/>`);
  const target = (cx, cy) =>
    out.push(`<circle cx="${cx}" cy="${cy}" r="12" fill="${c.fill}" stroke="${c.edge}" stroke-width="1.5"/><path d="M${cx - 12} ${cy}H${cx + 12}M${cx} ${cy - 12}V${cy + 12}" stroke="${c.edge}" stroke-width="1.5"/>`);
  for (const { item, column, low, high, width } of placed) {
    const cx = middle[column];
    if (item.dots) {
      for (let q = 0; q < spec.qubits; q++) out.push(`<path d="M${cx - 20} ${y(q)}H${cx + 20}" stroke="${c.ground}" stroke-width="0"/>`);
      text(cx, y(3.5) + 6, "· · ·", 20, c.edge);
      continue;
    }
    if (low !== high && !(item.block && item.control === undefined))
      out.push(`<path d="M${cx} ${y(low)}V${y(high)}" stroke="${c.edge}" stroke-width="1.5"/>`);
    if (item.repair) dot(cx, y(1)), dot(cx, y(2)), target(cx, y(0));
    else if (item.block) {
      if (item.control !== undefined) dot(cx, y(item.control));
      box(cx, y(item.from) - BOX / 2, y(item.to) + BOX / 2, width, item.block, item.small);
    } else if (item.q.length === 2) {
      const [a, b] = item.q;
      if (item.g === "swap") {
        for (const q of [a, b]) out.push(`<path d="M${cx - 7} ${y(q) - 7}l14 14m0 -14l-14 14" stroke="${c.edge}" stroke-width="1.8"/>`);
      } else {
        dot(cx, y(a));
        if (item.g === "cx") target(cx, y(b));
        else dot(cx, y(b));
      }
    } else {
      const name = [...symbols({ ...item, a: undefined }).values()][0];
      box(cx, y(item.q[0]) - BOX / 2, y(item.q[0]) + BOX / 2, width, name, item.a?.length ? angleText(item.a[0]) : undefined);
      if (item.error) text(cx, y(item.q[0]) + BOX / 2 + 14, "error", 11.5, c.quiet, 400);
    }
  }
  // The outcomes, as bars, when there are few of them.
  const chance = [...probabilities(spec)].map((p, i) => [label(i, spec.qubits), p]).filter(([, p]) => p > 1e-6);
  let width = end + 14;
  if (chance.length <= 8) {
    const start = end + 40;
    const longest = 130;
    const line = Math.min(34, (height - 24) / chance.length);
    const top = height / 2 - (line * chance.length) / 2 + line / 2;
    const keys = spec.qubits * 9.2 + 12;
    chance.forEach(([key, p], i) => {
      const cy = top + i * line;
      out.push(`<text x="${start}" y="${cy + 5}" font-size="14.5" font-family="'Geist Mono', ui-monospace, Menlo, Consolas, monospace" fill="${c.text}">${key}</text>`);
      const w = Math.max(3, longest * p);
      out.push(`<path d="${plate(start + keys, cy - 8, Math.max(w, 9), 16, w > 12 ? 4 : 2)}" fill="${c.bar}"/>`);
      out.push(`<text x="${start + keys + Math.max(w, 9) + 9}" y="${cy + 4.5}" font-size="13" fill="${c.quiet}">${p > 0.9995 ? "100%" : `${(100 * p).toFixed(p < 0.1 ? 1 : 0)}%`}</text>`);
    });
    width = start + keys + longest + 52;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.ceil(width)}" height="${height}" viewBox="0 0 ${Math.ceil(width)} ${height}" fill="none" ${FONT}>\n${out.join("\n")}\n</svg>\n`;
}

for (const name of Object.keys(LIBRARY))
  for (const theme of Object.keys(THEMES))
    writeFileSync(join(import.meta.dirname, "..", "circuits", name, `circuit-${theme}.svg`), picture(name, theme));
