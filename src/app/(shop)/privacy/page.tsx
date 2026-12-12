import type { Metadata } from 'next';
import { ProsePage } from '@/components/layout/prose-page';
import { siteConfig } from '@/lib/config';

export const metadata: Metadata = { title: 'Privacy policy' };

// Starting text written for this store. Have it reviewed against the Nigeria Data Protection Act 2023 before launch.
export default function PrivacyPage() {
  return (
    <ProsePage title="Privacy policy" updated="December 2026" intro={`How ${siteConfig.legalName} collects and uses your information.`}>
      <h2>What we collect</h2>
      <ul>
        <li><strong>Account details:</strong> your name, email, phone number and, if you sign in with Google, your Google profile name and photo.</li>
        <li><strong>Order details:</strong> delivery addresses, items bought and payment status. Card details are handled by Flutterwave and never reach our servers.</li>
        <li><strong>Shopping activity:</strong> your bag and wishlist, kept with a cookie so they survive between visits.</li>
      </ul>
      <h2>How we use it</h2>
      <p>To deliver orders, send receipts and delivery updates, handle returns, prevent fraud and, if you subscribe, send our newsletter. We don’t sell your data.</p>
      <h2>Who we share it with</h2>
      <p>Only the services needed to run the store: our delivery partners (name, phone and address), Flutterwave (payments), our email provider, and our hosting and database providers.</p>
      <h2>Cookies</h2>
      <p>We use essential cookies only: one to keep you signed in and one to remember your bag. There are no advertising cookies.</p>
      <h2>Your rights</h2>
      <p>You can view and update your details in your account, delete your account from Profile &amp; security, unsubscribe from emails at any time, or ask us for a copy of your data at <a href={`mailto:${siteConfig.supportEmail}`}>{siteConfig.supportEmail}</a>.</p>
      <h2>How long we keep it</h2>
      <p>Account data is kept until you delete your account. Order records are kept for six years for tax purposes.</p>
    </ProsePage>
  );
}
