import { vi } from "vitest";

// `server-only` throws outside Next server bundles; the mock lets unit tests import it.
vi.mock("server-only", () => ({}));

vi.mock("next/server", () => ({ connection: () => Promise.resolve() }));
