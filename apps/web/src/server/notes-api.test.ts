import { afterEach, describe, expect, it, vi } from "vitest";

import { ApiError, createNote, deleteNote, listNotes } from "./notes-api";

const note = {
  id: "2b5eb3d6-5f77-41d2-a6f1-a0737a5f3a36",
  title: "Todo",
  content: "",
  createdAt: "2026-10-12T15:56:48.072Z",
};

function stubFetch(response: Response) {
  const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(response);
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("notes api", () => {
  it("lists notes from API_URL", async () => {
    vi.stubEnv("API_URL", "http://api:3000");
    const fetchMock = stubFetch(Response.json([note]));

    await expect(listNotes()).resolves.toEqual([note]);
    const [url, init] = fetchMock.mock.calls[0] ?? [];
    expect(url).toEqual(new URL("http://api:3000/notes"));
    expect(init?.signal).toBeInstanceOf(AbortSignal);
  });

  it("requires API_URL in production", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("API_URL", "");
    stubFetch(Response.json([]));

    await expect(listNotes()).rejects.toThrow();
  });

  it("posts a new note as JSON", async () => {
    const fetchMock = stubFetch(Response.json(note, { status: 201 }));

    await expect(createNote({ title: "Todo", content: "" })).resolves.toEqual(
      note,
    );
    expect(fetchMock.mock.calls[0]?.[1]).toMatchObject({
      method: "POST",
      body: JSON.stringify({ title: "Todo", content: "" }),
    });
  });

  it("deletes a note by id", async () => {
    vi.stubEnv("API_URL", "http://api:3000");
    const fetchMock = stubFetch(new Response(null, { status: 204 }));

    await expect(deleteNote(note.id)).resolves.toBeUndefined();
    const [url, init] = fetchMock.mock.calls[0] ?? [];
    expect(url).toEqual(new URL(`http://api:3000/notes/${note.id}`));
    expect(init?.method).toBe("DELETE");
  });

  it("treats deleting an already deleted note as success", async () => {
    stubFetch(new Response("gone", { status: 404 }));

    await expect(deleteNote(note.id)).resolves.toBeUndefined();
  });

  it("surfaces other delete failures", async () => {
    stubFetch(new Response("boom", { status: 500 }));

    await expect(deleteNote(note.id)).rejects.toBeInstanceOf(ApiError);
  });

  it("throws an ApiError on a non-2xx response", async () => {
    stubFetch(new Response("nope", { status: 500 }));

    await expect(listNotes()).rejects.toBeInstanceOf(ApiError);
  });

  it("rejects responses that do not match the contract", async () => {
    stubFetch(Response.json([{ id: "not-a-uuid" }]));

    await expect(listNotes()).rejects.toThrow();
  });
});
