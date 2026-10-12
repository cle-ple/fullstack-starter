import { beforeEach, describe, expect, it, vi } from "vitest";

const { createNote, deleteNote, revalidatePath } = vi.hoisted(() => ({
  createNote: vi.fn(),
  deleteNote: vi.fn(),
  revalidatePath: vi.fn(),
}));

vi.mock("next/cache", () => ({ revalidatePath }));
vi.mock("@/server/notes-api", () => ({ createNote, deleteNote }));

import {
  type CreateNoteState,
  createNoteAction,
  deleteNoteAction,
  type FormState,
} from "./actions";

const empty: CreateNoteState = {
  ok: false,
  errors: {},
  values: { title: "", content: "" },
};
const idle: FormState = { ok: false, errors: {} };

function form(values: Record<string, string>): FormData {
  const data = new FormData();
  for (const [key, value] of Object.entries(values)) {
    data.set(key, value);
  }
  return data;
}

describe("createNoteAction", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("creates the note and revalidates the page", async () => {
    createNote.mockResolvedValue({});

    const state = await createNoteAction(empty, form({ title: "Todo" }));

    expect(state).toEqual({
      ok: true,
      errors: {},
      values: { title: "", content: "" },
    });
    expect(createNote).toHaveBeenCalledWith({ title: "Todo", content: "" });
    expect(revalidatePath).toHaveBeenCalledWith("/");
  });

  it("returns field errors and keeps the submitted values without calling the API", async () => {
    const state = await createNoteAction(
      empty,
      form({ title: "   ", content: "Keep me" }),
    );

    expect(state.ok).toBe(false);
    expect(state.errors["title"]).toBeDefined();
    expect(state.values).toEqual({ title: "   ", content: "Keep me" });
    expect(createNote).not.toHaveBeenCalled();
  });

  it("reports an API failure as a form error and keeps the submitted values", async () => {
    createNote.mockRejectedValue(new Error("boom"));

    const state = await createNoteAction(empty, form({ title: "Todo" }));

    expect(state).toEqual({
      ok: false,
      errors: { _form: ["Could not save the note."] },
      values: { title: "Todo", content: "" },
    });
    expect(revalidatePath).not.toHaveBeenCalled();
  });
});

describe("deleteNoteAction", () => {
  const id = "2b5eb3d6-5f77-41d2-a6f1-a0737a5f3a36";

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("deletes the note and revalidates the page", async () => {
    const state = await deleteNoteAction(idle, form({ id }));

    expect(state).toEqual({ ok: true, errors: {} });
    expect(deleteNote).toHaveBeenCalledWith(id);
    expect(revalidatePath).toHaveBeenCalledWith("/");
  });

  it("reports an invalid id as a form error without calling the API", async () => {
    const state = await deleteNoteAction(idle, form({ id: "nope" }));

    expect(state).toEqual({
      ok: false,
      errors: { _form: ["Could not delete the note."] },
    });
    expect(deleteNote).not.toHaveBeenCalled();
    expect(revalidatePath).not.toHaveBeenCalled();
  });

  it("reports an API failure as a form error", async () => {
    deleteNote.mockRejectedValue(new Error("boom"));

    const state = await deleteNoteAction(idle, form({ id }));

    expect(state).toEqual({
      ok: false,
      errors: { _form: ["Could not delete the note."] },
    });
    expect(revalidatePath).not.toHaveBeenCalled();
  });
});
