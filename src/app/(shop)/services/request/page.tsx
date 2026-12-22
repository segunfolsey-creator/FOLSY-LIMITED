import { Container } from '@/components/ui/container';
import { SourcingRequestForm } from '@/components/services/sourcing-request-form';
import { auth } from '@/lib/auth';
import { headers } from 'next/headers';

export default async function RequestPage() {
  const session = await auth.api.getSession({ headers: await headers() });

  return (
    <Container className="py-12">
      <div className="mx-auto max-w-3xl">
        <div className="mb-8 text-center">
          <h1 className="mb-4 text-4xl font-bold">Request a Quote</h1>
          <p className="text-lg text-muted-foreground">
            Tell us what you need and we&apos;ll provide a customized quote within 24-48 hours
          </p>
        </div>
        <SourcingRequestForm user={session?.user} />
      </div>
    </Container>
  );
}
