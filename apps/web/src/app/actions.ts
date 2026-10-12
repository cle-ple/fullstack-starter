"use server";

import { createNoteSchema, noteIdSchema } from "@app/contracts";
import { revalidatePath } from "next/cache";
import { z } from "zod";

import { createNote, deleteNote } from "@/server/notes-api";

export interface FormState {
  ok: boolean;
  errors: Record<string, string[] | undefined>;
}

export interface CreateNoteState extends FormState {
  values: { title: string; content: string };
}

const emptyValues = { title: "", content: "" };

const saveFailed: FormState = {
  ok: false,
  errors: { _form: ["Could not save the note."] },
};

const deleteFailed: FormState = {
  ok: false,
  errors: { _form: ["Could not delete the note."] },
};

function formText(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

export async function createNoteAction(
  _previous: CreateNoteState,
  formData: FormData,
): Promise<CreateNoteState> {
  const values = {
    title: formText(formData, "title"),
    content: formText(formData, "content"),
  };
  const parsed = createNoteSchema.safeParse(values);
  if (!parsed.success) {
    return {
      ok: false,
      errors: z.flattenError(parsed.error).fieldErrors,
      values,
    };
  }

  try {
    await createNote(parsed.data);
  } catch {
    return { ...saveFailed, values };
  }

  revalidatePath("/");
  return { ok: true, errors: {}, values: emptyValues };
}

export async function deleteNoteAction(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  const id = noteIdSchema.safeParse(formData.get("id"));
  if (!id.success) {
    return deleteFailed;
  }

  try {
    await deleteNote(id.data);
  } catch {
    return deleteFailed;
  }

  revalidatePath("/");
  return { ok: true, errors: {} };
}
