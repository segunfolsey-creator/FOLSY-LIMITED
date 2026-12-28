import { and, desc, eq, gte, like, sql } from 'drizzle-orm';
import { db } from '@/db';
import { bannedIp, order } from '@/db/schema';
import { formatNaira, cn } from '@/lib/format';
import { PageHeader } from '../ui';
import { BanForm, UnbanButton } from './ban-manager';
import { FlaggedOrderActions } from './flagged-orders';
import { IpLookup } from './ip-lookup';

export const metadata = { title: 'Security' };

type BanRow = {
  id: string;
  ip: string;
  reason: string;
  bannedOn: string;
  expiresOn: string | null;
  expired: boolean;
};

type FlaggedRow = {
  id: string;
  number: string;
  email: string;
  total: number;
  fraudScore: number | null;
  placedOn: string;
};

/** Maps DB rows to view models; kept outside the component so render stays pure. */
function toBanRows(rows: (typeof bannedIp.$inferSelect)[]): { bans: BanRow[]; activeCount: number } {
  const now = Date.now();
  const bans = rows.map((row) => ({
    id: row.id,
    ip: row.ip,
    reason: row.reason,
    bannedOn: row.createdAt.toISOString().slice(0, 10),
    expiresOn: row.expiresAt ? row.expiresAt.toISOString().slice(0, 16).replace('T', ' ') : null,
    expired: Boolean(row.expiresAt && row.expiresAt.getTime() <= now),
  }));
  return { bans, activeCount: bans.filter((ban) => !ban.expired).length };
}

function toFlaggedRows(rows: { id: string; number: string; email: string; total: number; fraudScore: number | null; createdAt: Date }[]): FlaggedRow[] {
  return rows.map((row) => ({
    id: row.id,
    number: row.number,
    email: row.email,
    total: row.total,
    fraudScore: row.fraudScore,
    placedOn: row.createdAt.toISOString().slice(0, 16).replace('T', ' '),
  }));
}

function scoreBadgeClass(score: number | null): string {
  if ((score ?? 0) >= 60) return 'bg-sale/20 text-sale';
  if ((score ?? 0) >= 30) return 'bg-danfo/25 text-night';
  return 'bg-adire-wash text-adire';
}

