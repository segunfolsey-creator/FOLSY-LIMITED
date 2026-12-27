import { desc } from 'drizzle-orm';
import { db } from '@/db';
import { bannedIp } from '@/db/schema';
import { PageHeader } from '../ui';
import { BanForm, UnbanButton } from './ban-manager';

export const metadata = { title: 'Security' };

type BanRow = {
  id: string;
  ip: string;
  reason: string;
  bannedOn: string;
  expiresOn: string | null;
  expired: boolean;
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

export default async function Security() {
  const rows = await db.select().from(bannedIp).orderBy(desc(bannedIp.createdAt));
  const { bans, activeCount } = toBanRows(rows);

  return (
    <div>
      <PageHeader title="Security">
        <span className="rounded-full bg-adire-wash px-3 py-1 text-sm font-semibold text-adire">
          {activeCount} active {activeCount === 1 ? 'ban' : 'bans'}
        </span>
      </PageHeader>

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
    </div>
  );
}
