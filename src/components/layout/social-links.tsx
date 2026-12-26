import Link from 'next/link';

/**
 * Social media links component with actual brand icons
 * Shows official social media icons linking to FOLSY's profiles
 */

// Update these with your actual social media handles once created
const SOCIAL_LINKS = {
  instagram: 'https://www.instagram.com/folsylimited',
  facebook: 'https://facebook.com/folsy',
  twitter: 'https://x.com/toluraymon12193',
  whatsapp: 'https://wa.me/2348XXXXXXXXX', // Replace with your WhatsApp Business number
  tiktok: 'https://www.tiktok.com/@segunoluwole37',
  pinterest: 'https://pinterest.com/folsy',
  youtube: 'https://youtube.com/@folsy',
};

interface SocialLinksProps {
  className?: string;
  size?: number;
  showLabels?: boolean;
}

// Social Media Icon Components with official brand designs
function InstagramIcon({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <rect x="2" y="2" width="20" height="20" rx="5" stroke="currentColor" strokeWidth="2"/>
      <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="2"/>
      <circle cx="17.5" cy="6.5" r="1.5" fill="currentColor"/>
    </svg>
  );
}

function FacebookIcon({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
    </svg>
  );
}

function TwitterIcon({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
    </svg>
  );
}

function WhatsAppIcon({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
    </svg>
  );
}

function TikTokIcon({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"/>
    </svg>
  );
}

function PinterestIcon({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 0C5.373 0 0 5.372 0 12c0 5.084 3.163 9.426 7.627 11.174-.105-.949-.2-2.405.042-3.441.218-.937 1.407-5.965 1.407-5.965s-.359-.719-.359-1.782c0-1.668.967-2.914 2.171-2.914 1.023 0 1.518.769 1.518 1.69 0 1.029-.655 2.568-.994 3.995-.283 1.194.599 2.169 1.777 2.169 2.133 0 3.772-2.249 3.772-5.495 0-2.873-2.064-4.882-5.012-4.882-3.414 0-5.418 2.561-5.418 5.207 0 1.031.397 2.138.893 2.738.098.119.112.224.083.345l-.333 1.36c-.053.22-.174.267-.402.161-1.499-.698-2.436-2.889-2.436-4.649 0-3.785 2.75-7.262 7.929-7.262 4.163 0 7.398 2.967 7.398 6.931 0 4.136-2.607 7.464-6.227 7.464-1.216 0-2.359-.631-2.75-1.378l-.748 2.853c-.271 1.043-1.002 2.35-1.492 3.146C9.57 23.812 10.763 24 12 24c6.627 0 12-5.373 12-12 0-6.628-5.373-12-12-12z"/>
    </svg>
  );
}

function YouTubeIcon({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
    </svg>
  );
}

export function SocialLinks({ className = '', size = 24, showLabels = false }: SocialLinksProps) {
  return (
    <div className={`flex items-center gap-4 ${className}`}>
      {/* Instagram */}
      <Link
        href={SOCIAL_LINKS.instagram}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-2 text-ink-soft transition hover:text-[#E4405F]"
        aria-label="Follow us on Instagram"
      >
        <InstagramIcon size={size} />
        {showLabels && <span className="text-sm">Instagram</span>}
      </Link>

      {/* Facebook */}
      <Link
        href={SOCIAL_LINKS.facebook}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-2 text-ink-soft transition hover:text-[#1877F2]"
        aria-label="Follow us on Facebook"
      >
        <FacebookIcon size={size} />
        {showLabels && <span className="text-sm">Facebook</span>}
      </Link>

      {/* Twitter/X */}
      <Link
        href={SOCIAL_LINKS.twitter}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-2 text-ink-soft transition hover:text-[#000000] dark:hover:text-white"
        aria-label="Follow us on Twitter"
      >
        <TwitterIcon size={size} />
        {showLabels && <span className="text-sm">Twitter</span>}
      </Link>

      {/* WhatsApp */}
      <Link
        href={SOCIAL_LINKS.whatsapp}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-2 text-ink-soft transition hover:text-[#25D366]"
        aria-label="Message us on WhatsApp"
      >
        <WhatsAppIcon size={size} />
        {showLabels && <span className="text-sm">WhatsApp</span>}
      </Link>

      {/* TikTok */}
      <Link
        href={SOCIAL_LINKS.tiktok}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-2 text-ink-soft transition hover:text-[#000000] dark:hover:text-white"
        aria-label="Follow us on TikTok"
      >
        <TikTokIcon size={size} />
        {showLabels && <span className="text-sm">TikTok</span>}
      </Link>

      {/* Pinterest */}
      <Link
        href={SOCIAL_LINKS.pinterest}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-2 text-ink-soft transition hover:text-[#E60023]"
        aria-label="Follow us on Pinterest"
      >
        <PinterestIcon size={size} />
        {showLabels && <span className="text-sm">Pinterest</span>}
      </Link>

      {/* YouTube */}
      <Link
        href={SOCIAL_LINKS.youtube}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-2 text-ink-soft transition hover:text-[#FF0000]"
        aria-label="Subscribe on YouTube"
      >
        <YouTubeIcon size={size} />
        {showLabels && <span className="text-sm">YouTube</span>}
      </Link>
    </div>
  );
}

/**
 * Floating WhatsApp button for website
 * Appears fixed at bottom-right corner with official WhatsApp branding
 */
export function WhatsAppFloat() {
  return (
    <Link
      href={SOCIAL_LINKS.whatsapp}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-6 right-6 z-50 grid size-16 place-items-center rounded-full bg-[#25D366] text-white shadow-lg transition hover:scale-110 hover:shadow-xl"
      aria-label="Chat with us on WhatsApp"
    >
      <WhatsAppIcon size={32} />
    </Link>
  );
}

/**
 * Social media section for About/Contact pages
 * Shows all social platforms with official brand colors on hover
 */
export function SocialMediaSection() {
  return (
    <div className="rounded-lg border border-line bg-paper p-6">
      <h3 className="mb-4 text-lg font-semibold">Follow Us</h3>
      <p className="mb-4 text-sm text-ink-soft">
        Stay connected and get the latest updates on new arrivals, exclusive deals, and fashion inspiration!
      </p>
      <SocialLinks showLabels className="flex-col items-start gap-3" size={24} />
      
      <div className="mt-6 rounded-sm bg-mist p-4">
        <p className="text-sm font-medium text-ink">
          💬 Have questions? Message us on WhatsApp for instant support!
        </p>
        <Link
          href={SOCIAL_LINKS.whatsapp}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-flex items-center gap-2 rounded-sm bg-[#25D366] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#20BA5A]"
        >
          <WhatsAppIcon size={18} />
          Chat on WhatsApp
        </Link>
      </div>
    </div>
  );
}

export { SOCIAL_LINKS };
