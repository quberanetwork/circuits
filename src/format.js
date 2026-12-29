// SPDX-FileCopyrightText: 2026 Qubera
// SPDX-License-Identifier: AGPL-3.0-or-later

/** A circuit as JSON with one gate on each line. */
export function format({ circuit, ...rest }) {
  const fields = Object.entries(rest).map(([key, value]) => `  ${JSON.stringify(key)}: ${JSON.stringify(value)},`);
  const gate = ({ g, q, a }) =>
    `    { "g": ${JSON.stringify(g)}, "q": [${q.join(", ")}]${a?.length ? `, "a": [${a.join(", ")}]` : ""} }`;
  return `{\n${fields.join("\n")}\n  "circuit": [\n${circuit.map(gate).join(",\n")}\n  ]\n}\n`;
}

/** Counts as JSON with the outcomes in order, the same text for the same result. */
export function resultText({ bitOrder, counts, schema }) {
  const inside = Object.keys(counts).sort().map((key) => `${JSON.stringify(key)}:${counts[key]}`).join(",");
  return `{"bitOrder":${JSON.stringify(bitOrder)},"counts":{${inside}},"schema":${JSON.stringify(schema)}}`;
}
