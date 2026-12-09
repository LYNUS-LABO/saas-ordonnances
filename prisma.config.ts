import "dotenv/config";
import { defineConfig } from "prisma/config";

// La CLI Prisma (migrations, studio) passe par la connexion directe.
// Le client applicatif utilise DATABASE_URL (pooler) dans lib/prisma.ts.
// `process.env` plutôt que `env()` : `prisma generate` doit pouvoir tourner
// sans base configurée (CI).
export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: process.env.DIRECT_URL ?? "",
  },
});
