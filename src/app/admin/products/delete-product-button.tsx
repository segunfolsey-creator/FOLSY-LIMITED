'use client';

import { useRouter } from 'next/navigation';
import { Trash2 } from 'lucide-react';
import { deleteProduct } from '@/app/actions/admin-catalog';

export function DeleteProductButton({ id }: { id: string }) {
  const router = useRouter();
  async function handleDelete() {
    if (!window.confirm('Delete this product? This cannot be undone.')) return;
    const res = await deleteProduct(id);
    if (res.ok) router.refresh();
    else alert(res.message);
  }
  return (
    <button
      type="button"
      onClick={handleDelete}
      aria-label="Delete product"
      className="grid size-8 place-items-center rounded-sm text-sale hover:bg-sale/10"
    >
      <Trash2 className="size-4" />
    </button>
  );
}
