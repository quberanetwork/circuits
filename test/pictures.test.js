// SPDX-FileCopyrightText: 2026 Qubera
// SPDX-License-Identifier: AGPL-3.0-or-later

// Draws every circuit again and compares it with the drawing on its page.

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { LIBRARY } from "../scripts/library.js";
import { picture } from "../scripts/pictures.js";

for (const name of Object.keys(LIBRARY))
  test(`the drawing of ${name} matches its circuit`, () => {
    const drawing = readFileSync(new URL(`../circuits/${name}/circuit.svg`, import.meta.url), "utf8");
    assert.equal(drawing, picture(name), "run node scripts/pictures.js");
  });
