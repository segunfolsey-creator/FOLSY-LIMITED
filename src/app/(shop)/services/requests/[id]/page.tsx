import { Container } from '@/components/ui/container';
import { Button, ButtonLink } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { db } from '@/db';
import { sourcingRequest } from '@/db/schema';
import { eq, and } from 'drizzle-orm';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { format } from 'date-fns';
import { ArrowLeftIcon } from 'lucide-react';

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
  searchParams: Promise<{ token?: string }>;
};

export default async function RequestDetailPage({ params, searchParams }: Props) {
  const { id } = await params;
  const { token } = await searchParams;

  // Verify access token
  const request = await db.query.sourcingRequest.findFirst({
    where: and(eq(sourcingRequest.id, id), token ? eq(sourcingRequest.accessToken, token) : undefined),
    with: {
      quotes: {
        with: {
          createdBy: true,
        },
        orderBy: (quotes, { desc }) => [desc(quotes.createdAt)],
      },
      messages: {
        orderBy: (messages, { asc }) => [asc(messages.createdAt)],
      },
    },
  });

  if (!request) {
    notFound();
  }

  return (
    <Container className="py-12">
      <div className="mb-6">
        <ButtonLink href="/services/my-requests" variant="ghost">
          <ArrowLeftIcon className="mr-2 h-4 w-4" />
          Back to Requests
        </ButtonLink>
      </div>

      <div className="mb-6">
        <div className="mb-4 flex items-center gap-3">
          <h1 className="text-3xl font-bold">{request.title}</h1>
          <Badge className={statusColors[request.status]}>{statusLabels[request.status]}</Badge>
        </div>
        <p className="text-muted-foreground">
          Request #{request.requestNumber} • Submitted{' '}
          {format(new Date(request.createdAt), 'MMMM d, yyyy')}
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Card className="mb-6 p-6">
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
            </dl>
          </Card>

          {request.quotes.length > 0 && (
            <Card className="p-6">
              <h2 className="mb-4 text-xl font-semibold">Quotes Received</h2>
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
                        <p className="text-sm font-medium text-muted-foreground">Breakdown</p>
                        <p className="mt-1 whitespace-pre-wrap text-sm">{quote.breakdown}</p>
                      </div>
                    )}
                    {quote.terms && (
                      <div className="mb-3">
                        <p className="text-sm font-medium text-muted-foreground">Terms</p>
                        <p className="mt-1 whitespace-pre-wrap text-sm">{quote.terms}</p>
                      </div>
                    )}
                    {quote.deliveryTimeline && (
                      <div className="mb-3">
                        <p className="text-sm font-medium text-muted-foreground">
                          Delivery Timeline
                        </p>
                        <p className="mt-1 text-sm">{quote.deliveryTimeline}</p>
                      </div>
                    )}
                    <p className="text-xs text-muted-foreground">
                      Quoted on {format(new Date(quote.createdAt), 'MMM d, yyyy h:mm a')}
                      {quote.validUntil &&
                        ` • Valid until ${format(new Date(quote.validUntil), 'MMM d, yyyy')}`}
                    </p>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>

        <div>
          <Card className="p-6">
            <h2 className="mb-4 text-lg font-semibold">Contact Information</h2>
            <dl className="space-y-3 text-sm">
              <div>
                <dt className="font-medium text-muted-foreground">Name</dt>
                <dd className="mt-1">{request.name}</dd>
              </div>
              <div>
                <dt className="font-medium text-muted-foreground">Email</dt>
                <dd className="mt-1">{request.email}</dd>
              </div>
              <div>
                <dt className="font-medium text-muted-foreground">Phone</dt>
                <dd className="mt-1">{request.phone}</dd>
              </div>
            </dl>
          </Card>

          {(request.budgetMin || request.budgetMax) && (
            <Card className="mt-4 p-6">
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

          <Card className="mt-4 p-6">
            <h2 className="mb-4 text-lg font-semibold">Need Help?</h2>
            <p className="mb-4 text-sm text-muted-foreground">
              Contact us for updates on your request
            </p>
            <div className="space-y-2">
              <Button variant="outline" className="w-full">
                <a href={`mailto:${process.env.NEXT_PUBLIC_SUPPORT_EMAIL}`}>Email Us</a>
              </Button>
              <Button variant="outline" className="w-full">
                <a
                  href={`https://wa.me/${process.env.NEXT_PUBLIC_WHATSAPP_NUMBER}?text=Hello, I have a question about request ${request.requestNumber}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  WhatsApp
                </a>
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </Container>
  );
}
