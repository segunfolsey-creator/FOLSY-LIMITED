'use client';

import { useRouter } from 'next/navigation';
import { Trash2 } from 'lucide-react';
import { deleteProduct } from '@/app/actions/admin-catalog';

export function DeleteProductButton({ id }: { id: string }) {
  const router = useRouter();
  async function handleDelete() {
    if (!window.confirm('Delete this product? This cannot be undone.')) return;
    const res = await deleteProduct(id);
    if (res.ok) router.push('/admin/products');
    else alert(res.message);
  }
  return (
    <button
      type="button"
      onClick={handleDelete}
      className="flex items-center gap-2 rounded-sm border border-sale px-3 py-2 text-sm font-medium text-sale hover:bg-sale/10"
    >
      <Trash2 className="size-4" /> Delete product
    </button>
  );
}
