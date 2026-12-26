import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ListingPage } from '@/components/listing/listing-page';
import { getCategories } from '@/server/catalog';

export async function generateMetadata(
  props: PageProps<'/shop/[category]'>,
): Promise<Metadata> {
  const { category } = await props.params;
  const categories = await getCategories();
  const cat = categories.find((c) => c.slug === category);
  if (!cat) return { title: 'Category not found' };
  return {
    title: `${cat.name} | FOLSY Nigeria`,
    description: `Shop ${cat.name} for women, men and kids at FOLSY. Fast delivery to Lagos and all 36 states in Nigeria.`,
    alternates: { canonical: `/shop/${cat.slug}` },
  };
}

export default async function CategoryPage(props: PageProps<'/shop/[category]'>) {
  const [{ category }, sp] = await Promise.all([props.params, props.searchParams]);
  const categories = await getCategories();
  const cat = categories.find((c) => c.slug === category);
  if (!cat) notFound();

  return (
    <ListingPage
      title={cat.name}
      intro={cat.description ?? undefined}
      base={{ category: cat.slug }}
      searchParams={sp}
      crumbs={[
        { href: '/', label: 'Home' },
        { href: '/shop', label: 'Shop' },
      ]}
    />
  );
}
