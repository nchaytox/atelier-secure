# Welcome to your Lovable project

## Project info

**URL**: https://lovable.dev/projects/a727f13f-4563-444a-a499-a3be6b6fdb4b

## How can I edit this code?

There are several ways of editing your application.

**Use Lovable**

Simply visit the [Lovable Project](https://lovable.dev/projects/a727f13f-4563-444a-a499-a3be6b6fdb4b) and start prompting.

Changes made via Lovable will be committed automatically to this repo.

**Use your preferred IDE**

If you want to work locally using your own IDE, you can clone this repo and push changes. Pushed changes will also be reflected in Lovable.

The only requirement is having Node.js & npm installed - [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating)

Follow these steps:

```sh
# Step 1: Clone the repository using the project's Git URL.
git clone <YOUR_GIT_URL>

# Step 2: Navigate to the frontend workspace.
cd <YOUR_PROJECT_NAME>/app/web

# Step 3: Install the necessary dependencies.
npm install

# Step 4: Start the development server with auto-reloading and an instant preview.
npm run dev
```

**Edit a file directly in GitHub**

- Navigate to the desired file(s).
- Click the "Edit" button (pencil icon) at the top right of the file view.
- Make your changes and commit the changes.

**Use GitHub Codespaces**

- Navigate to the main page of your repository.
- Click on the "Code" button (green button) near the top right.
- Select the "Codespaces" tab.
- Click on "New codespace" to launch a new Codespace environment.
- Edit files directly within the Codespace and commit and push your changes once you're done.

## What technologies are used for this project?

This project is built with:

- Vite
- TypeScript
- React
- shadcn-ui
- Tailwind CSS

## Repository Structure

```
.
├── app
│   ├── api/             # Fastify (TypeScript) service scaffold
│   ├── docs/            # Documentation assets (ci-security.md, runbooks, captures)
│   └── web/             # React/Vite frontend (TypeScript)
└── .github/workflows/   # Security and CI workflows
```

## Environment Preparation (Staging)

Follow this checklist when spinning up the staging environment (≈30 min total):

### Supabase credentials
- Retrieve `SUPABASE_URL`, `ANON_KEY` (front only), and `SERVICE_ROLE_KEY` (server only) from the staging Supabase project.
- Never commit these values to the repository.

### GitHub Secrets (staging)
- Add/update repository secrets:
  - `SUPABASE_URL`
  - `SUPABASE_SERVICE_ROLE_KEY`
  - (Optional, for future ORM usage) `SUPABASE_DB_URL`

### Frontend environment (`.env.local`)
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

### API environment (`.env.staging`)
- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- `FRONTEND_ORIGIN`
- `NODE_ENV=production`
- `PORT`
- `RATE_LIMIT_*` variables as required by the API (e.g., window, max requests).

### Security reminder
- The frontend must only use the Supabase anon key.
- Keep the service role key restricted to the API/CI layer.
- Do not store anon or service keys in source control.

## MVP Roadmap

### 2) Frontend — parcours MVP (1–2 h, sans logique complexe)
- `/login` : formulaire email + mot de passe via Supabase SDK côté front.
- `/` (catalogue) : affiche les workshops + timeslots actifs fournis par l'API.
- `/me/bookings` : liste les réservations avec action Annuler (API).
- `/admin` : création workshop/timeslot et fermeture de timeslot (API + rôle admin).
- Gestion de session : stocker le `access_token` Supabase (mémoire ou session storage) et l'envoyer dans `Authorization: Bearer <token>` pour chaque requête API ; en cas de 401/403 → rediriger `/login`.
- Validation UI : champs requis, format email, bornes (titres, capacités, dates) et messages d'erreurs génériques.

### 3) Backend — API Fastify (3–4 h)
- **Plugins & middleware** : CORS limité à `FRONTEND_ORIGIN`, entêtes de sécurité (HSTS, CSP, Referrer-Policy, X-Content-Type-Options, Permissions-Policy), rate limiting (auth/bookings) et logs JSON (`request_id`, route, durée, statut, `user_id`).
- **Auth serveur** : lire `Authorization: Bearer <token_supabase>`, vérifier la signature/expiration, attacher `req.user`, instancier un client Supabase "impersoné" (RLS). Les endpoints admin vérifient `req.user.role === 'admin'` avant d'utiliser la Service Role si besoin.
- **Endpoints MVP** :
  - `GET /workshops` (public) → workshops `is_active = true`.
  - `GET /timeslots?workshop_id=` (UUID requis) → créneaux actifs.
  - `POST /bookings` (auth) → body `{ timeslot_id }`, codes 201/409 selon capacité ou doublon.
  - `GET /bookings/me` (auth) → réservations de l'utilisateur courant.
  - `POST /bookings/:id/cancel` (auth) → statut `cancelled`.
  - Admin : `POST /admin/workshops`, `POST /admin/timeslots`, `POST /admin/timeslots/:id/close`.
- **Validation & erreurs** : schémas UUID, longueurs, `start_at < end_at`, `capacity_total > 0`. Mapper la contrainte unique et l'exception de capacité en 409, RLS/admin en 403, input invalide en 422, le reste en 500 générique.
- **Journalisation** : tracer `user_id`, action (`BOOK`, `CANCEL`, `ADMIN_*`), `timeslot_id`, statut HTTP, durée ; ne jamais loguer de secrets.

### 4) Tests rapides manuels (30–45 min)
- **RLS** : comptes A/B, A ne voit/annule que ses réservations.
- **Capacité** : double réservation simultanée → une acceptée, l'autre 409.
- **Admin** : création/fermeture de timeslots réservée aux admins (403 sinon).
- **Sécurité HTTP** : `curl -I` sur staging pour vérifier HSTS/CSP, X-Content-Type-Options, Referrer-Policy.
- **CORS** : requêtes depuis un domaine non autorisé doivent être bloquées.

## How can I deploy this project?

Simply open [Lovable](https://lovable.dev/projects/a727f13f-4563-444a-a499-a3be6b6fdb4b) and click on Share -> Publish.

## Can I connect a custom domain to my Lovable project?

Yes, you can!

To connect a domain, navigate to Project > Settings > Domains and click Connect Domain.

Read more here: [Setting up a custom domain](https://docs.lovable.dev/features/custom-domain#custom-domain)
