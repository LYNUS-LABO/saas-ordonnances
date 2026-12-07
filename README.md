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
