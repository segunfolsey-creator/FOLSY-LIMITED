'use client';

import Link from 'next/link';
import { useActionState, useState } from 'react';
import { BadgeCheck, Star } from 'lucide-react';
import { submitReview, type ReviewState } from '@/app/actions/reviews';
import { Button } from '@/components/ui/button';
import { Stars } from '@/components/ui/bits';
import { cn, formatDate } from '@/lib/format';

type Review = {
  id: string;
  rating: number;
  title: string;
  body: string;
  fit: string | null;
  verifiedPurchase: boolean;
  createdAt: string | Date;
  author: string;
};

export function Reviews({
  productId,
  slug,
  avg,
  count,
  reviews,
  distribution,
  fit,
  signedIn,
}: {
  productId: string;
  slug: string;
  avg: number;
  count: number;
  reviews: Review[];
  distribution: { stars: number; count: number }[];
  fit: Record<string, number>;
  signedIn: boolean;
}) {
  const [writing, setWriting] = useState(false);
  const [filter, setFilter] = useState<number | null>(null);
  const [shown, setShown] = useState(4);
  const fitTotal = Object.values(fit).reduce((a, b) => a + b, 0);
  const topFit = Object.entries(fit).sort((a, b) => b[1] - a[1])[0];
  const visible = reviews.filter((r) => !filter || r.rating === filter);

  return (
    <section id="reviews" className="scroll-mt-32" aria-labelledby="reviews-h">
      <h2 id="reviews-h" className="text-2xl font-bold font-semiwide">Reviews</h2>
      <div className="mt-6 grid gap-10 lg:grid-cols-[320px_1fr]">
        <div>
          {count > 0 ? (
            <>
              <div className="flex items-end gap-3">
                <span className="text-5xl font-extrabold font-wide tabular">{avg.toFixed(1)}</span>
                <div className="pb-1.5">
                  <Stars value={avg} size="md" />
                  <p className="mt-1 text-sm text-ink-soft">{count} {count === 1 ? 'review' : 'reviews'}</p>
                </div>
              </div>
              <ul className="mt-5 space-y-1.5">
                {distribution.map((d) => (
                  <li key={d.stars}>
                    <button
                      onClick={() => setFilter(filter === d.stars ? null : d.stars)}
                      disabled={!d.count}
                      aria-pressed={filter === d.stars}
                      className={cn('flex w-full items-center gap-3 rounded-xs px-1 py-0.5 text-sm disabled:opacity-40', filter === d.stars && 'bg-mist')}
                    >
                      <span className="w-9 tabular">{d.stars} ★</span>
                      <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-mist-deep">
                        <span className="block h-full rounded-full bg-ink" style={{ width: `${count ? (d.count / count) * 100 : 0}%` }} />
                      </span>
                      <span className="w-6 text-right text-ink-soft tabular">{d.count}</span>
                    </button>
                  </li>
                ))}
              </ul>
              {topFit && fitTotal > 0 && (
                <p className="mt-5 rounded-xs bg-mist px-3 py-2.5 text-sm">
                  <b>Fit:</b> {Math.round((topFit[1] / fitTotal) * 100)}% of reviewers say this item is {topFit[0].toLowerCase()}.
                </p>
              )}
            </>
          ) : (
            <p className="text-ink-soft">No reviews yet. Bought this? Tell other shoppers how it fits.</p>
          )}
          <div className="mt-6">
            {signedIn ? (
              <Button variant="outline" onClick={() => setWriting((w) => !w)} aria-expanded={writing}>
                {writing ? 'Close review form' : 'Write a review'}
              </Button>
            ) : (
              <Link href={`/login?next=/product/${slug}%23reviews`} className="link text-sm font-semibold">
                Sign in to write a review
              </Link>
            )}
          </div>
        </div>

        <div>
          {writing && <ReviewForm productId={productId} />}
          {filter && (
            <p className="mb-4 text-sm">
              Showing {filter}-star reviews.{' '}
              <button className="link font-semibold" onClick={() => setFilter(null)}>Show all</button>
            </p>
          )}
          <ul className="divide-y divide-line">
            {visible.slice(0, shown).map((r) => (
              <li key={r.id} className="py-6 first:pt-0">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <Stars value={r.rating} />
                  <h3 className="font-semibold">{r.title}</h3>
                </div>
                <p className="mt-2 max-w-prose text-sm leading-relaxed text-ink-soft">{r.body}</p>
                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-soft">
                  <span className="font-medium text-ink">{r.author}</span>
                  <span>{formatDate(r.createdAt)}</span>
                  {r.verifiedPurchase && (
                    <span className="flex items-center gap-1 text-ok">
                      <BadgeCheck className="size-3.5" /> Verified purchase
                    </span>
                  )}
                  {r.fit && <span>Fit: {r.fit}</span>}
                </div>
              </li>
            ))}
          </ul>
          {visible.length > shown && (
            <Button variant="subtle" className="mt-2" onClick={() => setShown((s) => s + 6)}>
              Show more reviews
            </Button>
          )}
        </div>
      </div>
    </section>
  );
}

