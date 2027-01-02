import { describe, expect, it } from "vitest";
import { isDemoAllowed } from "./deployment";

describe("isDemoAllowed", () => {
  it("autorise la démo en local (next dev)", () => {
    expect(isDemoAllowed({ NODE_ENV: "development" })).toBe(true);
  });

  it("autorise la démo sur une preview Vercel", () => {
    expect(isDemoAllowed({ NODE_ENV: "production", VERCEL_ENV: "preview" })).toBe(true);
  });

  it("refuse la démo en production Vercel", () => {
    expect(isDemoAllowed({ NODE_ENV: "production", VERCEL_ENV: "production" })).toBe(false);
  });

  it("refuse la démo par défaut sur un serveur privé (aucune variable Vercel)", () => {
    expect(isDemoAllowed({ NODE_ENV: "production" })).toBe(false);
  });

  it("refuse la démo quand aucune variable n'est définie", () => {
    expect(isDemoAllowed({})).toBe(false);
  });
});
