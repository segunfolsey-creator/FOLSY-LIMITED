'use client';

import { useActionState } from 'react';
import { subscribe } from '@/app/actions/newsletter';

export function NewsletterForm() {
  const [state, action, pending] = useActionState(subscribe, null);
  if (state?.ok) return <p className="mt-3 text-sm text-danfo" role="status">{state.message}</p>;
  return (
    <form action={action} className="mt-3">
      <div className="flex gap-2">
        <label htmlFor="nl-email" className="sr-only">Email address</label>
        <input
          id="nl-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="you@example.com"
          className="h-11 min-w-0 flex-1 rounded-sm border border-white/20 bg-white/5 px-3.5 text-sm text-white placeholder:text-white/40 outline-none focus:border-danfo"
        />
        <button disabled={pending} className="h-11 rounded-sm bg-danfo px-5 text-sm font-bold text-night hover:bg-danfo-deep disabled:opacity-60">
          {pending ? 'Joining…' : 'Sign up'}
        </button>
      </div>
      {state && !state.ok && <p className="mt-2 text-sm text-[#ff9a8a]" role="alert">{state.message}</p>}
    </form>
  );
}
