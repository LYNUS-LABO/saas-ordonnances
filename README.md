# SaaS Ordonnances

Application web multi-cliniques de rédaction, d'impression et de vérification (QR) d'ordonnances.

## Branches

- `main` : version stable. Ne reçoit que des fusions depuis `dev`.
- `dev` : branche de développement. Toutes les pull requests visent `dev`.
- Une branche par tâche, créée depuis `dev` : `type/ID-sujet` (ex. `feat/T061-suppression-ordonnance`).

## Contribuer

1. Créer sa branche depuis `dev` à jour.
2. Commits en français, au format Conventional Commits (`feat: page de vérification QR`).
3. Pousser la branche et ouvrir une pull request vers `dev`.
4. Après chaque fusion dans `dev` : `git fetch && git rebase origin/dev`.

## Règles

- Aucun secret dans le dépôt : variables d'environnement uniquement (`.env*` est ignoré).
- Données fictives uniquement hors production (seeds, tests, captures).

## Démarrer

Prérequis : Node.js 22 (voir `.nvmrc`) et npm.

```bash
npm install
npm run dev        # http://localhost:3000
```

| Commande                       | Rôle                                                                        |
| ------------------------------ | --------------------------------------------------------------------------- |
| `npm run lint`                 | ESLint                                                                      |
| `npm run typecheck`            | Vérification des types TypeScript                                           |
| `npm run format`               | Formate le code avec Prettier                                               |
| `npm run format:check`         | Vérifie le formatage sans modifier                                          |
| `npm run build`                | Build de production                                                         |
| `npm run test`                 | Tests unitaires (Vitest)                                                    |
| `npm run test:watch`           | Tests en continu pendant le dev                                             |
| `npm run test:isolation`       | Audit RLS d'une base PostgreSQL (`DATABASE_URL` requis)                     |
| `npm run test:isolation:t011`  | Vérifie l'isolation RLS avec un rôle applicatif (`DATABASE_URL` requis)     |
| `npm run test:isolation:privs` | Vérifie que `app_user` n'a pas de droits d'écriture (`DATABASE_URL` requis) |
| `npm run db:roles`             | Crée `migrator` / `app_user` / `app_auth` (`ADMIN_DATABASE_URL` requis)     |
| `npm run audit:deps`           | `npm audit` (échoue dès « high »)                                           |

## Intégration continue (CI)

Le fichier `.github/workflows/ci.yml` s'exécute à chaque pull request vers `dev` ou `main`, et à chaque push sur ces branches. Il contient 5 jobs :

| Job (nom affiché dans GitHub)     | Ce qu'il vérifie                                                                                                                                                                                      |
| --------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Lint, types, formatage, build`   | ESLint, TypeScript, Prettier et `next build`                                                                                                                                                          |
| `Tests`                           | Tests unitaires Vitest (`npm run test`)                                                                                                                                                               |
| `Audit des dépendances`           | `npm audit --audit-level=high` : bloque si une faille « high » ou « critical » est connue                                                                                                             |
| `Détection de secrets (gitleaks)` | Recherche de secrets dans tout l'historique Git                                                                                                                                                       |
| `Isolation entre cliniques (RLS)` | PostgreSQL jetable : rôles T019, `prisma migrate deploy` **en tant que `migrator`**, RLS activé et forcé, puis T011 vérifie l'isolation avec un rôle applicatif, et `app_user` sans droits d'écriture |

La CI n'utilise aucun secret : la base de test est créée dans le job et détruite avec lui. Les actions GitHub sont épinglées sur leur commit (SHA), et Dependabot propose chaque semaine leur mise à jour, ainsi que celle des dépendances npm, via une PR vers `dev`.

**Réglage GitHub à faire (administrateur du dépôt)** : pour que ces contrôles bloquent vraiment la fusion, aller dans _Settings → Branches_ (ou _Rules → Rulesets_), et pour **`dev` et `main`** : cocher _Require status checks to pass before merging_, puis ajouter les 5 jobs ci-dessus comme _required checks_. Cocher aussi _Require review from Code Owners_ : `.github/CODEOWNERS` réserve `.github/` et `prisma/migrations/` au SecOps.

## Migrations vers le staging (T019)

Le workflow `.github/workflows/migrate-staging.yml` s'exécute **uniquement** sur `push` vers `dev` (jamais sur une pull request). Il applique `prisma migrate deploy` avec le rôle `migrator`, puis relance les audits RLS et privilèges.

Prérequis (administrateur du dépôt) :

1. Environnement GitHub **`staging`**, déploiement limité à la branche `dev`.
2. Secret d'environnement `DIRECT_URL` : URL Session pooler (port 5432) du rôle `migrator` sur Supabase staging.
3. Sur la base staging : rôles déjà créés (`ADMIN_DATABASE_URL=... npm run db:roles`) **avant** le premier déploiement.

## Base de données

PostgreSQL local via Supabase (CLI) et migrations Prisma.

Prérequis : Docker (Docker Desktop) pour démarrer Supabase en local.

```bash
cp .env.example .env   # puis ajuster si besoin
npm run db:start       # PostgreSQL 54322 + pooler 54329
npm run db:deploy      # applique les migrations existantes
npm run db:generate    # génère le client Prisma (lib/generated, non versionné)
```

| Commande              | Rôle                                                   |
| --------------------- | ------------------------------------------------------ |
| `npm run db:start`    | Démarre Supabase local                                 |
| `npm run db:stop`     | Arrête Supabase local                                  |
| `npm run db:status`   | Affiche l'état et les URLs des services                |
| `npm run db:migrate`  | Crée et applique une migration en développement        |
| `npm run db:deploy`   | Applique les migrations (CI, production)               |
| `npm run db:generate` | Génère le client Prisma                                |
| `npm run db:studio`   | Ouvre Prisma Studio                                    |
| `npm run db:reset`    | Réinitialise la base locale puis rejoue les migrations |

Deux connexions sont utilisées :

- `DIRECT_URL` (port 54322) : migrations et commandes d'administration Prisma.
- `DATABASE_URL` (port 54329, pooler PgBouncer) : Prisma Client à l'exécution.

Le client applicatif est exposé par `lib/prisma.ts`. Il ne doit être importé que
depuis du code serveur.

## Arborescence

Les composants de base sont présentés sur la page `/composants`. Elle n'est servie qu'en local (`next dev`) et sur les previews Vercel, et reste masquée partout ailleurs, production comprise (voir `lib/infra/deployment.ts`).

| Dossier                  | Contenu                                                                       |
| ------------------------ | ----------------------------------------------------------------------------- |
| `app/`                   | Pages, layouts et Route Handlers (Next.js App Router)                         |
| `components/ui/`         | Composants shadcn/ui, adaptés à la charte Ordo+ (`npx shadcn add …`)          |
| `components/layout/`     | Mise en page de l'espace clinique : barre latérale, en-tête, menu mobile      |
| `components/forms/`      | Champs de formulaire, bouton d'envoi, erreurs, toasts après une Server Action |
| `components/data-table/` | Carte de tableau, ligne vide et pagination côté serveur                       |
| `server/`                | Logique métier côté serveur : Server Actions, schémas Zod, permissions, audit |
| `lib/infra/`             | Seul endroit pour le code propre à Vercel ou à Supabase                       |
| `prisma/`                | Schéma et migrations Prisma                                                   |
| `tests/`                 | Tests unitaires et tests d'isolation entre cliniques                          |
| `public/`                | Fichiers statiques                                                            |
