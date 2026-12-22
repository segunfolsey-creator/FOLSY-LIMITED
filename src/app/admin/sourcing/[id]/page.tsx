import { Container } from '@/components/ui/container';
import { Button, ButtonLink } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { db } from '@/db';
import { sourcingRequest } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { format } from 'date-fns';
import { ArrowLeftIcon } from 'lucide-react';
import { QuoteForm } from '@/components/admin/quote-form';
import { UpdateRequestStatusForm } from '@/components/admin/update-request-status-form';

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

const categoryLabels: Record<string, string> = {
  clothing: 'Clothing & Fashion',
  general_merchandise: 'General Merchandise',
  electronics: 'Electronics',
  electricals: 'Electrical Equipment',
  importation: 'Import Services',
  exportation: 'Export Services',
  contracts: 'Contracts & Procurement',
  supplies: 'Supplies',
  vehicles: 'Vehicle Importation',
  other: 'Other',
};

type Props = {
  params: Promise<{ id: string }>;
};

export default async function AdminRequestDetailPage({ params }: Props) {
  const { id } = await params;

  const request = await db.query.sourcingRequest.findFirst({
    where: eq(sourcingRequest.id, id),
    with: {
      quotes: {
        with: {
          createdBy: true,
        },
        orderBy: (quotes, { desc }) => [desc(quotes.createdAt)],
      },
      user: true,
    },
  });

  if (!request) {
    notFound();
  }

  const clientLink = `/services/requests/${request.id}?token=${request.accessToken}`;

  return (
    <Container className="py-8">
      <div className="mb-6">
        <ButtonLink href="/admin/sourcing" variant="ghost">
          <ArrowLeftIcon className="mr-2 h-4 w-4" />
          Back to Sourcing Requests
        </ButtonLink>
      </div>

      <div className="mb-6">
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <h1 className="text-3xl font-bold">{request.title}</h1>
          <Badge className={statusColors[request.status]}>{statusLabels[request.status]}</Badge>
        </div>
        <p className="text-muted-foreground">
          Request #{request.requestNumber} • Submitted{' '}
          {format(new Date(request.createdAt), 'MMMM d, yyyy')}
        </p>
        <p className="mt-2 text-sm">
          <a
            href={clientLink}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 underline"
          >
            View client link
          </a>
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <Card className="p-6">
            <h2 className="mb-4 text-xl font-semibold">Request Details</h2>
            <dl className="space-y-3">
              <div>
                <dt className="text-sm font-medium text-muted-foreground">Category</dt>
                <dd className="mt-1">{categoryLabels[request.category]}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-muted-foreground">Description</dt>
                <dd className="mt-1 whitespace-pre-wrap">{request.description}</dd>
              </div>
              {request.quantity && (
                <div>
                  <dt className="text-sm font-medium text-muted-foreground">Quantity</dt>
                  <dd className="mt-1">{request.quantity}</dd>
                </div>
              )}
              {request.preferredTimeline && (
                <div>
                  <dt className="text-sm font-medium text-muted-foreground">Timeline</dt>
                  <dd className="mt-1">{request.preferredTimeline}</dd>
                </div>
              )}
              {request.deliveryLocation && (
                <div>
                  <dt className="text-sm font-medium text-muted-foreground">Delivery Location</dt>
                  <dd className="mt-1">{request.deliveryLocation}</dd>
                </div>
              )}
              {request.adminNotes && (
                <div>
                  <dt className="text-sm font-medium text-muted-foreground">Admin Notes</dt>
                  <dd className="mt-1 whitespace-pre-wrap text-sm">{request.adminNotes}</dd>
                </div>
              )}
            </dl>
          </Card>

          <Card className="p-6">
            <h2 className="mb-4 text-xl font-semibold">Update Status</h2>
            <UpdateRequestStatusForm requestId={request.id} currentStatus={request.status} />
          </Card>

          <Card className="p-6">
            <h2 className="mb-4 text-xl font-semibold">Provide Quote</h2>
            <QuoteForm requestId={request.id} />
          </Card>

          {request.quotes.length > 0 && (
            <Card className="p-6">
              <h2 className="mb-4 text-xl font-semibold">Quotes History</h2>
              <div className="space-y-4">
                {request.quotes.map((quote) => (
                  <div
                    key={quote.id}
                    className={`rounded-lg border p-4 ${quote.isAccepted ? 'border-green-500 bg-green-50' : ''}`}
                  >
                    <div className="mb-3 flex items-center justify-between">
                      <div className="text-2xl font-bold">
                        ₦{quote.quotedPrice.toLocaleString()}
                      </div>
                      {quote.isAccepted && <Badge className="bg-green-500">Accepted</Badge>}
                    </div>
                    {quote.breakdown && (
                      <div className="mb-3">
                        <p className="text-sm font-medium">Breakdown</p>
                        <p className="mt-1 whitespace-pre-wrap text-sm text-muted-foreground">
                          {quote.breakdown}
                        </p>
                      </div>
                    )}
                    {quote.terms && (
                      <div className="mb-3">
                        <p className="text-sm font-medium">Terms</p>
                        <p className="mt-1 whitespace-pre-wrap text-sm text-muted-foreground">
                          {quote.terms}
                        </p>
                      </div>
                    )}
                    {quote.deliveryTimeline && (
                      <div className="mb-3">
                        <p className="text-sm font-medium">Delivery Timeline</p>
                        <p className="mt-1 text-sm text-muted-foreground">
                          {quote.deliveryTimeline}
                        </p>
                      </div>
                    )}
                    <p className="text-xs text-muted-foreground">
                      Created by {quote.createdBy.name} on{' '}
                      {format(new Date(quote.createdAt), 'MMM d, yyyy h:mm a')}
                      {quote.validUntil &&
                        ` • Valid until ${format(new Date(quote.validUntil), 'MMM d, yyyy')}`}
                    </p>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>

        <div className="space-y-4">
          <Card className="p-6">
            <h2 className="mb-4 text-lg font-semibold">Client Information</h2>
            <dl className="space-y-3 text-sm">
              <div>
                <dt className="font-medium text-muted-foreground">Name</dt>
                <dd className="mt-1">{request.name}</dd>
              </div>
              <div>
                <dt className="font-medium text-muted-foreground">Email</dt>
                <dd className="mt-1">
                  <a href={`mailto:${request.email}`} className="text-blue-600 underline">
                    {request.email}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="font-medium text-muted-foreground">Phone</dt>
                <dd className="mt-1">
                  <a
                    href={`https://wa.me/${request.phone.replace(/\D/g, '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 underline"
                  >
                    {request.phone}
                  </a>
                </dd>
              </div>
              {request.user && (
                <div>
                  <dt className="font-medium text-muted-foreground">User Account</dt>
                  <dd className="mt-1">
                    <Link href={`/admin/customers?search=${request.user.email}`} className="text-blue-600 underline">
                      View Profile
                    </Link>
                  </dd>
                </div>
              )}
            </dl>
          </Card>

          {(request.budgetMin || request.budgetMax) && (
            <Card className="p-6">
              <h2 className="mb-4 text-lg font-semibold">Budget Range</h2>
              <div className="text-sm">
                {request.budgetMin && (
                  <p>
                    <span className="text-muted-foreground">Minimum:</span>{' '}
                    <span className="font-semibold">₦{request.budgetMin.toLocaleString()}</span>
                  </p>
                )}
                {request.budgetMax && (
                  <p className="mt-1">
                    <span className="text-muted-foreground">Maximum:</span>{' '}
                    <span className="font-semibold">₦{request.budgetMax.toLocaleString()}</span>
                  </p>
                )}
              </div>
            </Card>
          )}

          <Card className="p-6">
            <h2 className="mb-4 text-lg font-semibold">Quick Actions</h2>
            <div className="space-y-2">
              <Button variant="outline" className="w-full">
                <a href={`mailto:${request.email}?subject=Re: Request ${request.requestNumber}`}>
                  Email Client
                </a>
              </Button>
              <Button variant="outline" className="w-full">
                <a
                  href={`https://wa.me/${request.phone.replace(/\D/g, '')}?text=Hello ${request.name}, regarding your request ${request.requestNumber}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  WhatsApp Client
                </a>
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </Container>
  );
}
