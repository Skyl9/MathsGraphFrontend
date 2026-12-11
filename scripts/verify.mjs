#!/usr/bin/env node
/**
 * Porte de vérification canonique légère pour MathGraph Frontend.
 *
 * Enchaîne séquentiellement :
 * 1. drift       : synchronisation des instructions agents (`AGENTS.md`, `CLAUDE.md`, `GEMINI.md`)
 * 2. lint        : ESLint (`npm run lint`)
 * 3. check-types : TypeScript (`npm run check-types`)
 * 4. test        : Vitest (`npm run test`)
 *
 * Utilisation :
 *   npm run verify
 *   npm run verify -- --fix
 *   npm run verify -- --no-tests
 *   npm run verify -- --step lint
 */

import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, "..");

const args = process.argv.slice(2);
const doFix = args.includes("--fix");
const noTests = args.includes("--no-tests");
const stepIdx = args.indexOf("--step");
const onlyStep = stepIdx !== -1 ? args[stepIdx + 1] : null;

const validSteps = new Set(["drift", "lint", "check-types", "test"]);
if (onlyStep && !validSteps.has(onlyStep)) {
  console.error(
    `[ERREUR] Étape inconnue '${onlyStep}'. Valeurs attendues : drift, lint, check-types, test.`,
  );
  process.exit(2);
}

function runStep(name, cmd, cmdArgs) {
  console.log(`\n==> [${name}] ${cmd} ${cmdArgs.join(" ")}`);
  const res = spawnSync(cmd, cmdArgs, {
    cwd: REPO_ROOT,
    stdio: "inherit",
    shell: process.platform === "win32",
  });
  if (res.status !== 0) {
    console.error(
      `[ECHEC] Étape '${name}' terminée avec le code ${res.status ?? 1}.`,
    );
    return false;
  }
  console.log(`[OK] Étape '${name}' validée.`);
  return true;
}

if (doFix && (!onlyStep || onlyStep === "drift")) {
  if (!runStep("fix:drift", process.execPath, ["scripts/sync_agent_instructions.mjs"])) {
    process.exit(1);
  }
}

let steps = [
  ["drift", process.execPath, ["scripts/sync_agent_instructions.mjs", "--check"]],
  ["lint", "npm", ["run", "lint"]],
  ["check-types", "npm", ["run", "check-types"]],
  ["test", "npm", ["run", "test"]],
];

if (onlyStep) {
  steps = steps.filter(([name]) => name === onlyStep);
} else if (noTests) {
  steps = steps.filter(([name]) => name !== "test");
}

for (const [name, cmd, cmdArgs] of steps) {
  if (!runStep(name, cmd, cmdArgs)) {
    process.exit(1);
  }
}

console.log("\nToutes les vérifications demandées sont passées au vert.");
