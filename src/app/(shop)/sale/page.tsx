import type { Metadata } from 'next';
import { ListingPage } from '@/components/listing/listing-page';

export const metadata: Metadata = {
  title: 'Sale',
  description: 'Markdowns and flash deals on dresses, tailoring, shoes and bags.',
  alternates: { canonical: '/sale' },
};

export default async function SalePage(props: PageProps<'/sale'>) {
  return (
    <ListingPage
      title="Sale"
      intro="Markdowns across the store, plus flash deals that end when the timer runs out."
      base={{ onSale: true }}
      searchParams={await props.searchParams}
      crumbs={[{ href: '/', label: 'Home' }]}
    />
  );
}
