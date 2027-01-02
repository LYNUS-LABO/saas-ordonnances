/**
 * Environnement de déploiement : seul endroit qui lit les variables propres à Vercel.
 * À n'appeler que côté serveur (Server Components, Server Actions).
 */

type DeploymentEnv = {
  NODE_ENV?: string;
  VERCEL_ENV?: string;
};

function readDeploymentEnv(): DeploymentEnv {
  return { NODE_ENV: process.env.NODE_ENV, VERCEL_ENV: process.env.VERCEL_ENV };
}

/**
 * Dit si les pages de démonstration (`/composants`) peuvent être servies.
 *
 * Masquées par défaut : autorisées seulement en local (`next dev`) et sur les previews Vercel.
 * Un serveur privé, un build local (`next build`) ou la production restent donc fermés,
 * conformément à S14 (aucune donnée fictive en production).
 */
export function isDemoAllowed(env: DeploymentEnv = readDeploymentEnv()): boolean {
  if (env.NODE_ENV === "development") return true;
  return env.VERCEL_ENV === "preview";
}
