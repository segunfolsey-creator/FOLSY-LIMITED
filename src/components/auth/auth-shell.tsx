import Image from 'next/image';

/** Split layout for sign-in pages: form on the left, a quiet editorial image on the right. */
export function AuthShell({ title, intro, children }: { title: string; intro?: string; children: React.ReactNode }) {
  return (
    <div className="container-x grid min-h-[70vh] gap-12 pt-10 lg:grid-cols-2 lg:pt-14">
      <div className="mx-auto w-full max-w-md">
        <h1 className="text-4xl font-extrabold font-wide">{title}</h1>
        {intro && <p className="mt-3 text-ink-soft">{intro}</p>}
        <div className="mt-8">{children}</div>
      </div>
      <div className="relative hidden overflow-hidden rounded-xs bg-mist lg:block">
        <Image
          src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1200&h=1400&q=80"
          alt="A rail of neatly hung shirts and knits"
          fill
          sizes="50vw"
          className="object-cover"
        />
      </div>
    </div>
  );
}
