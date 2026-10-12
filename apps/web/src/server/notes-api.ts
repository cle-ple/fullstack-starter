import "server-only";

import { type CreateNote, type Note, noteSchema } from "@app/contracts";
import { connection } from "next/server";
import { z } from "zod";

import { serverEnv } from "./env";

const notesSchema = z.array(noteSchema);

const REQUEST_TIMEOUT_MS = 5000;

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function request(path: string, init?: RequestInit): Promise<Response> {
  // Request-time only, so `next build` does not prerender API calls.
  await connection();
  const response = await fetch(new URL(path, serverEnv().API_URL), {
    ...init,
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });
  if (!response.ok) {
    throw new ApiError(
      response.status,
      `API ${path} responded with ${String(response.status)}`,
    );
  }
  return response;
}

export async function listNotes(): Promise<Note[]> {
  const response = await request("/notes");
  return notesSchema.parse(await response.json());
}

export async function createNote(input: CreateNote): Promise<Note> {
  const response = await request("/notes", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(input),
  });
  return noteSchema.parse(await response.json());
}

export async function deleteNote(id: string): Promise<void> {
  try {
    await request(`/notes/${encodeURIComponent(id)}`, { method: "DELETE" });
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      return;
    }
    throw error;
  }
}
