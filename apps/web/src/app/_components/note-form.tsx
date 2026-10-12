"use client";

import { NOTE_CONTENT_MAX_LENGTH, NOTE_TITLE_MAX_LENGTH } from "@app/contracts";
import { useActionState } from "react";

import { type CreateNoteState, createNoteAction } from "../actions";
import { FieldErrors } from "./field-errors";

const initialState: CreateNoteState = {
  ok: false,
  errors: {},
  values: { title: "", content: "" },
};

const fieldClass =
  "border-foreground/20 focus-visible:outline-foreground rounded-md border bg-transparent px-3 py-2 font-normal focus-visible:outline-2 focus-visible:outline-offset-2";

export function NoteForm() {
  const [state, formAction, pending] = useActionState(
    createNoteAction,
    initialState,
  );

  return (
    <form action={formAction} className="mb-8 grid gap-4">
      <label className="grid gap-1 text-sm font-semibold">
        Title
        <input
          name="title"
          required
          maxLength={NOTE_TITLE_MAX_LENGTH}
          defaultValue={state.values.title}
          className={fieldClass}
        />
        <FieldErrors messages={state.errors["title"]} />
      </label>
      <label className="grid gap-1 text-sm font-semibold">
        Content
        <textarea
          name="content"
          rows={4}
          maxLength={NOTE_CONTENT_MAX_LENGTH}
          defaultValue={state.values.content}
          className={fieldClass}
        />
        <FieldErrors messages={state.errors["content"]} />
      </label>
      <FieldErrors messages={state.errors["_form"]} />
      <button
        type="submit"
        disabled={pending}
        className="justify-self-start rounded-md bg-foreground px-4 py-2 font-medium text-background disabled:cursor-wait disabled:opacity-60"
      >
        {pending ? "Saving…" : "Add note"}
      </button>
    </form>
  );
}
