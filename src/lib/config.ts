/** Central, typed access to configuration. Feature flags turn off cleanly when keys are absent. */

export const siteConfig = {
  name: 'FOLSY',
  legalName: 'FOLSEY LIMITED',
  domain: 'folsylimited.com',
  tagline: 'Fashion, delivered across Nigeria',
  description:
    "Shop women's, men's and kids' fashion, shoes, bags and accessories from FOLSY. Pay on delivery or by card, with next-day delivery in Lagos.",
  url: (process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3005').replace(/\/$/, ''),
  supportEmail: process.env.NEXT_PUBLIC_SUPPORT_EMAIL ?? 'info@folsylimited.com',
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? '',
  currency: 'NGN',
  locale: 'en-NG',
} as const;

export const features = {
  get google() {
    return Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
  },
  get flutterwave() {
    return Boolean(process.env.FLUTTERWAVE_SECRET_KEY);
  },
  get flutterwavePublicKey() {
    return process.env.NEXT_PUBLIC_FLUTTERWAVE_PUBLIC_KEY ?? null;
  },
  get flutterwaveSubaccount() {
    return process.env.FLUTTERWAVE_SUBACCOUNT_ID ?? null;
  },
  get email() {
    return Boolean(process.env.RESEND_API_KEY);
  },
  get cloudinary() {
    return Boolean(
      process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET,
    );
  },
};
