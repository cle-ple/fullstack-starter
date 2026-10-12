import { listNotes } from "@/server/notes-api";

import { DeleteNoteForm } from "./delete-note-form";

export async function NotesList() {
  const notes = await listNotes();

  if (notes.length === 0) {
    return <p className="text-foreground/60">No notes yet.</p>;
  }

  return (
    <ul className="grid gap-4">
      {notes.map((note) => (
        <li
          key={note.id}
          className="rounded-lg border border-foreground/15 p-4"
        >
          <div className="flex items-start justify-between gap-4">
            <h2 className="text-lg font-semibold">{note.title}</h2>
            <DeleteNoteForm id={note.id} title={note.title} />
          </div>
          {note.content && (
            <p className="mt-1 whitespace-pre-wrap">{note.content}</p>
          )}
          <time
            dateTime={note.createdAt}
            className="mt-2 block text-sm text-foreground/60"
          >
            {new Date(note.createdAt).toLocaleString("en")}
          </time>
        </li>
      ))}
    </ul>
  );
}
