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

| Commande               | Rôle                               |
| ---------------------- | ---------------------------------- |
| `npm run lint`         | ESLint                             |
| `npm run typecheck`    | Vérification des types TypeScript  |
| `npm run format`       | Formate le code avec Prettier      |
| `npm run format:check` | Vérifie le formatage sans modifier |
| `npm run build`        | Build de production                |

## Arborescence

| Dossier      | Contenu                                                                       |
| ------------ | ----------------------------------------------------------------------------- |
| `app/`       | Pages, layouts et Route Handlers (Next.js App Router)                         |
| `server/`    | Logique métier côté serveur : Server Actions, schémas Zod, permissions, audit |
| `lib/infra/` | Seul endroit pour le code propre à Vercel ou à Supabase                       |
| `prisma/`    | Schéma et migrations Prisma                                                   |
| `tests/`     | Tests unitaires et tests d'isolation entre cliniques                          |
| `public/`    | Fichiers statiques                                                            |
