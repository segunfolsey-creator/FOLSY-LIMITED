import type { Metadata } from 'next';
import Link from 'next/link';
import { ProsePage } from '@/components/layout/prose-page';
import { siteConfig } from '@/lib/config';
import { formatNaira } from '@/lib/format';
import { FREE_SHIPPING_THRESHOLD } from '@/lib/shipping';

export const metadata: Metadata = { title: 'Help, delivery and returns', description: 'Delivery fees and times, returns, sizing and how to reach FOLSEY.' };

export default function HelpPage() {
  const wa = siteConfig.whatsapp.replace(/\D/g, '');
  return (
    <ProsePage title="Help" intro="Delivery, returns, sizing and how to reach us.">
      <h2 id="delivery">Delivery</h2>
      <table>
        <thead><tr><th>Option</th><th>Lagos</th><th>Other states</th><th>Arrives</th></tr></thead>
        <tbody>
          <tr><td>Standard</td><td>{formatNaira(2500)}</td><td>{formatNaira(4500)}</td><td>1–2 working days in Lagos, 3–5 elsewhere</td></tr>
          <tr><td>Express</td><td>{formatNaira(5000)}</td><td>{formatNaira(8500)}</td><td>Next day in Lagos if ordered by 2 pm, 1–2 days elsewhere</td></tr>
          <tr><td>Store pickup</td><td colSpan={2}>Free</td><td>Ready in 3 hours at Admiralty Way, Lekki Phase 1</td></tr>
        </tbody>
      </table>
      <p>Standard delivery is free on orders of <strong>{formatNaira(FREE_SHIPPING_THRESHOLD)}</strong> or more after discounts. You get an email at every step, and you can <Link href="/track">track any order</Link> with its number.</p>

      <h2 id="payment">Payment</h2>
      <p>Pay online by card, bank transfer or USSD through Flutterwave, or choose <strong>pay on delivery</strong> and pay the rider by transfer, card or cash. Online payments are confirmed with Flutterwave before your order is packed.</p>

      <h2 id="returns">Returns and exchanges</h2>
      <ul>
        <li>Return unworn items with tags attached within <strong>14 days</strong> of delivery.</li>
        <li>Exchanges for a different size are free in Lagos; we’ll arrange pickup.</li>
        <li>Refunds go back to your original payment method within 5 working days of us receiving the item. Pay-on-delivery orders are refunded by bank transfer.</li>
        <li>Underwear, swimwear and pierced jewellery can’t be returned for hygiene reasons.</li>
      </ul>
      <p>To start a return, contact us with your order number.</p>

      <h2 id="sizes">Size guide</h2>
      <p>Measurements are body measurements in centimetres. Each product page also has its own size chart.</p>
      <table>
        <thead><tr><th>Size</th><th>UK</th><th>Bust / chest</th><th>Waist</th><th>Hip</th></tr></thead>
        <tbody>
          <tr><td>XS</td><td>6</td><td>80–84</td><td>62–66</td><td>88–92</td></tr>
          <tr><td>S</td><td>8–10</td><td>85–90</td><td>67–72</td><td>93–98</td></tr>
          <tr><td>M</td><td>12</td><td>91–96</td><td>73–78</td><td>99–104</td></tr>
          <tr><td>L</td><td>14</td><td>97–103</td><td>79–85</td><td>105–111</td></tr>
          <tr><td>XL</td><td>16</td><td>104–110</td><td>86–93</td><td>112–118</td></tr>
          <tr><td>XXL</td><td>18</td><td>111–118</td><td>94–102</td><td>119–126</td></tr>
        </tbody>
      </table>

      <h2 id="contact">Contact us</h2>
      <p>
        Email <a href={`mailto:${siteConfig.supportEmail}`}>{siteConfig.supportEmail}</a>
        {wa && <> or message us on <a href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer">WhatsApp</a></>}. We reply within a few hours, Monday to Saturday, 9 am to 6 pm.
      </p>
    </ProsePage>
  );
}
