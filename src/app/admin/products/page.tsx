import Image from 'next/image';
import Link from 'next/link';
import { and, desc, eq, ilike, or, sql, type SQL } from 'drizzle-orm';
import { db } from '@/db';
import { category, product, productStatus, productVariant } from '@/db/schema';
import { ButtonLink } from '@/components/ui/button';
import { cn, formatNaira } from '@/lib/format';
import { PageHeader, td, th } from '../ui';
import { DeleteProductButton } from './delete-product-button';

export const metadata = { title: 'Products' };

export default async function AdminProducts(props: PageProps<'/admin/products'>) {
  const sp = await props.searchParams;
  const q = typeof sp.q === 'string' ? sp.q.trim() : '';
  const status = typeof sp.status === 'string' && (productStatus.enumValues as readonly string[]).includes(sp.status) ? (sp.status as (typeof productStatus.enumValues)[number]) : undefined;
  const conds: SQL[] = [];
  if (q) conds.push(or(ilike(product.name, `%${q}%`), ilike(product.brand, `%${q}%`))!);
  if (status) conds.push(eq(product.status, status));
  const rows = await db
    .select({
      id: product.id,
      name: product.name,
      brand: product.brand,
      price: product.price,
      compareAtPrice: product.compareAtPrice,
      status: product.status,
      condition: product.condition,
      images: product.images,
      category: category.name,
      sold: product.soldCount,
      stock: sql<number>`(SELECT COALESCE(SUM(${productVariant.stock}), 0)::int FROM ${productVariant} WHERE ${productVariant.productId} = "product"."id")`,
      variants: sql<number>`(SELECT COUNT(*)::int FROM ${productVariant} WHERE ${productVariant.productId} = "product"."id")`,
    })
    .from(product)
    .innerJoin(category, eq(category.id, product.categoryId))
    .where(conds.length ? and(...conds) : undefined)
    .orderBy(desc(product.createdAt));

  return (
    <div>
      <PageHeader title="Products">
        <ButtonLink href="/admin/products/new">Add product</ButtonLink>
      </PageHeader>
      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-2">
          {[undefined, ...productStatus.enumValues].map((s) => (
            <Link key={s ?? 'all'} href={s ? `/admin/products?status=${s}` : '/admin/products'} className={cn('rounded-full px-3 py-1.5 text-sm capitalize', status === s ? 'bg-ink text-paper' : 'bg-paper hover:bg-mist-deep')}>
              {s ?? 'All'}
            </Link>
          ))}
        </div>
        <form className="sm:ml-auto">
          <label htmlFor="pq" className="sr-only">Search products</label>
          <input id="pq" name="q" defaultValue={q} placeholder="Search name or brand" className="field h-9 w-full text-sm sm:w-64" />
        </form>
      </div>
      <div className="mb-4 overflow-x-auto rounded-sm border border-line bg-paper shadow-sm">
        <div className="text-xs text-ink-faint px-3 py-2 border-b border-line sm:hidden">Swipe to see more →</div>
        <table className="w-full min-w-[760px] text-sm">
          <thead className="border-b border-line">
            <tr><th className={th}>Product</th><th className={th}>Category</th><th className={th}>Status</th><th className={cn(th, 'text-right')}>Stock</th><th className={cn(th, 'text-right')}>Sold</th><th className={cn(th, 'text-right')}>Price</th><th className={th}></th></tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((p) => (
              <tr key={p.id} className="hover:bg-mist/60">
                <td className={td}>
                  <Link href={`/admin/products/${p.id}`} className="flex items-center gap-3">
                    <span className="relative aspect-[4/5] w-10 shrink-0 overflow-hidden rounded-xs bg-mist">{p.images[0] && <Image src={p.images[0].url} alt="" fill sizes="40px" className="object-cover" />}</span>
                    <span>
                      <span className="font-semibold hover:underline">{p.name}</span>
                      {p.condition === 'uk_used' && <span className="ml-2 rounded-full bg-danfo/25 px-2 py-0.5 text-2xs font-semibold text-night">UK Used</span>}
                      <br />
                      <span className="text-xs text-ink-soft">{p.brand}</span>
                    </span>
                  </Link>
                </td>
                <td className={td}>{p.category}</td>
                <td className={td}><span className={cn('rounded-full px-2 py-0.5 text-xs font-semibold capitalize', p.status === 'active' ? 'bg-ok-wash text-ok' : 'bg-mist-deep text-ink-soft')}>{p.status}</span></td>
                <td className={cn(td, 'text-right tabular', p.stock === 0 && 'font-semibold text-sale')}>{p.stock} <span className="text-xs text-ink-faint">/ {p.variants} var.</span></td>
                <td className={cn(td, 'text-right tabular')}>{p.sold}</td>
                <td className={cn(td, 'text-right tabular')}>{formatNaira(p.price)}{p.compareAtPrice && <><br /><s className="text-xs text-ink-faint">{formatNaira(p.compareAtPrice)}</s></>}</td>
                <td className={td}><DeleteProductButton id={p.id} /></td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan={6} className="px-4 py-10 text-center text-ink-soft">No products match.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
