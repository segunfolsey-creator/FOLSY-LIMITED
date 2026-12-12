import { ButtonLink } from '@/components/ui/button';

export default function NotFound() {
  return (
    <div className="container-x grid min-h-[60vh] place-items-center pt-10 text-center">
      <div>
        <p className="text-8xl font-extrabold font-wide text-adire">404</p>
        <h1 className="mt-4 text-3xl font-bold font-semiwide">This page has moved or sold out</h1>
        <p className="mx-auto mt-3 max-w-md text-ink-soft">The link may be old, or the item is no longer in the shop. Try searching, or start from what’s new.</p>
        <div className="mt-8 flex justify-center gap-3">
          <ButtonLink href="/shop?sort=newest">Shop new in</ButtonLink>
          <ButtonLink href="/" variant="outline">Home</ButtonLink>
        </div>
      </div>
    </div>
  );
}
