"use client";

import { useEffect } from "react";

export default function ErrorPage({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="text-2xl font-bold">Something went wrong</h1>
      <p className="mt-2 text-foreground/60">
        The notes could not be loaded. Please try again.
      </p>
      <button
        type="button"
        onClick={() => {
          retry();
        }}
        className="mt-4 rounded-md bg-foreground px-4 py-2 font-medium text-background"
      >
        Try again
      </button>
    </main>
  );
}
