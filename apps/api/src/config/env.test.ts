import { describe, expect, it } from "vitest";

import { validateEnv } from "./env.ts";

describe("validateEnv", () => {
  const base = { DATABASE_URL: "postgres://localhost:5432/app" };

  it("applies defaults", () => {
    expect(validateEnv(base)).toEqual({
      NODE_ENV: "development",
      LOG_LEVEL: "info",
      PORT: 3000,
      DATABASE_URL: base.DATABASE_URL,
    });
  });

  it("requires DATABASE_URL", () => {
    expect(() => validateEnv({})).toThrow();
  });

  it("rejects a non-postgres DATABASE_URL", () => {
    expect(() => validateEnv({ DATABASE_URL: "http://localhost" })).toThrow();
  });

  it("coerces PORT from a string", () => {
    expect(validateEnv({ ...base, PORT: "8080" }).PORT).toBe(8080);
  });

  it("rejects an unknown LOG_LEVEL", () => {
    expect(() => validateEnv({ ...base, LOG_LEVEL: "loud" })).toThrow();
  });

  it("rejects an invalid PORT", () => {
    expect(() => validateEnv({ ...base, PORT: "nope" })).toThrow();
  });
});
