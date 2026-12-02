#!/usr/bin/env node
// Compares the unitless property list in src/unitless.ts with React DOM's
// isUnitlessNumber.js. Exits with code 1 and prints a Markdown report when
// the lists differ.
//
// Env:
//   REACT_REF   - git ref of facebook/react to compare against (default: main)
//   REPORT_FILE - optional path to write the Markdown report to

import { readFile, writeFile, appendFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const REACT_REF = process.env.REACT_REF || "main";
const REACT_PATH =
  "packages/react-dom-bindings/src/shared/isUnitlessNumber.js";
const REACT_RAW_URL = `https://raw.githubusercontent.com/facebook/react/${REACT_REF}/${REACT_PATH}`;
const REACT_BLOB_URL = `https://github.com/facebook/react/blob/${REACT_REF}/${REACT_PATH}`;
const LOCAL_FILE = fileURLToPath(new URL("../src/unitless.ts", import.meta.url));

/** Extracts string literals from the first `new Set([...])` in a source file. */
function extractSet(source, label) {
  const match = source.match(/new Set\(\s*\[([\s\S]*?)\]\s*\)/);
  if (!match) {
    throw new Error(`Could not find "new Set([...])" in ${label}`);
  }
  const body = match[1]
    .replace(/\/\*[\s\S]*?\*\//g, "") // block comments
    .replace(/\/\/.*$/gm, ""); // line comments
  const names = [...body.matchAll(/(['"])([^'"]+)\1/g)].map((m) => m[2]);
  if (names.length === 0) {
    throw new Error(`No entries found in ${label}`);
  }
  return new Set(names);
}

const response = await fetch(REACT_RAW_URL);
if (!response.ok) {
  throw new Error(`Failed to fetch ${REACT_RAW_URL}: ${response.status}`);
}
const react = extractSet(await response.text(), "React source");
const local = extractSet(await readFile(LOCAL_FILE, "utf8"), "src/unitless.ts");

const added = [...react].filter((name) => !local.has(name));
const removed = [...local].filter((name) => !react.has(name));
const inSync = added.length === 0 && removed.length === 0;

const lines = [
  inSync
    ? "## ✅ Unitless list is in sync with React"
    : "## ⚠️ Unitless list differs from React",
  "",
  `Compared \`src/unitless.ts\` (${local.size} entries) with [\`${REACT_PATH}\`@${REACT_REF}](${REACT_BLOB_URL}) (${react.size} entries).`,
];
if (added.length) {
  lines.push("", "**In React, missing here** (add to `src/unitless.ts`):", "");
  lines.push(...added.map((name) => `- \`${name}\``));
}
if (removed.length) {
  lines.push("", "**Here, no longer in React** (remove from `src/unitless.ts`):", "");
  lines.push(...removed.map((name) => `- \`${name}\``));
}
const report = lines.join("\n") + "\n";

console.log(report);
if (process.env.REPORT_FILE) {
  await writeFile(process.env.REPORT_FILE, report);
}
if (process.env.GITHUB_STEP_SUMMARY) {
  await appendFile(process.env.GITHUB_STEP_SUMMARY, report);
}

process.exit(inSync ? 0 : 1);
