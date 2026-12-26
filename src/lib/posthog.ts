import { PostHog } from 'posthog-node';

export async function captureEvent(
  distinctId: string,
  event: string,
  properties?: Record<string, unknown>,
): Promise<void> {
  if (!process.env.NEXT_PUBLIC_POSTHOG_KEY) return;

  const client = new PostHog(process.env.NEXT_PUBLIC_POSTHOG_KEY, {
    host: process.env.NEXT_PUBLIC_POSTHOG_HOST ?? 'https://eu.i.posthog.com',
  });

  client.capture({ distinctId, event, properties });
  await client.shutdown();
}
