import Link from 'next/link';
import { desc, eq } from 'drizzle-orm';
import { db } from '@/db';
import { product, review, reviewStatus, user } from '@/db/schema';
import { Stars } from '@/components/ui/bits';
import { cn, formatDate } from '@/lib/format';
import { PageHeader, Panel } from '../ui';
import { ModerateButtons } from './moderate-buttons';

export const metadata = { title: 'Reviews' };

export default async function Reviews(props: PageProps<'/admin/reviews'>) {
  const sp = await props.searchParams;
  const status = typeof sp.status === 'string' && (reviewStatus.enumValues as readonly string[]).includes(sp.status) ? (sp.status as (typeof reviewStatus.enumValues)[number]) : 'pending';
  const rows = await db
    .select({ id: review.id, rating: review.rating, title: review.title, body: review.body, fit: review.fit, verified: review.verifiedPurchase, createdAt: review.createdAt, status: review.status, author: user.name, product: product.name, slug: product.slug })
    .from(review)
    .innerJoin(user, eq(user.id, review.userId))
    .innerJoin(product, eq(product.id, review.productId))
    .where(eq(review.status, status))
    .orderBy(desc(review.createdAt))
    .limit(100);
  return (
    <div>
      <PageHeader title="Reviews" />
      <div className="mb-4 flex flex-wrap gap-2">
        {reviewStatus.enumValues.map((s) => (
          <Link key={s} href={`/admin/reviews?status=${s}`} className={cn('rounded-full px-3 py-1.5 text-sm capitalize whitespace-nowrap', status === s ? 'bg-ink text-paper' : 'bg-paper hover:bg-mist-deep')}>{s}</Link>
        ))}
      </div>
      {rows.length === 0 ? (
        <Panel><p className="text-sm text-ink-soft">{status === 'pending' ? 'Nothing waiting. New reviews appear here before they go live.' : `No ${status} reviews.`}</p></Panel>
      ) : (
        <ul className="space-y-3">
          {rows.map((r) => (
            <li key={r.id}>
              <Panel>
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="max-w-2xl">
                    <Stars value={r.rating} />
                    <p className="mt-2 font-semibold">{r.title}</p>
                    <p className="mt-1 text-sm whitespace-pre-line text-ink-soft">{r.body}</p>
                    <p className="mt-3 text-xs text-ink-faint">
                      {r.author}, {formatDate(r.createdAt)}{r.verified && ', verified buyer'}{r.fit && `, fit: ${r.fit}`} on{' '}
                      <Link href={`/product/${r.slug}`} className="text-adire hover:underline">{r.product}</Link>
                    </p>
                  </div>
                  <div className="shrink-0">
                    <ModerateButtons id={r.id} status={r.status} />
                  </div>
                </div>
              </Panel>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
