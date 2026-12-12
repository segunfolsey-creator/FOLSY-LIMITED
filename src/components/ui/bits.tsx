import { Star } from 'lucide-react';
import { cn, discountPercent, formatNaira } from '@/lib/format';

export function Price({
  price,
  compareAt,
  size = 'md',
  className,
}: {
  price: number;
  compareAt?: number | null;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}) {
  const off = discountPercent(price, compareAt);
  return (
    <div className={cn('flex flex-wrap items-baseline gap-x-2 tabular', className)}>
      <span
        className={cn(
          'font-semibold',
          off > 0 ? 'text-sale' : 'text-ink',
          size === 'lg' ? 'text-2xl font-bold font-semiwide' : size === 'sm' ? 'text-sm' : 'text-base',
        )}
      >
        <span className="sr-only">{off > 0 ? 'Sale price ' : 'Price '}</span>
        {formatNaira(price)}
      </span>
      {off > 0 && (
        <>
          <s className={cn('text-ink-faint', size === 'lg' ? 'text-base' : 'text-xs')}>
            <span className="sr-only">Was </span>
            {formatNaira(compareAt!)}
          </s>
          {size === 'lg' && (
            <span className="rounded-xs bg-sale/10 px-1.5 py-0.5 text-xs font-bold text-sale">Save {off}%</span>
          )}
        </>
      )}
    </div>
  );
}

export function Stars({ value, count, size = 'sm', className }: { value: number; count?: number; size?: 'sm' | 'md'; className?: string }) {
  const rounded = Math.round(value * 2) / 2;
  return (
    <div className={cn('flex items-center gap-1.5', className)}>
      <div className="flex" aria-label={`Rated ${value.toFixed(1)} out of 5`} role="img">
        {[1, 2, 3, 4, 5].map((i) => (
          <span key={i} className="relative">
            <Star className={cn(size === 'md' ? 'size-4.5' : 'size-3.5', 'fill-mist-deep text-mist-deep')} strokeWidth={1.5} />
            {rounded >= i - 0.5 && (
              <span className="absolute inset-0 overflow-hidden" style={{ width: rounded >= i ? '100%' : '50%' }}>
                <Star className={cn(size === 'md' ? 'size-4.5' : 'size-3.5', 'fill-ink text-ink')} strokeWidth={1.5} />
              </span>
            )}
          </span>
        ))}
      </div>
      {count !== undefined && <span className="text-xs text-ink-soft tabular">({count})</span>}
    </div>
  );
}

export function Swatch({ hex, label, className }: { hex: string; label: string; className?: string }) {
  return (
    <span
      title={label}
      className={cn('inline-block size-3.5 rounded-full ring-1 ring-ink/15 ring-inset', className)}
      style={{ backgroundColor: hex }}
    />
  );
}

export function EmptyState({ title, body, children }: { title: string; body: string; children?: React.ReactNode }) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center py-20 text-center">
      <h2 className="text-2xl font-bold font-semiwide">{title}</h2>
      <p className="mt-2 text-ink-soft">{body}</p>
      {children && <div className="mt-6 flex flex-wrap justify-center gap-3">{children}</div>}
    </div>
  );
}