export default async function Security() {
  const startOfToday = new Date(new Date().setHours(0, 0, 0, 0));
  const [rows, flagged, autoBans, [autoBansToday]] = await Promise.all([
    db.select().from(bannedIp).orderBy(desc(bannedIp.createdAt)),
    db
      .select({
        id: order.id,
        number: order.number,
        email: order.email,
        total: order.total,
        fraudScore: order.fraudScore,
        createdAt: order.createdAt,
      })
      .from(order)
      .where(eq(order.status, 'flagged'))
      .orderBy(desc(order.createdAt))
      .limit(20),
    db
      .select({ ip: bannedIp.ip, reason: bannedIp.reason, createdAt: bannedIp.createdAt })
      .from(bannedIp)
      .where(like(bannedIp.reason, 'Auto:%'))
      .orderBy(desc(bannedIp.createdAt))
      .limit(10),
    db
      .select({ n: sql<number>`COUNT(*)::int` })
      .from(bannedIp)
      .where(and(like(bannedIp.reason, 'Auto:%'), gte(bannedIp.createdAt, startOfToday))),
  ]);
  const { bans, activeCount } = toBanRows(rows);
  const flaggedRows = toFlaggedRows(flagged);

  return (
    <div>
      <PageHeader title="Security">
        <span className="rounded-full bg-adire-wash px-3 py-1 text-sm font-semibold text-adire">
          {activeCount} active {activeCount === 1 ? 'ban' : 'bans'}
        </span>
      </PageHeader>

      <section className="mb-6 rounded-sm border border-line bg-paper p-5">
        <h2 className="mb-1 font-bold">IP Lookup</h2>
        <p className="mb-4 text-sm text-ink-soft">
          Enter any IP address to see its history, ban status, and activity.
        </p>
        <IpLookup />
      </section>

      <section className="mb-6 rounded-sm border border-line bg-paper p-5">
        <h2 className="mb-1 font-bold">Orders awaiting fraud review</h2>
        <p className="mb-4 text-sm text-ink-soft">
          These orders scored 30–59 on fraud checks. Approve them to confirm and notify the customer, or cancel to
          return the items to stock.
        </p>
        <div className="overflow-x-auto rounded-sm border border-line">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="border-b border-line">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold text-ink-soft">Order</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-ink-soft">Customer</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-ink-soft">Placed</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-ink-soft">Fraud score</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-ink-soft">Total</th>
                <th />
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {flaggedRows.map((row) => (
                <tr key={row.id}>
                  <td className="px-4 py-3 font-mono font-semibold">{row.number}</td>
                  <td className="px-4 py-3">{row.email}</td>
                  <td className="px-4 py-3">{row.placedOn}</td>
                  <td className="px-4 py-3">
                    <span className={cn('rounded-full px-2.5 py-0.5 text-xs font-semibold', scoreBadgeClass(row.fraudScore))}>
                      {row.fraudScore ?? '—'}/100
                    </span>
                  </td>
                  <td className="px-4 py-3 font-semibold tabular">{formatNaira(row.total)}</td>
                  <td className="px-4 py-3 text-right">
                    <FlaggedOrderActions orderId={row.id} />
                  </td>
                </tr>
              ))}
              {flaggedRows.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-ink-soft">No orders are waiting for fraud review.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mb-6 rounded-sm border border-line bg-paper p-5">
        <h2 className="mb-1 font-bold">Automatic bans</h2>
        <p className="mb-4 text-sm text-ink-soft">
          {autoBansToday?.n ?? 0} auto-ban{autoBansToday?.n === 1 ? '' : 's'} today — rate limits, checkout abuse and
          credential stuffing are blocked without any action from you.
        </p>
        {autoBans.length === 0 ? (
          <p className="text-sm text-ink-soft">No automatic bans recorded yet.</p>
        ) : (
          <ul className="divide-y divide-line text-sm">
            {autoBans.map((ban) => (
              <li key={`${ban.ip}-${ban.createdAt.toISOString()}`} className="flex flex-wrap items-center gap-3 py-2">
                <span className="font-mono font-semibold">{ban.ip}</span>
                <span className="flex-1 text-ink-soft">{ban.reason}</span>
                <span className="text-xs text-ink-faint">{ban.createdAt.toISOString().slice(0, 16).replace('T', ' ')}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mb-6 rounded-sm border border-line bg-paper p-5">
        <h2 className="mb-4 font-bold">Ban an IP address</h2>
        <BanForm />
      </section>

      <div className="overflow-x-auto rounded-sm border border-line bg-paper">
        <table className="w-full min-w-[720px] text-sm">
          <thead className="border-b border-line">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-semibold text-ink-soft">IP address</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-ink-soft">Reason</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-ink-soft">Banned on</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-ink-soft">Expires</th>
              <th />
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {bans.map((row) => {
              return (
                <tr key={row.id}>
                  <td className="px-4 py-3 font-mono font-semibold">{row.ip}</td>
                  <td className="px-4 py-3">{row.reason}</td>
                  <td className="px-4 py-3">{row.bannedOn}</td>
                  <td className="px-4 py-3">
                    {row.expired ? (
                      <span className="rounded-full bg-mist-deep px-2.5 py-0.5 text-xs font-semibold text-ink-soft">Expired</span>
                    ) : row.expiresOn ? (
                      row.expiresOn
                    ) : (
                      'Permanent'
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <UnbanButton id={row.id} ip={row.ip} />
                  </td>
                </tr>
              );
            })}
            {bans.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-ink-soft">No banned IPs yet.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-6">
        <a
          href="https://vercel.com/segunfolsey-creator/folsy-limited/logs"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-sm border border-line bg-paper px-4 py-2 text-sm font-semibold hover:bg-mist"
        >
          View Vercel Logs →
        </a>
      </div>
    </div>
  );
}
