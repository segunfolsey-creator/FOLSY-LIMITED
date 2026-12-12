import type { Metadata } from 'next';
import { TrackForm } from './track-form';

export const metadata: Metadata = { title: 'Track an order' };

export default function TrackPage() {
  return (
    <div className="container-x max-w-xl pt-12">
      <h1 className="text-4xl font-extrabold font-wide">Track an order</h1>
      <p className="mt-3 text-ink-soft">Use the order number from your confirmation email. Signed in? Your orders are all in your account.</p>
      <TrackForm />
    </div>
  );
}
