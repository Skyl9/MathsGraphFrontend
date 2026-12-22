#!/usr/bin/env node
/**
 * Lanceur Playwright E2E avec garde-fou anti-production et journalisation des révisions.
 * Attend une stack locale éphémère (E2E_FRONTEND_URL / E2E_BACKEND_URL) ou laisse Playwright
 * vérifier les endpoints déjà lancés par la CI / Docker local.
 */

import { execSync, spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const frontendUrl = process.env.E2E_FRONTEND_URL || 'http://127.0.0.1:4173';
const backendUrl = process.env.E2E_BACKEND_URL || 'http://127.0.0.1:8001';

const forbiddenPattern = /railway\.app|mathsgraph-production|mathsgraphfrontend-production/i;
for (const [label, value] of [
    ['E2E_FRONTEND_URL', frontendUrl],
    ['E2E_BACKEND_URL', backendUrl],
]) {
    if (forbiddenPattern.test(value)) {
        console.error(`[E2E] Refus d'exécuter les tests sur une cible de production (${label}=${value}).`);
        process.exit(1);
    }
}

function readGitSha(cwd) {
    try {
        return execSync('git rev-parse --short HEAD', { cwd, encoding: 'utf-8' }).trim();
    } catch {
        return 'unknown';
    }
}

const frontendSha = process.env.E2E_FRONTEND_SHA || readGitSha(repoRoot);
const backendDir = process.env.E2E_BACKEND_DIR || path.resolve(repoRoot, '..', 'mathgraph_backend');
const backendSha = process.env.E2E_BACKEND_SHA || readGitSha(backendDir);
const runId = process.env.E2E_RUN_ID || String(Date.now());

console.log(`[E2E] frontend=${frontendUrl} (${frontendSha})`);
console.log(`[E2E] backend=${backendUrl} (${backendSha})`);
console.log(`[E2E] run_id=${runId}`);

const res = spawnSync(
    process.platform === 'win32' ? 'npx.cmd' : 'npx',
    ['playwright', 'test', ...process.argv.slice(2)],
    {
        cwd: repoRoot,
        stdio: 'inherit',
        env: {
            ...process.env,
            E2E_FRONTEND_URL: frontendUrl,
            E2E_BACKEND_URL: backendUrl,
            E2E_FRONTEND_SHA: frontendSha,
            E2E_BACKEND_SHA: backendSha,
            E2E_RUN_ID: runId,
        },
    },
);

process.exit(res.status ?? 1);