function ReviewForm({ productId }: { productId: string }) {
  const [state, action, pending] = useActionState<ReviewState, FormData>(submitReview, null);
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  if (state?.ok)
    return (
      <p className="mb-8 rounded-xs bg-ok-wash p-4 text-sm text-ok" role="status">
        {state.message}
      </p>
    );
  const err = state?.errors ?? {};
  return (
    <form action={action} className="mb-10 space-y-4 rounded-xs border border-line p-5">
      <input type="hidden" name="productId" value={productId} />
      <input type="hidden" name="rating" value={rating || ''} />
      <fieldset>
        <legend className="label">Your rating</legend>
        <div className="flex gap-1" onMouseLeave={() => setHover(0)}>
          {[1, 2, 3, 4, 5].map((i) => (
            <button key={i} type="button" onClick={() => setRating(i)} onMouseEnter={() => setHover(i)} aria-label={`${i} star${i > 1 ? 's' : ''}`} aria-pressed={rating === i}>
              <Star className={cn('size-7', (hover || rating) >= i ? 'fill-danfo text-danfo-deep' : 'text-line')} strokeWidth={1.5} />
            </button>
          ))}
        </div>
        {err.rating && <p className="mt-1 text-sm text-sale">{err.rating}</p>}
      </fieldset>
      <div>
        <label className="label" htmlFor="rv-title">Headline</label>
        <input id="rv-title" name="title" className="field" maxLength={80} aria-invalid={Boolean(err.title)} placeholder="e.g. Perfect for Sunday service" />
        {err.title && <p className="mt-1 text-sm text-sale">{err.title}</p>}
      </div>
      <div>
        <label className="label" htmlFor="rv-body">Your review</label>
        <textarea id="rv-body" name="body" rows={4} className="field" maxLength={2000} aria-invalid={Boolean(err.body)} placeholder="How does it fit, feel and wash?" />
        {err.body && <p className="mt-1 text-sm text-sale">{err.body}</p>}
      </div>
      <fieldset>
        <legend className="label">How does it fit?</legend>
        <div className="flex flex-wrap gap-2">
          {['Runs small', 'True to size', 'Runs large'].map((f) => (
            <label key={f} className="cursor-pointer">
              <input type="radio" name="fit" value={f} className="peer sr-only" />
              <span className="block rounded-full border border-line px-3.5 py-1.5 text-sm peer-checked:border-ink peer-checked:bg-ink peer-checked:text-paper peer-focus-visible:ring-2 peer-focus-visible:ring-adire">
                {f}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      {state && !state.ok && !state.errors && <p className="text-sm text-sale" role="alert">{state.message}</p>}
      <Button type="submit" loading={pending}>Post review</Button>
    </form>
  );
}
