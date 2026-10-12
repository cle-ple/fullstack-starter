import { Suspense } from "react";

import { NoteForm } from "./_components/note-form";
import { NotesList } from "./_components/notes-list";

export default function Home() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="mb-6 text-3xl font-bold tracking-tight">Notes</h1>
      <NoteForm />
      <Suspense fallback={<p className="text-foreground/60">Loading notes…</p>}>
        <NotesList />
      </Suspense>
    </main>
  );
}
