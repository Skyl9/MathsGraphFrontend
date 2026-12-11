#!/usr/bin/env node
/**
 * Synchronise et vérifie l'intégrité des adaptateurs d'instructions agents frontend.
 *
 * Projette `.agents/instructions/*.md` vers `AGENTS.md`, `CLAUDE.md` et `GEMINI.md`
 * entre les balises :
 *   <!-- CANONICAL:START:<nom_bloc> -->
 *   ...
 *   <!-- CANONICAL:END:<nom_bloc> -->
 *
 * Utilisation :
 *   node scripts/sync_agent_instructions.mjs --check
 *   node scripts/sync_agent_instructions.mjs
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, "..");
const CANONICAL_DIR = path.join(REPO_ROOT, ".agents", "instructions");

const TARGET_ADAPTERS = [
  {
    file: "AGENTS.md",
    title: "# AGENTS.md — MathGraph Frontend (React 19 + Vite)",
    intro:
      "Référence multi-agents et guide opérationnel canonique pour le dépôt `maths_graph_typescript`.",
    blocks: [
      "commandes",
      "regles_ingenierie",
      "architecture_points_cles",
      "catalogue_skills",
    ],
  },
  {
    file: "CLAUDE.md",
    title: "# CLAUDE.md — MathGraph Frontend (React 19 + Vite)",
    intro:
      "Instructions canoniques pour Anthropic Claude Code sur le dépôt `maths_graph_typescript`.",
    blocks: [
      "commandes",
      "regles_ingenierie",
      "architecture_points_cles",
      "catalogue_skills",
    ],
  },
  {
    file: "GEMINI.md",
    title: "# GEMINI.md — MathGraph Frontend (React 19 + Vite)",
    intro:
      "Contexte et règles canoniques pour Gemini / Antigravity sur le dépôt `maths_graph_typescript`.",
    blocks: [
      "commandes",
      "regles_ingenierie",
      "architecture_points_cles",
      "catalogue_skills",
    ],
  },
];

function loadCanonicalBlocks() {
  const blocks = new Map();
  if (!fs.existsSync(CANONICAL_DIR)) {
    return blocks;
  }
  for (const entry of fs.readdirSync(CANONICAL_DIR).sort()) {
    if (!entry.endsWith(".md")) continue;
    const name = entry.slice(0, -3);
    const content = fs
      .readFileSync(path.join(CANONICAL_DIR, entry), "utf8")
      .trim();
    blocks.set(name, content);
  }
  return blocks;
}

function buildTemplate(adapter) {
  const stubs = adapter.blocks
    .map((b) => `<!-- CANONICAL:START:${b} -->\n<!-- CANONICAL:END:${b} -->`)
    .join("\n\n");
  return `${adapter.title}\n\n${adapter.intro}\n\n${stubs}\n`;
}

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function renderAdapter(existing, adapter, blocks) {
  let content = existing;
  const issues = [];

  for (const blockName of adapter.blocks) {
    if (!blocks.has(blockName)) {
      issues.push(
        `Fragment canonique manquant : .agents/instructions/${blockName}.md`,
      );
      continue;
    }

    const pattern = new RegExp(
      `(<!--\\s*CANONICAL:START:${escapeRegExp(blockName)}\\s*-->)([\\s\\S]*?)(<!--\\s*CANONICAL:END:${escapeRegExp(blockName)}\\s*-->)`,
    );
    if (!pattern.test(content)) {
      issues.push(
        `Balises CANONICAL absentes pour '${blockName}' dans ${adapter.file}`,
      );
      continue;
    }

    const header = `<!-- ⚠️ BLOC AUTO-GÉNÉRÉ DEPUIS .agents/instructions/${blockName}.md - NE PAS MODIFIER MANUELLEMENT -->`;
    content = content.replace(
      pattern,
      (_match, start, _inner, end) =>
        `${start}\n${header}\n\n${blocks.get(blockName)}\n${end}`,
    );
  }

  return { content, issues };
}

const checkOnly = process.argv.includes("--check");
const blocks = loadCanonicalBlocks();

if (blocks.size === 0) {
  console.error(`[ERREUR] Aucun fragment trouvé dans ${CANONICAL_DIR}`);
  process.exit(1);
}

let hasDrift = false;

for (const adapter of TARGET_ADAPTERS) {
  const targetPath = path.join(REPO_ROOT, adapter.file);
  const currentOnDisk = fs.existsSync(targetPath)
    ? fs.readFileSync(targetPath, "utf8")
    : "";

  const base = currentOnDisk.includes("CANONICAL:START:")
    ? currentOnDisk
    : buildTemplate(adapter);

  const { content: rendered, issues } = renderAdapter(base, adapter, blocks);
  if (issues.length > 0) {
    for (const issue of issues) console.error(`[ERREUR] ${issue}`);
    hasDrift = true;
    continue;
  }

  if (rendered !== currentOnDisk) {
    if (checkOnly) {
      hasDrift = true;
      console.error(
        `[DRIFT] ${adapter.file} n'est pas synchronisé avec .agents/instructions/`,
      );
    } else {
      fs.writeFileSync(targetPath, rendered, "utf8");
      console.log(`[SYNC] ${adapter.file} mis à jour.`);
    }
  } else {
    console.log(`[OK] ${adapter.file} est synchronisé.`);
  }
}

if (checkOnly && hasDrift) {
  console.error(
    "\nExécuter `node scripts/sync_agent_instructions.mjs` pour corriger la dérive.",
  );
  process.exit(1);
}
