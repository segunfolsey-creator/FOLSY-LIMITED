import type { Metadata } from 'next';
import Link from 'next/link';
import { ProsePage } from '@/components/layout/prose-page';
import { siteConfig } from '@/lib/config';

export const metadata: Metadata = { title: 'Terms of sale' };

// Starting text written for this store. Have it reviewed by a lawyer before launch.
export default function TermsPage() {
  return (
    <ProsePage title="Terms of sale" updated="December 2026" intro={`These terms apply when you buy from ${siteConfig.legalName} at ${siteConfig.url.replace(/^https?:\/\//, '')}.`}>
      <h2>Orders</h2>
      <p>Your order is confirmed when you receive a confirmation email. We may cancel an order if an item is out of stock or a price was shown incorrectly; you’ll get a full refund if you already paid.</p>
      <h2>Prices and payment</h2>
      <p>Prices are in Naira and include VAT. Delivery fees are shown at checkout before you pay. Unpaid online orders are cancelled after 24 hours.</p>
      <h2>Delivery</h2>
      <p>Delivery times are estimates. Someone must be available to receive the order; riders will call before arriving. See <Link href="/help#delivery">delivery options</Link>.</p>
      <h2>Returns and refunds</h2>
      <p>You can return eligible items within 14 days of delivery. The full policy is on our <Link href="/help#returns">help page</Link>.</p>
      <h2>Reviews</h2>
      <p>Reviews must be your own honest experience. We moderate reviews before publishing and may remove ones that are abusive or unrelated to the product.</p>
      <h2>Contact</h2>
      <p>Questions about these terms: <a href={`mailto:${siteConfig.supportEmail}`}>{siteConfig.supportEmail}</a>.</p>
    </ProsePage>
  );
}
