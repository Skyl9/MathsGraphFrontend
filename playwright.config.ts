import { defineConfig, devices } from '@playwright/test';

const frontendUrl = process.env.E2E_FRONTEND_URL || 'http://127.0.0.1:4173';
const backendUrl = process.env.E2E_BACKEND_URL || 'http://127.0.0.1:8001';

const forbiddenPattern = /railway\.app|mathsgraph-production|mathsgraphfrontend-production/i;
for (const [label, value] of [
    ['E2E_FRONTEND_URL', frontendUrl],
    ['E2E_BACKEND_URL', backendUrl],
]) {
    if (forbiddenPattern.test(value)) {
        throw new Error(`[E2E] Refus d'exécuter les tests sur une cible de production (${label}=${value}).`);
    }
}

export default defineConfig({
    testDir: './e2e',
    fullyParallel: false,
    workers: 1,
    retries: 0,
    timeout: 30_000,
    reporter: [['list']],
    outputDir: 'test-results/e2e',
    use: {
        baseURL: frontendUrl,
        trace: 'retain-on-failure',
        screenshot: 'only-on-failure',
        video: 'off',
    },
    projects: [
        {
            name: 'chromium',
            use: { ...devices['Desktop Chrome'] },
        },
    ],
});
