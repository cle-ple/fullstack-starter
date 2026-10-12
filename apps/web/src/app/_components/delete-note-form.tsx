"use client";

import { useActionState } from "react";

import { deleteNoteAction, type FormState } from "../actions";
import { FieldErrors } from "./field-errors";

const initialState: FormState = { ok: false, errors: {} };

export function DeleteNoteForm({ id, title }: { id: string; title: string }) {
  const [state, formAction, pending] = useActionState(
    deleteNoteAction,
    initialState,
  );

  return (
    <form action={formAction} className="grid justify-items-end gap-2">
      <input type="hidden" name="id" value={id} />
      <button
        type="submit"
        disabled={pending}
        aria-label={`Delete note: ${title}`}
        className="rounded-md border border-foreground/20 px-2 py-1 text-sm hover:bg-foreground/5 disabled:cursor-wait disabled:opacity-60"
      >
        Delete
      </button>
      <FieldErrors messages={state.errors["_form"]} />
    </form>
  );
}
