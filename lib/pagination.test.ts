import { describe, expect, it } from "vitest";
import { formatPaginationRange, getPagination, parsePageParam } from "@/lib/pagination";

describe("parsePageParam", () => {
  it("lit un numéro de page valide", () => {
    expect(parsePageParam("3")).toBe(3);
    expect(parsePageParam(["2", "5"])).toBe(2);
  });

  it("revient à la page 1 pour toute valeur invalide", () => {
    for (const valeur of [undefined, "", "0", "-2", "1.5", "abc", "1e400"]) {
      expect(parsePageParam(valeur), String(valeur)).toBe(1);
    }
  });
});

describe("getPagination", () => {
  it("calcule la première page de 20 résultats", () => {
    expect(getPagination({ page: 1, total: 42 })).toEqual({
      page: 1,
      pageSize: 20,
      total: 42,
      totalPages: 3,
      from: 1,
      to: 20,
      skip: 0,
      hasPrevious: false,
      hasNext: true,
    });
  });

  it("calcule la dernière page, incomplète", () => {
    const p = getPagination({ page: 3, total: 42 });
    expect([p.from, p.to, p.skip, p.hasPrevious, p.hasNext]).toEqual([41, 42, 40, true, false]);
  });

  it("ramène une page trop grande sur la dernière page", () => {
    expect(getPagination({ page: 99, total: 42 }).page).toBe(3);
  });

  it("gère une liste vide", () => {
    const p = getPagination({ page: 1, total: 0 });
    expect([p.page, p.totalPages, p.from, p.to, p.hasNext]).toEqual([1, 1, 0, 0, false]);
  });

  it("accepte une autre taille de page", () => {
    const p = getPagination({ page: 2, total: 25, pageSize: 10 });
    expect([p.from, p.to, p.totalPages]).toEqual([11, 20, 3]);
  });
});

describe("formatPaginationRange", () => {
  it("affiche la plage en français", () => {
    expect(formatPaginationRange(getPagination({ page: 1, total: 42 }))).toBe("1–20 sur 42");
    expect(formatPaginationRange(getPagination({ page: 1, total: 0 }))).toBe("Aucun résultat");
  });

  it("sépare les milliers à la française", () => {
    const texte = formatPaginationRange(getPagination({ page: 51, total: 1042 }));
    expect(texte.replace(/\s/g, " ")).toBe("1 001–1 020 sur 1 042");
  });
});
