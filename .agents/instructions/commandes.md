## Commandes Canoniques & Cycle de Vie

Toutes les opérations frontend nécessitent **Node.js `>=22.22.1`** et `npm`.

### Installation & Développement Local
```bash
cp -n .env.example .env         # VITE_BACKEND_LINK=http://localhost:8000
npm ci                          # installation propre depuis package-lock.json
npm start                       # serveur Vite sur http://localhost:3000
```

### Build, Tests & Qualité (Parcimonie)
Pour une modification locale, cibler d'abord le fichier de test ou le contrôle concerné :
```bash
npx vitest run src/services/api.test.ts
npm run test                    # suite Vitest complète (non-watch)
npm run lint                    # ESLint v9 sur **/*.{ts,tsx}
npm run check-types             # tsc --noEmit
npm run build                   # tsc && vite build
```

### Porte de Vérification Canonique (`scripts/verify.mjs`)
```bash
npm run verify                  # chaîne complète : drift, lint, check-types, test
npm run verify -- --fix         # resynchronise les instructions avant contrôle
npm run verify -- --no-tests    # contrôles statiques rapides (sans Vitest)
npm run verify -- --step <nom>  # exécute une étape ciblée (drift|lint|check-types|test)
```

### Synchronisation des Instructions Agents
```bash
node scripts/sync_agent_instructions.mjs --check  # vérifie l'absence de dérive (fail-fast)
node scripts/sync_agent_instructions.mjs          # régénère AGENTS.md, CLAUDE.md, GEMINI.md
```

### Production Railway
Le service Railway `MathsGraphFrontend` (projet `abundant-clarity`, environnement `production`) déploie depuis `master` via `Dockerfile` (Nginx port `8080`, `env.sh` → `/env-config.js`).
```bash
curl -i https://mathsgraphfrontend-production.up.railway.app/env-config.js
```
