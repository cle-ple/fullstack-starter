import { z } from "zod";

export const noteIdSchema = z.uuid();

export const noteSchema = z.object({
  id: noteIdSchema,
  title: z.string(),
  content: z.string(),
  createdAt: z.iso.datetime(),
});

export type Note = z.infer<typeof noteSchema>;

export const NOTE_TITLE_MAX_LENGTH = 200;
export const NOTE_CONTENT_MAX_LENGTH = 10_000;

export const createNoteSchema = z.object({
  title: z.string().trim().min(1).max(NOTE_TITLE_MAX_LENGTH),
  content: z.string().max(NOTE_CONTENT_MAX_LENGTH).default(""),
});

export type CreateNote = z.output<typeof createNoteSchema>;
