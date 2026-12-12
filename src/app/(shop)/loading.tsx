import { ProductCardSkeleton } from '@/components/product/product-card';

export default function Loading() {
  return (
    <div className="container-x pt-8" aria-busy="true" aria-label="Loading">
      <div className="skeleton h-10 w-64" />
      <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }, (_, i) => <ProductCardSkeleton key={i} />)}
      </div>
    </div>
  );
}
