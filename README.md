# Atelier Secure

![Security PR Checks](https://github.com/nchaytox/atelier-secure/actions/workflows/security-pr.yml/badge.svg)
![Deploy Staging](https://github.com/nchaytox/atelier-secure/actions/workflows/deploy-staging.yml/badge.svg)

## Overview
- Plateforme de réservation d'ateliers construite en React (Vite) et Fastify (TypeScript).
- Supabase fournit l'authentification et la base Postgres avec RLS et triggers de capacité.
- Architecture séparée : `app/web` (front), `app/api` (backend), `app/docs` (documentation) et workflows GitHub pour la sécu et le déploiement.

## Live Environments
- **Staging** : `https://staging.atelier-secure.app` _(met à jour avec l'URL finale quand elle est prête)._ 
- **Local Frontend** : http://localhost:5173 (Vite `npm run dev` dans `app/web`).
- **Local API** : http://localhost:3000 (Fastify, script à venir dans `app/api`).

## Repository Structure
```
.
├── app
│   ├── api/             # Service Fastify (TypeScript) + supabase migrations
│   ├── docs/            # Documentation (ci-security.md, runbook.md, captures)
│   └── web/             # Frontend React/Vite (TypeScript)
├── .github/workflows/   # CI/CD & sécurité (semgrep, gitleaks, trivy, déploiement, ZAP)
├── .env.example         # Variables d'environnement de référence (valeurs factices)
└── README.md            # Ce document
```

## Demo Playbook
1. Rendez-vous sur `/login`, créez un compte ou connectez-vous (Supabase Auth, email + mot de passe).
2. Explorez `/` pour visualiser les workshops et créneaux actifs (données via API Secure + RLS côté Supabase).
3. Depuis `/me/bookings`, réservez puis annulez un créneau pour vérifier les déclencheurs de capacité.
4. Connectez-vous en admin et utilisez `/admin` pour créer un workshop, ajouter un timeslot, le fermer.
5. Testez la récupération automatique de session : rechargez la page et vérifiez que l'utilisateur reste connecté.

## Getting Started
- **Prérequis** : Node.js 18+, npm 10+, accès Supabase (URL + clés rotées), `pnpm`/`bun` facultatifs.
- **Frontend** :
  ```sh
  cd app/web
  npm install
  npm run dev
  ```
- **API Fastify** :
  ```sh
  cd app/api
  npm install
  npm run dev
  ```
- Les migrations Supabase sont dans `app/api/supabase/migrations`. Utilisez `supabase db reset` pour appliquer le schéma en local/staging.

## Environment Variables
| Scope            | Variable                        | Description                                   |
| ---------------- | --------------------------------| --------------------------------------------- |
| Frontend         | `VITE_SUPABASE_URL`             | URL Supabase (anonyme)                        |
|                  | `VITE_SUPABASE_ANON_KEY`        | Supabase anon key (ne jamais committer)       |
|                  | `VITE_SUPABASE_PUBLISHABLE_KEY` | Optionnel, rétrocompatibilité                 |
| API (staging)    | `SUPABASE_URL`                  | URL Supabase                                  |
|                  | `SUPABASE_SERVICE_ROLE_KEY`     | Service role key (API seulement)             |
|                  | `FRONTEND_ORIGIN`               | Origine autorisée pour CORS                   |
|                  | `PORT`                          | Port Fastify (par défaut 3000)                |
|                  | `RATE_LIMIT_*`                  | Paramètres rate limiting (window, max, etc.)  |
| CI/CD            | `SUPABASE_URL` / `SUPABASE_SERVICE_ROLE_KEY` | Secrets GitHub pour déploiement et tests |
| ZAP workflow     | `ZAP_BASELINE_TARGET`           | URL à scanner en DAST                         |

## Deployment & CI/CD
- **`security-pr.yml`** : Semgrep (ruleset `p/ci`), Gitleaks v2, Trivy (FS et IaC), génération d'un SBOM.
- **`deploy-staging.yml`** : Build & tests (web/API), publication des artefacts et hook de déploiement staging.
- **`zap-baseline.yml`** : Scan DAST hebdomadaire (ZAP Baseline) + déclenchement manuel.
- Activez GitHub Environments (`staging`) avec protections (approbations, secrets).

## Security & Compliance
- `.env` et dérivés ignorés par Git ; utiliser `.env.example` comme référence.
- Supprimez toute clé exposée (anon/service) et **rotater immédiatement** via Supabase > Project Settings > API.
- Activez « Secret Scanning » et « Push Protection » dans _Settings → Security & analysis_.
- Les workflows CI bloquent les PR tant que Semgrep/Gitleaks/Trivy ne passent pas.
- Auth backend : toujours vérifier le JWT Supabase, appliquer la RLS et vérifier le rôle admin avant d'utiliser la service role key.

## Monitoring & Operations
- Ajouter (TODO) : logging structuré (pino) côté API avec `request_id`, `user_id`, `duration`.
- Connecter l'API à un tableau de bord (Grafana/Datadog) pour les métriques de traffic et d'erreurs.
- Configurer uptime checks (ex: Better Stack / Pingdom) sur `/healthz` côté API et `/` côté front.
- Centraliser les alertes (Slack/Teams) pour incidents (erreurs 5xx, saturation rate limit).

## Manual QA Checklist
- RLS Supabase : un utilisateur ne voit/annule que ses réservations.
- Limite de capacité : deux réservations simultanées → une seule réussite (l'autre reçoit HTTP 409).
- Rôle admin requis pour `/admin` et endpoints d'administration (403 sinon).
- Sécurité HTTP : vérifier HSTS, CSP, Referrer-Policy, X-Content-Type-Options via `curl -I`.
- CORS : refus automatique pour toute origine non listée dans `FRONTEND_ORIGIN`.

## Roadmap MVP
1. Implémenter les pages décrites (login, catalogue, bookings, admin) et la gestion de session token côté front.
2. Finaliser l'API Fastify : middleware sécurité, validation Zod, endpoints MVP, journalisation.
3. Couvrir les tests unitaires/API (Vitest, supertest) et tests E2E (Playwright) avant la soutenance.
4. Ajouter la documentation `app/docs/ci-security.md` & `runbook.md` (procédure d'incident, rotation des secrets).

## Contact
- Maintainer : `@nchaytox`
- Issues & support : ouvrir un ticket GitHub ou contacter l'équipe projet.
