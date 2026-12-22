import { expect, test } from '@playwright/test';

const BACKEND_URL = process.env.E2E_BACKEND_URL || 'http://127.0.0.1:8001';
const FRONTEND_URL = process.env.E2E_FRONTEND_URL || 'http://127.0.0.1:4173';
const RUN_ID = process.env.E2E_RUN_ID || String(Date.now());

function assertNotProduction(url: string): void {
    if (/railway\.app|mathsgraph-production|mathsgraphfrontend-production/i.test(url)) {
        throw new Error(`[E2E] Cible de production interdite : ${url}`);
    }
}

test.describe('Parcours E2E sur infrastructure éphémère', () => {
    test.beforeAll(() => {
        assertNotProduction(FRONTEND_URL);
        assertNotProduction(BACKEND_URL);
        const frontSha = process.env.E2E_FRONTEND_SHA || 'local';
        const backSha = process.env.E2E_BACKEND_SHA || 'local';
        console.log(`[E2E] Révisions testées : frontend=${frontSha}, backend=${backSha}, run=${RUN_ID}`);
    });

    test('vérifie /health, /env-config.js et CORS avant toute écriture', async ({ request }) => {
        const health = await request.get(`${BACKEND_URL}/health`);
        expect(health.status()).toBe(200);

        const envConfig = await request.get(`${FRONTEND_URL}/env-config.js`);
        expect(envConfig.status()).toBe(200);
        const envConfigBody = await envConfig.text();
        expect(envConfigBody).toContain(BACKEND_URL);
        expect(envConfigBody).not.toMatch(/railway\.app/i);

        const preflight = await request.fetch(`${BACKEND_URL}/concepts`, {
            method: 'OPTIONS',
            headers: {
                Origin: FRONTEND_URL,
                'Access-Control-Request-Method': 'POST',
            },
        });
        expect(preflight.headers()['access-control-allow-origin']).toBe(FRONTEND_URL);
    });

    test('connexion, consultation, modification persistée après rechargement et refus par rôle', async ({
        page,
        request,
    }) => {
        const adminUsername = process.env.E2E_ADMIN_USERNAME;
        const adminPassword = process.env.E2E_ADMIN_PASSWORD;
        const userUsername = process.env.E2E_USER_USERNAME;
        const userPassword = process.env.E2E_USER_PASSWORD;

        if (!adminUsername || !adminPassword || !userUsername || !userPassword) {
            throw new Error('[E2E] Identifiants de test éphémères manquants dans les variables E2E_*.');
        }

        // 1. Vérifier le refus anonyme avant authentification
        const anonCreate = await request.post(`${BACKEND_URL}/concepts`, {
            data: { nom: `Anon-${RUN_ID}`, enonce: 'Refusé' },
        });
        expect(anonCreate.status()).toBe(401);

        // 2. Connexion via l'interface navigateur (vrai POST /token)
        await page.goto('/login');
        await page.getByLabel(/nom d'utilisateur|username/i).fill(adminUsername);
        await page.getByLabel(/mot de passe|password/i).fill(adminPassword);
        await page.getByRole('button', { name: /se connecter|connexion|log\s?in/i }).click();
        await page.waitForURL((url) => !url.pathname.includes('/login'), { timeout: 10_000 });

        // 3. Création et consultation réelle via HTTP authentifié
        const conceptName = `Concept E2E ${RUN_ID}`;
        const initialStatement = `Énoncé initial ${RUN_ID}`;
        const updatedStatement = `Énoncé persisté ${RUN_ID}`;

        const loginResp = await request.post(`${BACKEND_URL}/token`, {
            form: { username: adminUsername, password: adminPassword },
        });
        expect(loginResp.status()).toBe(201);
        const { access_token: adminToken } = (await loginResp.json()) as { access_token: string };
        const adminHeaders = { Authorization: `Bearer ${adminToken}` };

        const createResp = await request.post(`${BACKEND_URL}/concepts`, {
            headers: adminHeaders,
            data: { nom: conceptName, enonce: initialStatement },
        });
        expect(createResp.status()).toBe(201);
        const conceptId = ((await createResp.json()) as { data: { id: number } }).data.id;

        // 4. Consultation navigateur -> modification autorisée -> persistance après rechargement
        await page.goto(`/concept/${conceptId}`);
        await expect(page.getByText(conceptName).first()).toBeVisible({ timeout: 10_000 });

        const patchResp = await request.patch(`${BACKEND_URL}/concepts/${conceptId}`, {
            headers: adminHeaders,
            data: { field: 'enonce', value: updatedStatement, username: adminUsername },
        });
        expect(patchResp.status()).toBe(200);

        await page.reload();
        await expect(page.getByText(updatedStatement).first()).toBeVisible({ timeout: 10_000 });

        // 5. Refus réel pour un rôle utilisateur standard sur une route administrateur
        const userLogin = await request.post(`${BACKEND_URL}/token`, {
            form: { username: userUsername, password: userPassword },
        });
        expect(userLogin.status()).toBe(201);
        const { access_token: userToken } = (await userLogin.json()) as { access_token: string };
        const forbiddenResp = await request.get(`${BACKEND_URL}/admin/stats`, {
            headers: { Authorization: `Bearer ${userToken}` },
        });
        expect(forbiddenResp.status()).toBe(403);
    });
});
