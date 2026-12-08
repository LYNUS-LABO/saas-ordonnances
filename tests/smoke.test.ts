import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const racine = path.resolve(__dirname, "..");
const lire = (fichier: string) => readFileSync(path.join(racine, fichier), "utf8");

describe("socle du projet", () => {
  it("tourne sur la version majeure de Node indiquée dans .nvmrc", () => {
    const attendue = Number(lire(".nvmrc").trim().split(".")[0]);
    const actuelle = Number(process.versions.node.split(".")[0]);
    expect(actuelle).toBeGreaterThanOrEqual(attendue);
  });

  it("garde les fichiers de secrets hors du dépôt (.gitignore)", () => {
    const lignes = lire(".gitignore")
      .split("\n")
      .map((l) => l.trim());
    expect(lignes).toContain(".env");
    expect(lignes).toContain(".env.*");
    expect(lignes).toContain("*.pem");
    expect(lignes).toContain("*.key");
  });

  it("contient les dossiers de l'arborescence convenue", () => {
    for (const dossier of ["app", "server", "lib/infra", "prisma", "tests"]) {
      expect(existsSync(path.join(racine, dossier)), dossier).toBe(true);
    }
  });
});
