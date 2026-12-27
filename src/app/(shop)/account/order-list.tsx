import Image from 'next/image';
import Link from 'next/link';
import { cn, formatDate, formatNaira } from '@/lib/format';
import { ORDER_STATUS_LABEL } from '@/lib/pricing';

type Row = {
  number: string;
  createdAt: Date;
  status: string;
  total: number;
  items: { name: string; image: string | null; quantity: number }[];
};

export function OrderList({ orders }: { orders: Row[] }) {
  return (
    <ul className="divide-y divide-line border-y border-line">
      {orders.map((o) => (
        <li key={o.number}>
          <Link href={`/order/${o.number}`} className="flex flex-col gap-4 py-5 hover:bg-mist/50 sm:flex-row sm:items-center">
            <div className="flex -space-x-3">
              {o.items.slice(0, 3).map((it, i) => (
                <span key={i} className="relative aspect-[4/5] w-12 overflow-hidden rounded-xs bg-mist ring-2 ring-paper">
                  {it.image && <Image src={it.image} alt="" fill sizes="48px" className="object-cover" />}
                </span>
              ))}
            </div>
            <div className="flex-1 text-sm">
              <p className="font-semibold">{o.number}</p>
              <p className="text-ink-soft">
                {formatDate(o.createdAt)}, {o.items.reduce((n, i) => n + i.quantity, 0)} items
              </p>
            </div>
            <span
              className={cn(
                'w-fit rounded-full px-2.5 py-1 text-xs font-semibold',
                o.status === 'delivered' ? 'bg-ok-wash text-ok' : o.status === 'cancelled' || o.status === 'refunded' ? 'bg-mist text-ink-soft' : o.status === 'pending_payment' ? 'bg-sale/10 text-sale' : o.status === 'flagged' ? 'bg-sale/20 text-sale' : 'bg-adire-wash text-adire',
              )}
            >
              {ORDER_STATUS_LABEL[o.status]}
            </span>
            <span className="w-28 text-sm font-semibold tabular sm:text-right">{formatNaira(o.total)}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
