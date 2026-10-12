import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="text-2xl font-bold">Page not found</h1>
      <p className="mt-2 text-foreground/60">
        The page you are looking for does not exist.
      </p>
      <Link href="/" className="mt-4 inline-block underline">
        Back to notes
      </Link>
    </main>
  );
}
