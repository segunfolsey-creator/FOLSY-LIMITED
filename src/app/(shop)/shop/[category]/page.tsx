import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ListingPage } from '@/components/listing/listing-page';
import { getCategories } from '@/server/catalog';

async function findCategory(slug: string) {
  return (await getCategories()).find((c) => c.slug === slug);
}

export async function generateMetadata(props: PageProps<'/shop/[category]'>): Promise<Metadata> {
  const { category } = await props.params;
  const c = await findCategory(category);
  if (!c) return { title: 'Not found' };
  return {
    title: c.slug === 'women' || c.slug === 'men' ? `${c.name}’s clothing` : c.slug === 'kids' ? 'Kids’ clothing' : c.name,
    description: `${c.description} Delivered across Nigeria with pay on delivery.`,
    alternates: { canonical: `/shop/${c.slug}` },
  };
}

export default async function CategoryPage(props: PageProps<'/shop/[category]'>) {
  const [{ category }, sp] = await Promise.all([props.params, props.searchParams]);
  const c = await findCategory(category);
  if (!c) notFound();
  return (
    <ListingPage
      title={c.name}
      intro={c.description ?? undefined}
      base={{ category: c.slug }}
      searchParams={sp}
      crumbs={[{ href: '/', label: 'Home' }, { href: '/shop', label: 'Shop' }]}
    />
  );
}
