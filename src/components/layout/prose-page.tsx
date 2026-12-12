/** Shared layout for policy and information pages. Keep copy short and scannable. */
export function ProsePage({ title, intro, updated, children }: { title: string; intro?: string; updated?: string; children: React.ReactNode }) {
  return (
    <div className="container-x max-w-3xl pt-10">
      <h1 className="text-4xl font-extrabold font-wide sm:text-5xl">{title}</h1>
      {intro && <p className="mt-4 text-lg text-ink-soft">{intro}</p>}
      {updated && <p className="mt-2 text-sm text-ink-faint">Last updated {updated}</p>}
      <div className="prose-folsey mt-10">{children}</div>
    </div>
  );
}
