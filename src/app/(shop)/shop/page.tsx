import type { Metadata } from 'next';
import { ListingPage } from '@/components/listing/listing-page';

export async function generateMetadata(props: PageProps<'/shop'>): Promise<Metadata> {
  const sp = await props.searchParams;
  const q = typeof sp.q === 'string' ? sp.q : undefined;
  return q
    ? { title: `Search results for “${q}”`, robots: { index: false } }
    : { title: 'Shop all', description: 'Browse every piece at FOLSEY: women, men, shoes, bags, accessories and kids.', alternates: { canonical: '/shop' } };
}

export default async function ShopPage(props: PageProps<'/shop'>) {
  const sp = await props.searchParams;
  const q = typeof sp.q === 'string' ? sp.q.trim() : '';
  const brand = typeof sp.brand === 'string' && !sp.brand.includes(',') ? sp.brand : '';
  const sort = typeof sp.sort === 'string' ? sp.sort : '';
  const title = q ? `“${q}”` : brand ? brand : sort === 'newest' ? 'New in' : 'Shop all';
  return (
    <ListingPage
      title={title}
      intro={q ? 'Search results' : sort === 'newest' ? 'The latest arrivals, added every week.' : undefined}
      base={{}}
      searchParams={sp}
      crumbs={[{ href: '/', label: 'Home' }]}
    />
  );
}
