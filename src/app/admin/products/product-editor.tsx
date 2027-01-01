'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useActionState, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, Plus, Trash2, Upload } from 'lucide-react';
import { toast } from 'sonner';
import { cloudinarySignature, saveProduct, type ProductPayload } from '@/app/actions/admin-catalog';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/format';

type Variant = { id?: string; sku: string; size: string; color: string; colorHex: string; stock: number };
type Draft = Omit<ProductPayload, 'variants' | 'price' | 'compareAtPrice'> & { price: number | ''; compareAtPrice: number | null; variants: Variant[] };

const EMPTY: Draft = {
  name: '',
  slug: '',
  brand: 'FOLSY',
  categoryId: '',
  description: '',
  details: [],
  price: '',
  compareAtPrice: null,
  saleEndsAt: null,
  images: [],
  tags: [],
  status: 'draft',
  condition: 'new',
  featured: false,
  variants: [{ sku: '', size: 'M', color: 'Black', colorHex: '#111111', stock: 0 }],
};

export function ProductEditor({ categories, upload, initial }: { categories: { id: string; name: string }[]; upload: boolean; initial?: Draft }) {
  const [d, setD] = useState<Draft>(initial ?? { ...EMPTY, categoryId: categories[0]?.id ?? '' });
  const [state, action, pending] = useActionState(saveProduct, null);
  const [imageUrl, setImageUrl] = useState('');
  const [tagText, setTagText] = useState((d.tags ?? []).join(', '));
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const err = state?.errors ?? {};
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setD((s) => ({ ...s, [k]: v }));
  const setVariant = (i: number, patch: Partial<Variant>) => set('variants', d.variants.map((v, j) => (j === i ? { ...v, ...patch } : v)));
  const moveImage = (i: number, dir: -1 | 1) => {
    const next = [...d.images];
    [next[i], next[i + dir]] = [next[i + dir], next[i]];
    set('images', next);
  };

  const addImage = (url: string) => {
    if (!/^https:\/\//.test(url)) return toast.error('Paste a full https:// image URL.');
    set('images', [...d.images, { url, alt: d.name }]);
    setImageUrl('');
  };

  const uploadFile = async (file: File) => {
    setUploading(true);
    try {
      const sig = await cloudinarySignature();
      if (!sig) throw new Error('Uploads are not configured');
      const body = new FormData();
      body.append('file', file);
      body.append('api_key', sig.apiKey);
      body.append('timestamp', String(sig.timestamp));
      body.append('folder', sig.folder);
      body.append('signature', sig.signature);
      const res = await fetch(`https://api.cloudinary.com/v1_1/${sig.cloudName}/image/upload`, { method: 'POST', body });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error?.message ?? 'Upload failed');
      set('images', [...d.images, { url: json.secure_url, alt: d.name }]);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const payload = JSON.stringify({
    ...d,
    id: initial?.id,
    details: (d.details ?? []).map((x) => x.trim()).filter(Boolean),
    price: d.price === '' ? 0 : d.price,
    variants: d.variants.map((v, i) => ({ ...v, sku: v.sku || `${(d.slug || d.name).slice(0, 10).toUpperCase().replace(/[^A-Z0-9]/g, '')}-${i + 1}` })),
  });

  const errorFor = (k: string) => (err[k] ? <p className="mt-1 text-sm text-sale">{err[k]}</p> : null);
  const panel = 'rounded-sm border border-line bg-paper p-5';

  return (
    <form action={action} className="space-y-6">
      <input type="hidden" name="payload" value={payload} />
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link href="/admin/products" className="text-sm text-ink-soft hover:underline">Products</Link>
          <h1 className="text-2xl font-extrabold font-wide sm:text-3xl">{initial ? d.name || 'Edit product' : 'New product'}</h1>
        </div>
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center">
          {initial && d.status === 'active' && (
            <Link href={`/product/${d.slug}`} target="_blank" className="text-center text-sm font-semibold text-adire hover:underline sm:text-left">View in store</Link>
          )}
          <Button type="submit" loading={pending} className="h-11 w-full sm:h-10 sm:w-auto">{initial ? 'Save changes' : 'Create product'}</Button>
        </div>
      </div>
      {state && (
        <p className={cn('rounded-xs p-3 text-sm', state.ok ? 'bg-ok-wash text-ok' : 'bg-sale/10 text-sale')} role="status">{state.message}</p>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          <section className={panel}>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="label" htmlFor="pe-name">Name</label>
                <input id="pe-name" className="field" value={d.name} onChange={(e) => set('name', e.target.value)} aria-invalid={Boolean(err.name)} />
                {errorFor('name')}
              </div>
              <div>
                <label className="label" htmlFor="pe-brand">Brand</label>
                <input id="pe-brand" className="field" value={d.brand} onChange={(e) => set('brand', e.target.value)} />
                {errorFor('brand')}
              </div>
              <div>
                <label className="label" htmlFor="pe-slug">URL slug</label>
                <input id="pe-slug" className="field" value={d.slug} placeholder="Generated from the name" onChange={(e) => set('slug', e.target.value)} />
                {errorFor('slug')}
              </div>
              <div className="sm:col-span-2">
                <label className="label" htmlFor="pe-desc">Description</label>
                <textarea id="pe-desc" rows={4} className="field" value={d.description} onChange={(e) => set('description', e.target.value)} />
              </div>
              <div className="sm:col-span-2">
                <label className="label" htmlFor="pe-details">Fabric and care (one per line)</label>
                <textarea id="pe-details" rows={3} className="field" value={(d.details ?? []).join('\n')} onChange={(e) => set('details', e.target.value.split('\n'))} onBlur={() => set('details', (d.details ?? []).map((x) => x.trim()).filter(Boolean))} />
              </div>
            </div>
          </section>

          <section className={panel} aria-labelledby="pe-img-h">
            <h2 id="pe-img-h" className="font-bold">Images</h2>
            <p className="mt-1 text-sm text-ink-soft">The first image is the main photo; the second shows on hover. Portrait 4:5 works best.</p>
            {d.images.length > 0 && (
              <ul className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-5">
                {d.images.map((img, i) => (
                  <li key={img.url + i} className="group relative">
                    <span className="relative block aspect-[4/5] overflow-hidden rounded-xs bg-mist">
                      <Image src={img.url} alt={img.alt ?? ''} fill sizes="120px" className="object-cover" />
                    </span>
                    {i === 0 && <span className="absolute top-1.5 left-1.5 rounded-full bg-ink px-2 py-0.5 text-2xs font-semibold text-paper">Main</span>}
                    <div className="mt-1 flex justify-center gap-1">
                      <button type="button" disabled={i === 0} onClick={() => moveImage(i, -1)} className="grid size-7 place-items-center rounded-xs hover:bg-mist disabled:opacity-30" aria-label="Move earlier"><ArrowUp className="size-3.5 -rotate-90" /></button>
                      <button type="button" disabled={i === d.images.length - 1} onClick={() => moveImage(i, 1)} className="grid size-7 place-items-center rounded-xs hover:bg-mist disabled:opacity-30" aria-label="Move later"><ArrowDown className="size-3.5 -rotate-90" /></button>
                      <button type="button" onClick={() => set('images', d.images.filter((_, j) => j !== i))} className="grid size-7 place-items-center rounded-xs text-sale hover:bg-sale/10" aria-label="Remove image"><Trash2 className="size-3.5" /></button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-4 flex flex-wrap gap-2">
              <label htmlFor="pe-imgurl" className="sr-only">Image URL</label>
              <input id="pe-imgurl" className="field h-10 min-w-0 flex-1 text-sm" placeholder="Paste an image URL (Unsplash or Cloudinary)" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addImage(imageUrl))} />
              <Button type="button" variant="outline" size="sm" className="h-10" onClick={() => addImage(imageUrl)}>Add URL</Button>
              {upload && (
                <>
                  <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => e.target.files?.[0] && uploadFile(e.target.files[0])} />
                  <Button type="button" variant="ink" size="sm" className="h-10" loading={uploading} onClick={() => fileRef.current?.click()}>
                    <Upload className="size-4" /> Upload
                  </Button>
                </>
              )}
            </div>
            {errorFor('images')}
          </section>

          <section className={panel} aria-labelledby="pe-var-h">
            <div className="flex items-center justify-between">
              <h2 id="pe-var-h" className="font-bold">Sizes, colours and stock</h2>
              <Button type="button" variant="ghost" size="sm" onClick={() => set('variants', [...d.variants, { ...d.variants[d.variants.length - 1], id: undefined, sku: '', stock: 0 }])}>
                <Plus className="size-4" /> Add variant
              </Button>
            </div>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[620px] text-sm">
                <thead>
                  <tr className="text-left text-xs text-ink-soft">
                    <th className="pb-2 font-semibold">Size</th><th className="pb-2 font-semibold">Colour</th><th className="pb-2 font-semibold">Swatch</th><th className="pb-2 font-semibold">SKU</th><th className="pb-2 font-semibold">Stock</th><th />
                  </tr>
                </thead>
                <tbody>
                  {d.variants.map((v, i) => (
                    <tr key={v.id ?? `new-${i}`}>
                      <td className="py-1 pr-2"><input aria-label="Size" className="field h-9 w-20 text-sm" value={v.size} onChange={(e) => setVariant(i, { size: e.target.value })} /></td>
                      <td className="py-1 pr-2"><input aria-label="Colour" className="field h-9 text-sm" value={v.color} onChange={(e) => setVariant(i, { color: e.target.value })} /></td>
                      <td className="py-1 pr-2"><input aria-label="Swatch colour" type="color" className="h-9 w-12 cursor-pointer rounded-xs border border-line" value={v.colorHex} onChange={(e) => setVariant(i, { colorHex: e.target.value })} /></td>
                      <td className="py-1 pr-2"><input aria-label="SKU" className="field h-9 text-sm" value={v.sku} placeholder="Auto" onChange={(e) => setVariant(i, { sku: e.target.value.toUpperCase() })} /></td>
                      <td className="py-1 pr-2"><input aria-label="Stock" type="number" min={0} className={cn('field h-9 w-24 text-sm tabular', v.stock === 0 && 'text-sale')} value={v.stock} onChange={(e) => setVariant(i, { stock: Math.max(0, Number(e.target.value)) })} /></td>
                      <td className="py-1">
                        <button type="button" disabled={d.variants.length === 1} onClick={() => set('variants', d.variants.filter((_, j) => j !== i))} className="grid size-9 place-items-center rounded-xs text-ink-soft hover:bg-sale/10 hover:text-sale disabled:opacity-30" aria-label="Remove variant">
                          <Trash2 className="size-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-xs text-ink-soft">Customers who asked to be notified get an email when a sold-out variant is restocked.</p>
            {errorFor('variants')}
          </section>
        </div>

        <div className="space-y-6">
          <section className={panel}>
            <label className="label" htmlFor="pe-status">Status</label>
            <select id="pe-status" className="field" value={d.status} onChange={(e) => set('status', e.target.value as Draft['status'])}>
              <option value="active">Active, visible in store</option>
              <option value="draft">Draft, hidden</option>
              <option value="archived">Archived</option>
            </select>
            <label className="label mt-4" htmlFor="pe-condition">Condition</label>
            <select id="pe-condition" className="field" value={d.condition} onChange={(e) => set('condition', e.target.value as 'new' | 'uk_used')}>
              <option value="new">New</option>
              <option value="uk_used">UK Used</option>
            </select>
            <label className="mt-4 flex items-center gap-2.5 text-sm">
              <input type="checkbox" checked={d.featured} onChange={(e) => set('featured', e.target.checked)} className="size-4 accent-[var(--color-adire)]" /> Feature on the home page
            </label>
          </section>
          <section className={panel}>
            <h2 className="mb-4 font-bold">Pricing</h2>
            <div className="space-y-4">
              <div>
                <label className="label" htmlFor="pe-price">Price (₦)</label>
                <input id="pe-price" type="number" min={0} className="field tabular" value={d.price} onChange={(e) => set('price', e.target.value === '' ? '' : Number(e.target.value))} aria-invalid={Boolean(err.price)} />
                {errorFor('price')}
              </div>
              <div>
                <label className="label" htmlFor="pe-was">Was price (₦, optional)</label>
                <input id="pe-was" type="number" min={0} className="field tabular" value={d.compareAtPrice ?? ''} onChange={(e) => set('compareAtPrice', e.target.value ? Number(e.target.value) : null)} aria-invalid={Boolean(err.compareAtPrice)} />
                {errorFor('compareAtPrice')}
              </div>
              <div>
                <label className="label" htmlFor="pe-ends">Flash deal ends (optional)</label>
                <input id="pe-ends" type="datetime-local" className="field" value={d.saleEndsAt ?? ''} onChange={(e) => set('saleEndsAt', e.target.value || null)} />
                <p className="mt-1 text-xs text-ink-soft">With a was price and an end time, the item shows in Flash deals with a countdown.</p>
              </div>
            </div>
          </section>
          <section className={panel}>
            <label className="label" htmlFor="pe-cat">Category</label>
            <select id="pe-cat" className="field" value={d.categoryId} onChange={(e) => set('categoryId', e.target.value)}>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <label className="label mt-4" htmlFor="pe-tags">Tags (comma separated)</label>
            <input id="pe-tags" className="field" value={tagText} onChange={(e) => { setTagText(e.target.value); set('tags', e.target.value.split(',').map((t) => t.trim()).filter(Boolean)); }} placeholder="linen, ankara, workwear" />
            <p className="mt-1 text-xs text-ink-soft">Tags help search find this product.</p>
          </section>
        </div>
      </div>
    </form>
  );
}
