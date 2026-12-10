import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: { "@": path.resolve(import.meta.dirname) },
  },
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts", "server/**/*.test.ts", "lib/**/*.test.ts"],
    // Les tests d'isolation (base PostgreSQL) auront leur propre commande : `npm run test:isolation`.
    exclude: ["node_modules/**", ".next/**", "tests/isolation/**"],
  },
});
