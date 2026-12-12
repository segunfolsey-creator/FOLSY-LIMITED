---
inclusion: fileMatch
fileMatchPattern: "src/{components,app}/**/*.tsx"
---

# Design system

The look is drawn from Lagos itself: adire indigo cloth and the black-and-yellow danfo bus.

- **Colours**: `adire` (#1C3F94) for primary actions and links; `danfo` (#FFC21A) only for deals and urgency; `ink` (#0E1330) for text; `night` for fixed dark bands that stay dark in dark mode; `mist` for quiet surfaces; `sale` (#C8331E) for prices and errors; `ok` (#1D7A4B) for success. Dark mode is the `.dark` class on `<html>`.
- **Type**: one family, Archivo, using its width axis. `font-wide` for display headings, `font-semiwide` for section headings, normal width for body text. Use `tabular` for prices and numbers.
- **Signature**: the `danfo-stripe` checker band. Use it sparingly, at the top of the footer, on the confirmation banner and on flash deals. Don't add it elsewhere.
- **Components**: `Button` and `ButtonLink` (`src/components/ui/button.tsx`), `Sheet` and `Modal` (Radix, `ui/sheet.tsx`), and `Price`, `Stars`, `Swatch` and `EmptyState` (`ui/bits.tsx`). Form fields use the `.field` and `.label` classes.
- Radius is small (`rounded-xs` for images, `rounded-sm` for controls). No gradients, glassmorphism or drop-shadow cards.
- Product images are 4:5 portrait through `next/image`, with a real `sizes` attribute.
- Every interactive element needs a visible focus state and an accessible name. Every list needs an empty state that tells people what to do next.
