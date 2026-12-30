import { cn } from '@/lib/format';
import { ORDER_STATUS_LABEL } from '@/lib/pricing';

export function PageHeader({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="mb-4 flex flex-col gap-3 sm:mb-6 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
      <h1 className="text-2xl font-extrabold font-wide sm:text-3xl">{title}</h1>
      {children && <div className="flex flex-wrap gap-2">{children}</div>}
    </div>
  );
}

export function Panel({ title, children, className, action }: { title?: string; children: React.ReactNode; className?: string; action?: React.ReactNode }) {
  return (
    <section className={cn('rounded-sm border border-line bg-paper p-5', className)}>
      {title && (
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="font-bold">{title}</h2>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function StatusPill({ status }: { status: string }) {
  return (
    <span
      className={cn(
        'inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap',
        status === 'delivered'
          ? 'bg-ok-wash text-ok'
          : status === 'cancelled' || status === 'refunded'
            ? 'bg-mist-deep text-ink-soft'
            : status === 'pending_payment'
              ? 'bg-sale/10 text-sale'
              : status === 'flagged'
                ? 'bg-sale/20 text-sale'
                : status === 'shipped'
                  ? 'bg-danfo/25 text-night'
                  : 'bg-adire-wash text-adire',
      )}
    >
      {ORDER_STATUS_LABEL[status] ?? status}
    </span>
  );
}

export const th = 'px-4 py-3 text-left text-xs font-semibold text-ink-soft';
export const td = 'px-4 py-3';
