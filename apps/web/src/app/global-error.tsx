"use client";

// Replaces the root layout, so the global stylesheet is not available here.
export default function GlobalError({ retry }: { retry: () => void }) {
  return (
    <html lang="en">
      <body
        style={{
          fontFamily: "system-ui, sans-serif",
          margin: "2rem auto",
          maxWidth: "40rem",
          padding: "0 1rem",
        }}
      >
        <h1>Something went wrong</h1>
        <p>An unexpected error occurred.</p>
        <button
          type="button"
          onClick={() => {
            retry();
          }}
        >
          Try again
        </button>
      </body>
    </html>
  );
}
