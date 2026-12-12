import type { Metadata } from 'next';
import Image from 'next/image';
import { ButtonLink } from '@/components/ui/button';

export const metadata: Metadata = { title: 'About us', description: 'FOLSEY is a Lagos fashion store shipping clothing, shoes and accessories to every state in Nigeria.' };

export default function AboutPage() {
  return (
    <div className="container-x pt-10">
      <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
        <div>
          <h1 className="text-5xl font-extrabold font-wide sm:text-6xl">Made for how Lagos dresses</h1>
          <div className="mt-6 max-w-xl space-y-4 text-lg leading-relaxed text-ink-soft">
            <p>FOLSEY started with a simple frustration: good clothes in Nigeria were either imported at silly prices or impossible to return. We fixed both.</p>
            <p>We pick pieces that handle the heat, the traffic and the owambe. Then we price them fairly, deliver them fast, and take them back without a fight if they don’t fit.</p>
          </div>
          <ButtonLink href="/shop?sort=newest" size="lg" className="mt-8">See what’s new</ButtonLink>
        </div>
        <div className="relative aspect-[4/5] overflow-hidden rounded-xs bg-mist">
          <Image src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1200&h=1500&q=80" alt="Inside a clothing store with rails of shirts" fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
        </div>
      </div>
      <dl className="mt-20 grid gap-px overflow-hidden rounded-xs bg-line sm:grid-cols-3">
        {[
          ['37', 'States and the FCT we deliver to'],
          ['14 days', 'To return anything that isn’t right'],
          ['Next day', 'Express delivery inside Lagos'],
        ].map(([n, l]) => (
          <div key={l} className="bg-paper p-8">
            <dt className="sr-only">{l}</dt>
            <dd className="text-4xl font-extrabold font-wide">{n}</dd>
            <dd className="mt-2 text-ink-soft">{l}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
