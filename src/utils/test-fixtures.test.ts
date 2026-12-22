import { describe, expect, it } from "vitest";
import {
  TEST_IDENTITY,
  createApiResponse,
  createTestConcept,
  createTestUser,
} from "./test-fixtures";

describe("shared test fixtures", () => {
  it("creates isolated user and concept values with overridable defaults", () => {
    expect(createTestUser({ username: "alice" })).toMatchObject({
      id: 1,
      username: "alice",
      role: "user",
    });
    expect(createTestConcept({ nom: "Théorème de test" })).toMatchObject({
      id: 1,
      nom: "Théorème de test",
      aliases: [],
      relations: [],
    });
    expect(TEST_IDENTITY).toMatchObject({
      sub: "testuser",
      id: 1,
      role: "user",
    });
  });

  it("builds controlled successful and failed HTTP replies", async () => {
    const success = createApiResponse({ id: 1, username: "alice" });
    const failure = createApiResponse(null, {
      status: 401,
      success: false,
      error: "Unauthorized",
    });

    expect(success.ok).toBe(true);
    await expect(success.json()).resolves.toMatchObject({
      success: true,
      data: { id: 1, username: "alice" },
    });
    expect(failure.ok).toBe(false);
    await expect(failure.json()).resolves.toMatchObject({
      success: false,
      data: null,
      error: "Unauthorized",
    });
  });
});
