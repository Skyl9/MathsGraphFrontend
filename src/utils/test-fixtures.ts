import type { UserPayload } from "../services/token";
import type { GetConcept } from "../types/ApiTypes/concept";
import type { User } from "../types/ApiTypes/user";

export const TEST_IDENTITY: UserPayload = {
  sub: "testuser",
  id: 1,
  role: "user",
  exp: 2_000_000_000,
};

export const createTestIdentity = (
  overrides: Partial<UserPayload> = {},
): UserPayload => ({ ...TEST_IDENTITY, ...overrides });

export const createTestUser = (overrides: Partial<User> = {}): User => ({
  id: 1,
  username: "testuser",
  email: "testuser@example.com",
  role: "user",
  created_at: "2026-01-01T00:00:00Z",
  updated_at: "2026-01-01T00:00:00Z",
  is_active: true,
  preferred_language: "fr",
  avatar_url: null,
  bio: null,
  ...overrides,
});

export const createTestConcept = (
  overrides: Partial<GetConcept> = {},
): GetConcept => ({
  id: 1,
  nom: "Concept de test",
  enonce: "Énoncé de test",
  demonstration: "Démonstration de test",
  verification: false,
  type: "Théorème",
  mathematicien: null,
  mathematiciens: [],
  categorie: null,
  sources: [],
  aliases: [],
  relations: [],
  noms_etrangers: [],
  date_modification: null,
  tags: [],
  formalization: null,
  ...overrides,
});

export interface TestApiBody<T> {
  success: boolean;
  data: T;
  error: string | null;
  meta: string | null;
}

export interface TestApiResponseOptions {
  status?: number;
  success?: boolean;
  error?: string | null;
  meta?: string | null;
}

export const createApiResponse = <T>(
  data: T,
  options: TestApiResponseOptions = {},
): Response => {
  const status = options.status ?? 200;
  const body: TestApiBody<T> = {
    success: options.success ?? status < 400,
    data,
    error: options.error ?? null,
    meta: options.meta ?? null,
  };

  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  } as Response;
};
