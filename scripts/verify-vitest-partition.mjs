#!/usr/bin/env node
import { readdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import suites from "../vitest-suites.json" with { type: "json" };

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const sourceRoot = path.join(repoRoot, "src");

async function collectTestFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const nested = await Promise.all(
    entries.map(async (entry) => {
      const entryPath = path.join(directory, entry.name);
      if (entry.isDirectory()) return collectTestFiles(entryPath);
      return /\.(test|spec)\.[cm]?[jt]sx?$/.test(entry.name)
        ? [path.relative(repoRoot, entryPath).split(path.sep).join("/")]
        : [];
    }),
  );
  return nested.flat();
}

function matchesPattern(file, pattern) {
  const escaped = pattern
    .replace(/[|\\{}()[\]^$+?.]/g, "\\$&")
    .replaceAll("**/", "\u0000")
    .replaceAll("**", ".*")
    .replaceAll("*", "[^/]*")
    .replaceAll("\u0000", "(?:.*/)?");
  return new RegExp(`^${escaped}$`).test(file);
}

const testFiles = await collectTestFiles(sourceRoot);
const assignmentMap = new Map(testFiles.map((file) => [file, []]));
const unusedPatterns = [];

for (const [suiteName, suite] of Object.entries(suites)) {
  for (const pattern of suite.include) {
    const matches = testFiles.filter((file) => matchesPattern(file, pattern));
    if (matches.length === 0) unusedPatterns.push(`${suiteName}: ${pattern}`);
    for (const file of matches) assignmentMap.get(file)?.push(suiteName);
  }
}

const unassigned = [...assignmentMap]
  .filter(([, assignments]) => assignments.length === 0)
  .map(([file]) => file);
const duplicated = [...assignmentMap]
  .filter(([, assignments]) => assignments.length > 1)
  .map(([file, assignments]) => `${file} (${assignments.join(", ")})`);

if (unassigned.length || duplicated.length || unusedPatterns.length) {
  if (unassigned.length) console.error(`Tests sans suite\n${unassigned.join("\n")}`);
  if (duplicated.length) console.error(`Tests présents dans plusieurs suites\n${duplicated.join("\n")}`);
  if (unusedPatterns.length) console.error(`Motifs sans fichier\n${unusedPatterns.join("\n")}`);
  process.exit(1);
}

const counts = Object.fromEntries(
  Object.keys(suites).map((suiteName) => [
    suiteName,
    [...assignmentMap.values()].filter((assignments) => assignments.includes(suiteName)).length,
  ]),
);
console.log(`Partition Vitest exhaustive et sans doublon (${testFiles.length} fichiers)`, counts);
