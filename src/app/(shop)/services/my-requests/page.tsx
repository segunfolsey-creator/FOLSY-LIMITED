import { Container } from '@/components/ui/container';
import { Button, ButtonLink } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { auth } from '@/lib/auth';
import { headers } from 'next/headers';
import { db } from '@/db';
import { sourcingRequest } from '@/db/schema';
import { eq, desc } from 'drizzle-orm';
import Link from 'next/link';
import { format } from 'date-fns';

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
  pending: 'Pending Review',
  reviewing: 'Under Review',
  quoted: 'Quote Provided',
  negotiating: 'In Negotiation',
  confirmed: 'Confirmed',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

export default async function MyRequestsPage() {
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session?.user) {
    return (
      <Container className="py-12">
        <div className="mx-auto max-w-2xl text-center">
          <h1 className="mb-4 text-3xl font-bold">My Sourcing Requests</h1>
          <p className="mb-6 text-muted-foreground">
            Please sign in to view your sourcing requests
          </p>
          <ButtonLink href="/api/auth/sign-in">Sign In</ButtonLink>
        </div>
      </Container>
    );
  }

  const requests = await db.query.sourcingRequest.findMany({
    where: eq(sourcingRequest.userId, session.user.id),
    orderBy: desc(sourcingRequest.createdAt),
    with: {
      quotes: true,
    },
  });

  return (
    <Container className="py-12">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">My Sourcing Requests</h1>
          <p className="mt-2 text-muted-foreground">
            Track and manage your sourcing requests
          </p>
        </div>
        <ButtonLink href="/services/request">New Request</ButtonLink>
      </div>

      {requests.length === 0 ? (
        <Card className="p-12 text-center">
          <p className="mb-4 text-lg text-muted-foreground">
            You haven&apos;t submitted any sourcing requests yet
          </p>
          <ButtonLink href="/services/request">Submit Your First Request</ButtonLink>
        </Card>
      ) : (
        <div className="space-y-4">
          {requests.map((request) => (
            <Card key={request.id} className="p-6">
              <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                <div className="flex-1">
                  <div className="mb-2 flex items-center gap-3">
                    <h3 className="text-xl font-semibold">{request.title}</h3>
                    <Badge className={statusColors[request.status]}>
                      {statusLabels[request.status]}
                    </Badge>
                    {request.quotes.length > 0 && (
                      <Badge variant="outline">{request.quotes.length} Quote(s)</Badge>
                    )}
                  </div>
                  <p className="mb-2 text-sm text-muted-foreground">
                    Request #{request.requestNumber} • Submitted{' '}
                    {format(new Date(request.createdAt), 'MMM d, yyyy')}
                  </p>
                  <p className="line-clamp-2 text-sm">{request.description}</p>
                  {request.budgetMin && request.budgetMax && (
                    <p className="mt-2 text-sm text-muted-foreground">
                      Budget: ₦{request.budgetMin.toLocaleString()} - ₦
                      {request.budgetMax.toLocaleString()}
                    </p>
                  )}
                </div>
                <ButtonLink href={`/services/requests/${request.id}?token=${request.accessToken}`} variant="outline">
                  View Details
                </ButtonLink>
              </div>
            </Card>
          ))}
        </div>
      )}
    </Container>
  );
}
