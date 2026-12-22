import { Container } from '@/components/ui/container';
import { Button, ButtonLink } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { db } from '@/db';
import { sourcingRequest } from '@/db/schema';
import { desc } from 'drizzle-orm';
import Link from 'next/link';
import { format } from 'date-fns';
import { Input } from '@/components/ui/input';

const statusColors: Record<string, string> = {
  pending: 'bg-gray-500',
  reviewing: 'bg-blue-500',
  quoted: 'bg-green-500',
  negotiating: 'bg-yellow-500',
  confirmed: 'bg-purple-500',
  completed: 'bg-emerald-500',
  cancelled: 'bg-red-500',
};

const statusLabels: Record<string, string> = {
  pending: 'Pending',
  reviewing: 'Reviewing',
  quoted: 'Quoted',
  negotiating: 'Negotiating',
  confirmed: 'Confirmed',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

const categoryLabels: Record<string, string> = {
  clothing: 'Clothing',
  general_merchandise: 'General Merchandise',
  electronics: 'Electronics',
  electricals: 'Electricals',
  importation: 'Import',
  exportation: 'Export',
  contracts: 'Contracts',
  supplies: 'Supplies',
  vehicles: 'Vehicles',
  other: 'Other',
};

export default async function AdminSourcingPage() {
  const requests = await db.query.sourcingRequest.findMany({
    orderBy: desc(sourcingRequest.createdAt),
    with: {
      quotes: true,
      user: true,
    },
  });

  const stats = {
    pending: requests.filter((r) => r.status === 'pending').length,
    reviewing: requests.filter((r) => r.status === 'reviewing').length,
    quoted: requests.filter((r) => r.status === 'quoted').length,
    total: requests.length,
  };

  return (
    <Container className="py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Sourcing Requests</h1>
        <p className="mt-2 text-muted-foreground">
          Manage all sourcing and import/export requests
        </p>
      </div>

      <div className="mb-8 grid gap-4 md:grid-cols-4">
        <Card className="p-4">
          <div className="text-sm font-medium text-muted-foreground">Total Requests</div>
          <div className="mt-2 text-3xl font-bold">{stats.total}</div>
        </Card>
        <Card className="p-4">
          <div className="text-sm font-medium text-muted-foreground">Pending Review</div>
          <div className="mt-2 text-3xl font-bold text-gray-600">{stats.pending}</div>
        </Card>
        <Card className="p-4">
          <div className="text-sm font-medium text-muted-foreground">Under Review</div>
          <div className="mt-2 text-3xl font-bold text-blue-600">{stats.reviewing}</div>
        </Card>
        <Card className="p-4">
          <div className="text-sm font-medium text-muted-foreground">Quoted</div>
          <div className="mt-2 text-3xl font-bold text-green-600">{stats.quoted}</div>
        </Card>
      </div>

      {requests.length === 0 ? (
        <Card className="p-12 text-center">
          <p className="text-lg text-muted-foreground">No sourcing requests yet</p>
        </Card>
      ) : (
        <div className="space-y-3">
          {requests.map((request) => (
            <Card key={request.id} className="p-6 transition-shadow hover:shadow-md">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div className="flex-1">
                  <div className="mb-2 flex flex-wrap items-center gap-2">
                    <h3 className="text-lg font-semibold">{request.title}</h3>
                    <Badge className={statusColors[request.status]}>
                      {statusLabels[request.status]}
                    </Badge>
                    <Badge variant="outline">{categoryLabels[request.category]}</Badge>
                    {request.quotes.length > 0 && (
                      <Badge variant="secondary">{request.quotes.length} Quote(s)</Badge>
                    )}
                  </div>
                  <p className="mb-2 text-sm text-muted-foreground">
                    #{request.requestNumber} • {request.name} • {request.email}
                  </p>
                  <p className="mb-2 line-clamp-2 text-sm">{request.description}</p>
                  <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
                    {request.budgetMin && request.budgetMax && (
                      <span>
                        Budget: ₦{request.budgetMin.toLocaleString()} - ₦
                        {request.budgetMax.toLocaleString()}
                      </span>
                    )}
                    {request.quantity && <span>Qty: {request.quantity}</span>}
                    {request.preferredTimeline && <span>Timeline: {request.preferredTimeline}</span>}
                    <span>Submitted {format(new Date(request.createdAt), 'MMM d, yyyy')}</span>
                  </div>
                </div>
                <ButtonLink href={`/admin/sourcing/${request.id}`} variant="outline" size="sm">Manage</ButtonLink>
              </div>
            </Card>
          ))}
        </div>
      )}
    </Container>
  );
}
