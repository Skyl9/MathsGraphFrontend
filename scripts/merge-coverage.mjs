#!/usr/bin/env node
/**
 * Fusionne plusieurs rapports Istanbul `coverage-final.json` via `istanbul-lib-coverage`
 * (sans additionner de pourcentages) et vérifie les seuils globaux du projet.
 */

import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import libCoverage from "istanbul-lib-coverage";

const DEFAULT_THRESHOLDS = {
  lines: 25,
  functions: 25,
  branches: 15,
  statements: 25,
};

const files = process.argv.slice(2);
if (files.length === 0) {
  console.error("[ERREUR] Fournir au moins un fichier coverage-final.json.");
  process.exit(1);
}

const map = libCoverage.createCoverageMap({});
for (const file of files) {
  const resolved = path.resolve(file);
  if (!existsSync(resolved)) {
    console.error(`[ERREUR] Rapport de couverture manquant : ${file}`);
    process.exit(1);
  }
  const raw = JSON.parse(readFileSync(resolved, "utf-8"));
  map.merge(raw);
}

const summary = map.getCoverageSummary();
const metrics = ["lines", "functions", "branches", "statements"];
let failed = false;

console.log("Couverture frontend fusionnée :");
for (const metric of metrics) {
  const pct = summary[metric].pct;
  const threshold = DEFAULT_THRESHOLDS[metric];
  const ok = pct >= threshold;
  const status = ok ? "OK" : "ECHEC";
  console.log(`  [${status}] ${metric.padEnd(11)}: ${pct.toFixed(2)}% (seuil ${threshold}%)`);
  if (!ok) {
    failed = true;
  }
}

if (failed) {
  console.error("[ERREUR] La couverture globale fusionnée est sous les seuils requis.");
  process.exit(1);
}
