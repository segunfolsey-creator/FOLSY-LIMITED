import Link from 'next/link';

/** Fallback for URLs outside every route group. In-shop 404s use (shop)/not-found.tsx with the full header. */
export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center p-6 text-center">
      <div>
        <p className="text-8xl font-extrabold font-wide text-adire">404</p>
        <h1 className="mt-4 text-3xl font-bold font-semiwide">This page doesn’t exist</h1>
        <Link href="/" className="mt-8 inline-flex h-12 items-center rounded-sm bg-adire px-6 font-semibold text-white">Go to the shop</Link>
      </div>
    </main>
  );
}
