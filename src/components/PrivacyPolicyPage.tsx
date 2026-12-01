'use client';

import React, { useState } from 'react';
import { ChevronDown, ChevronRight, Shield, ArrowLeft } from 'lucide-react';
import { useShop } from '@/context/ShopContext';

const LAST_UPDATED  = 'January 1, 2025';
const EFFECTIVE     = 'January 1, 2025';
const COMPANY       = 'Folsey Limited';
const CONTACT_EMAIL = 'hello@folseylimited.com';
const CONTACT_PHONE = '+2348000000000';
const WEBSITE       = 'https://folseylimited.com';
const ADDRESS       = 'Lagos, Nigeria';

// ─── Collapsible section ─────────────────────────────────────────────────────
const PolicySection: React.FC<{
  number: string; title: string; children: React.ReactNode; defaultOpen?: boolean;
}> = ({ number, title, children, defaultOpen = false }) => {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border border-red-100 rounded-2xl overflow-hidden mb-4">
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between px-6 py-4 bg-white hover:bg-red-50 transition-colors text-left"
      >
        <div className="flex items-center gap-3">
          <span className="w-8 h-8 rounded-full bg-[#C0392B] text-white text-xs font-bold flex items-center justify-center flex-shrink-0">
            {number}
          </span>
          <span className="font-heading font-bold text-[#1A1A1A] text-sm sm:text-base">{title}</span>
        </div>
        {open ? <ChevronDown size={18} className="text-[#C0392B] flex-shrink-0" /> : <ChevronRight size={18} className="text-gray-400 flex-shrink-0" />}
      </button>
      {open && (
        <div className="px-6 pb-6 pt-2 bg-white prose prose-sm max-w-none text-gray-700 leading-relaxed space-y-4 animate-fade-in">
          {children}
        </div>
      )}
    </div>
  );
};

const H = ({ children }: { children: React.ReactNode }) => (
  <h4 className="font-heading font-bold text-[#C0392B] text-sm mt-5 mb-2">{children}</h4>
);
const P = ({ children }: { children: React.ReactNode }) => (
  <p className="text-sm text-gray-700 leading-relaxed mb-3">{children}</p>
);
const Li = ({ children }: { children: React.ReactNode }) => (
  <li className="text-sm text-gray-700 leading-relaxed ml-4 list-disc mb-1">{children}</li>
);
const Table = ({ rows }: { rows: [string, string, string][] }) => (
  <div className="overflow-x-auto my-4">
    <table className="w-full text-xs border-collapse">
      <thead>
        <tr className="bg-red-50">
          <th className="border border-red-100 px-3 py-2 text-left font-bold text-[#C0392B]">Category</th>
          <th className="border border-red-100 px-3 py-2 text-left font-bold text-[#C0392B]">Data Collected</th>
          <th className="border border-red-100 px-3 py-2 text-left font-bold text-[#C0392B]">Purpose</th>
        </tr>
      </thead>
      <tbody>
        {rows.map(([cat, data, purpose], i) => (
          <tr key={i} className={i % 2 === 0 ? 'bg-white' : 'bg-red-50/30'}>
            <td className="border border-red-100 px-3 py-2 font-semibold text-[#1A1A1A]">{cat}</td>
            <td className="border border-red-100 px-3 py-2 text-gray-600">{data}</td>
            <td className="border border-red-100 px-3 py-2 text-gray-600">{purpose}</td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

// ─── Main Component ───────────────────────────────────────────────────────────
export const PrivacyPolicyPage: React.FC = () => {
  const { setActiveTab } = useShop();

  return (
    <div className="min-h-screen bg-[#F8F9FA]">

      {/* Hero header */}
      <div
        className="text-white py-14 px-4 relative overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #1A1A1A 0%, #2d0a08 50%, #922B21 100%)' }}
      >
        <div className="max-w-4xl mx-auto relative z-10">
          <button
            onClick={() => setActiveTab('home')}
            className="flex items-center gap-2 text-white/60 hover:text-white text-sm mb-6 transition-colors"
          >
            <ArrowLeft size={14} /> Back to Store
          </button>
          <div className="flex items-center gap-4 mb-4">
            <div className="w-14 h-14 rounded-2xl bg-[#F5A623]/20 border border-[#F5A623]/40 flex items-center justify-center">
              <Shield size={28} className="text-[#F5A623]" />
            </div>
            <div>
              <p className="text-[#F5A623] text-xs font-bold tracking-[3px] uppercase">Legal Document</p>
              <h1 className="font-heading text-2xl sm:text-4xl font-black text-white">Privacy Policy</h1>
            </div>
          </div>
          <p className="text-white/60 text-sm max-w-2xl leading-relaxed">
            This Privacy Policy describes how {COMPANY} collects, uses, stores, shares, and protects the personal information of customers and visitors of our website. Please read this document carefully before using our services.
          </p>
          <div className="flex flex-wrap gap-4 mt-5 text-xs text-white/50">
            <span>📅 Last Updated: <strong className="text-white/80">{LAST_UPDATED}</strong></span>
            <span>✅ Effective: <strong className="text-white/80">{EFFECTIVE}</strong></span>
            <span>🇳🇬 Governed by: <strong className="text-white/80">Nigeria Data Protection Act (NDPA) 2023</strong></span>
          </div>
        </div>
      </div>

      {/* Quick summary */}
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-[#F5A623]/10 border border-[#F5A623]/30 rounded-2xl p-6 mb-8">
          <h2 className="font-heading font-bold text-[#1A1A1A] mb-3 flex items-center gap-2">
            <span className="text-[#F5A623]">✦</span> Summary (Plain English)
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-gray-700">
            {[
              ['📊', 'We collect anonymous usage data to improve your shopping experience'],
              ['📍', 'Location data is used only at checkout to help fill your delivery address'],
              ['🔒', 'Your password is encrypted — we can never see it'],
              ['🛒', 'Order information is stored to process and deliver your purchases'],
              ['📧', 'We use your email to send order confirmations and updates'],
              ['🚫', 'We never sell your data to third parties'],
              ['✉️', 'You can request deletion of your account and data at any time'],
              ['🍪', 'We use functional cookies only — no advertising tracking cookies'],
            ].map(([icon, text], i) => (
              <div key={i} className="flex items-start gap-2 bg-white rounded-xl p-3 border border-[#F5A623]/20">
                <span className="text-base flex-shrink-0">{icon}</span>
                <p className="text-xs leading-relaxed">{text}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Table of contents */}
        <div className="bg-white rounded-2xl border border-red-100 p-5 mb-8 shadow-sm">
          <h2 className="font-heading font-bold text-[#1A1A1A] mb-4 text-sm">Table of Contents</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-sm">
            {[
              ['1',  'About Folsey Limited'],
              ['2',  'Scope of This Policy'],
              ['3',  'Legal Basis for Processing'],
              ['4',  'Information We Collect'],
              ['5',  'How We Collect Information'],
              ['6',  'How We Use Your Information'],
              ['7',  'Analytics and Usage Tracking'],
              ['8',  'Location Data'],
              ['9',  'Cookies and Local Storage'],
              ['10', 'Payment Processing'],
              ['11', 'Data Sharing and Disclosure'],
              ['12', 'Data Retention'],
              ['13', 'Data Security'],
              ['14', 'Your Rights Under NDPA 2023'],
              ['15', "Children's Privacy"],
              ['16', 'Third-Party Services'],
              ['17', 'International Data Transfers'],
              ['18', 'Changes to This Policy'],
              ['19', 'Complaints and Contact'],
              ['20', 'Definitions'],
            ].map(([num, title]) => (
              <div key={num} className="flex items-center gap-2 py-1.5 px-2 rounded-lg hover:bg-red-50 cursor-default">
                <span className="w-5 h-5 rounded-full bg-[#C0392B]/10 text-[#C0392B] text-[10px] font-bold flex items-center justify-center flex-shrink-0">{num}</span>
                <span className="text-gray-600 text-xs">{title}</span>
              </div>
            ))}
          </div>
        </div>

        {/* SECTIONS */}

        <PolicySection number="1" title="About Folsey Limited" defaultOpen>
          <P>Folsey Limited (hereinafter referred to as "we", "us", "our", "the Company", or "Folsey Limited") is a Nigerian fashion and retail business offering premium clothing, shoes, bags, accessories, and kids' fashion. We operate through our e-commerce website located at <strong>{WEBSITE}</strong>.</P>
          <P>Folsey Limited is owned and operated from Lagos, Nigeria. Our business is founded on the principles of quality, accessibility, and contemporary style.</P>
          <H>Contact Details</H>
          <P>If you have any questions about this Privacy Policy or how we handle your data, you may contact us through any of the following channels:</P>
          <ul>
            <Li><strong>Email:</strong> {CONTACT_EMAIL}</Li>
            <Li><strong>WhatsApp / Phone:</strong> {CONTACT_PHONE}</Li>
            <Li><strong>Website:</strong> {WEBSITE}</Li>
            <Li><strong>Business Address:</strong> {ADDRESS}</Li>
          </ul>
          <P>We aim to respond to all privacy-related enquiries within five (5) business days.</P>
        </PolicySection>

        <PolicySection number="2" title="Scope of This Policy">
          <P>This Privacy Policy applies to:</P>
          <ul>
            <Li>All visitors to our website at {WEBSITE}</Li>
            <Li>All registered users and account holders</Li>
            <Li>All customers who place orders, whether completed through Flutterwave payment or via WhatsApp</Li>
            <Li>All newsletter subscribers</Li>
            <Li>All persons who contact us via email, WhatsApp, or any other channel</Li>
          </ul>
          <P>This Policy does not apply to third-party websites, services, or platforms that may be linked to from our website. We encourage you to review the privacy policies of any third-party services you use.</P>
          <H>Acceptance of This Policy</H>
          <P>By accessing or using our website, placing an order, creating an account, or submitting any form on our platform, you acknowledge that you have read, understood, and agreed to this Privacy Policy. If you do not agree with this Policy, please refrain from using our website.</P>
          <H>Age of Consent</H>
          <P>Our services are intended for individuals who are eighteen (18) years of age or older. By using our website, you confirm that you are at least 18 years old. If you are under 18, you may use our website only with the supervision and consent of a parent or legal guardian.</P>
        </PolicySection>

        <PolicySection number="3" title="Legal Basis for Processing">
          <P>We process your personal data only where we have a valid legal basis to do so under the Nigeria Data Protection Act (NDPA) 2023 and applicable regulations.</P>
          <H>3.1 Contractual Necessity</H>
          <P>We process certain personal data because it is necessary to fulfil a contract with you, including processing your name, contact details, and delivery address to complete an order, as well as processing your payment information to charge you for products purchased.</P>
          <H>3.2 Legitimate Interests</H>
          <P>We process certain data based on our legitimate business interests, including understanding how customers use our website, detecting and preventing fraud, communicating with customers about their orders, conducting internal analytics, and maintaining records for business, tax, and accounting purposes.</P>
          <H>3.3 Consent</H>
          <P>Where we rely on your consent as the legal basis for processing your data, such as for sending promotional communications or newsletters, you have the right to withdraw your consent at any time by contacting us at {CONTACT_EMAIL}.</P>
          <H>3.4 Legal Obligation</H>
          <P>We may process your personal data where it is necessary to comply with a legal obligation to which we are subject, including laws relating to taxation, consumer protection, and anti-money laundering.</P>
        </PolicySection>

        <PolicySection number="4" title="Information We Collect">
          <P>We collect and process various categories of personal information depending on how you interact with our website:</P>
          <Table rows={[
            ['Identity Data',       'Full name, email address, phone number',                       'Account creation, order fulfilment, customer support'],
            ['Contact Data',        'Delivery address, city, state, country',                       'Order delivery, location-based services'],
            ['Transaction Data',    'Order ID, items purchased, order value, payment method',       'Order processing, financial records, reporting'],
            ['Payment Data',        'Processed by Flutterwave (we do not store card details)',      'Payment processing (handled by Flutterwave)'],
            ['Technical Data',      'IP address, browser type, device type, operating system',     'Security, fraud prevention, analytics'],
            ['Usage Data',          'Pages visited, products viewed, time spent, search queries',  'Analytics, improving user experience'],
            ['Location Data',       'City, state, approximate GPS coordinates (if provided)',       'Delivery address pre-fill, delivery planning'],
            ['Session Data',        'Session ID, session duration, navigation path',               'Anonymous analytics, bounce rate analysis'],
            ['Communication Data',  'Messages sent via WhatsApp or email',                         'Customer support, order coordination'],
            ['Preference Data',     'App settings, theme, currency, notification preferences',     'Personalisation, stored in browser locally'],
            ['Review Data',         'Product reviews, star ratings, comments',                      'Product quality improvement, displayed on site'],
            ['Newsletter Data',     'Email address only',                                           'Sending newsletters and promotional content'],
          ]} />
          <H>4.1 Special Categories of Data</H>
          <P>We do not intentionally collect any special categories of personal data (sensitive data), including data relating to racial or ethnic origin, political opinions, religious beliefs, health data, biometric data, or data concerning sexual orientation.</P>
          <H>4.2 Data You Voluntarily Provide</H>
          <P>Much of the data we hold is information you actively provide when you create an account, place an order, leave a review, subscribe to our newsletter, or contact our customer service team.</P>
        </PolicySection>

        <PolicySection number="5" title="How We Collect Information">
          <H>5.1 Direct Collection</H>
          <P>We collect information directly from you when you register an account, place an order, fill in the checkout form, subscribe to our newsletter, leave a product review, contact us, or participate in any promotions or surveys we run.</P>
          <H>5.2 Automatic Collection</H>
          <P>We automatically collect certain data when you visit our website, including through session tracking, event logging, IP address capture, and browser storage mechanisms (localStorage and sessionStorage).</P>
          <H>5.3 Collection from Third Parties</H>
          <P>We may receive information from third-party services including Google Sign-In (name and email for authentication), Flutterwave (transaction reference and payment status), and ip-api.com (approximate location from IP address for checkout pre-fill).</P>
        </PolicySection>

        <PolicySection number="6" title="How We Use Your Information">
          <H>6.1 Processing and Fulfilling Orders</H>
          <P>The primary purpose for which we collect your personal information is to process and fulfil orders you place on our website, including receiving and confirming your order, processing payment through Flutterwave, coordinating delivery, and updating you on delivery status via WhatsApp or email.</P>
          <H>6.2 Account Management</H>
          <P>If you create an account, we use your information to maintain your account, enable order history viewing, save your wishlist and preferences, and allow profile updates. Your password is stored in a cryptographically hashed format using bcrypt with a cost factor of 12.</P>
          <H>6.3 Customer Service and Communication</H>
          <P>We use your contact information to respond to enquiries, resolve complaints, provide technical support, and communicate about your orders via WhatsApp and email.</P>
          <H>6.4 Marketing and Promotional Communications</H>
          <P>With your consent, we may use your email address to send newsletters about new products, special offers, and promotions. You may unsubscribe at any time by contacting us at {CONTACT_EMAIL}.</P>
          <H>6.5 Website Improvement and Analytics</H>
          <P>We use anonymised and aggregated usage data to understand how customers interact with our website, identify popular products, and improve the shopping experience.</P>
          <H>6.6 Fraud Prevention and Security</H>
          <P>We use technical data including IP addresses to detect and prevent fraudulent transactions and unauthorised access attempts.</P>
          <H>6.7 Legal Compliance</H>
          <P>We may use and retain your personal information as necessary to comply with applicable laws and regulations, respond to lawful requests, and protect our legal rights.</P>
        </PolicySection>

        <PolicySection number="7" title="Analytics and Usage Tracking">
          <H>7.1 What We Track</H>
          <P>Folsey Limited operates a proprietary analytics system. We do not use Google Analytics, Facebook Pixel, or any third-party analytics service. The system tracks session starts and ends, page views, product views, add-to-cart events, wishlist events, search queries, and purchase events — all associated with an anonymous session identifier.</P>
          <H>7.2 How Analytics Data Is Stored</H>
          <P>All analytics events and session data are stored in our Neon PostgreSQL database. This data is retained for analytical purposes for a period of up to two (2) years.</P>
          <H>7.3 Anonymous by Default</H>
          <P>Our analytics system is designed to be anonymous by default. The session identifier is generated randomly in your browser's sessionStorage and is not linked to your name or email address unless you are logged in and make a purchase.</P>
          <H>7.4 No Third-Party Analytics</H>
          <P>We do not share your usage data with any third-party analytics providers, advertising networks, data brokers, or marketing platforms. Analytics data is used exclusively for internal business improvement.</P>
          <H>7.5 Analytics Always Active</H>
          <P>Our analytics system operates continuously regardless of your cookie consent choice, on the basis of our legitimate business interest in understanding how our website is used. The data collected is anonymous and does not include any directly identifying personal information.</P>
        </PolicySection>

        <PolicySection number="8" title="Location Data">
          <H>8.1 IP-Based Location Detection</H>
          <P>When you navigate to our checkout page and select the delivery option, our website sends a server-side request to the ip-api.com geolocation service using your IP address. This returns an approximate city and state which is used to pre-fill your delivery address form. The result is approximate and may be edited before order submission.</P>
          <H>8.2 GPS / Device Location</H>
          <P>Our checkout page offers an optional "Use GPS" feature which, with your explicit browser permission, uses your device's location capabilities to determine a more precise address via the OpenStreetMap Nominatim reverse-geocoding service.</P>
          <H>8.3 How Location Data Is Used</H>
          <P>Location data is used exclusively for pre-filling your delivery address at checkout and for providing aggregate delivery planning information. Your raw GPS coordinates are not stored in our database — only the resolved address components are stored.</P>
          <H>8.4 Opting Out</H>
          <P>You may opt out of GPS-based location detection by declining the browser permission prompt. You may opt out of IP-based detection by using a VPN. In both cases you can still manually enter your delivery address and complete your purchase normally.</P>
        </PolicySection>

        <PolicySection number="9" title="Cookies and Local Storage">
          <H>9.1 Cookies We Use</H>
          <Table rows={[
            ['Session Cookie',       'fs_sid (sessionStorage)',                'Anonymous analytics session identifier. Expires when browser tab is closed.'],
            ['Authentication Token', 'fs_token (localStorage)',                'JWT authentication token. Expires after 7 days.'],
            ['User Profile',         'fs_user_v2 (localStorage)',              'Your account information. Persists until you log out or clear browser data.'],
            ['Shopping Cart',        'fs_cart_v2 (localStorage)',              'Items in your shopping cart. Persists until cleared.'],
            ['Wishlist',             'fs_wishlist_v2 (localStorage)',          'Products saved to your wishlist. Persists until cleared.'],
            ['App Settings',         'fs_settings_v2 (localStorage)',          'Your display preferences (theme, currency, etc.). Persists until cleared.'],
            ['Notifications',        'fs_notifs_v2 (localStorage)',            'In-app notification history. Persists until cleared.'],
            ['Orders',               'fs_orders_v2 (localStorage)',            'Local copy of your order history. Persists until cleared.'],
            ['Products',             'fs_products_v2 (localStorage)',          'Cached product catalogue. Persists until cleared.'],
            ['Cookie Consent',       'fs_cookie_consent (localStorage)',       'Records whether you have acknowledged our cookie notice.'],
            ['Admin Status',         'fs_admin_v2 (localStorage)',             'Admin authentication flag. Persists until logged out.'],
          ]} />
          <H>9.2 Cookie Categories</H>
          <P><strong>Strictly Necessary:</strong> Authentication token and session identifier — essential for website function. <strong>Functional:</strong> Cart, wishlist, and settings — enable personalisation. <strong>Analytics:</strong> Anonymous session data — help us measure and improve site performance. We do not use advertising or tracking cookies.</P>
          <H>9.3 Managing Cookies</H>
          <P>You can control cookies through your browser settings (Chrome: Settings → Privacy → Cookies; Firefox: Options → Privacy; Safari: Preferences → Privacy; Edge: Settings → Cookies). Disabling cookies may affect website functionality.</P>
          <H>9.4 Local Storage</H>
          <P>Our website uses your browser's localStorage to store your cart, wishlist, account information, and preferences locally on your device. All keys are prefixed with "fs_". This data is not transmitted to any third party and can be cleared via your browser's DevTools (Application → Local Storage).</P>
        </PolicySection>

        <PolicySection number="10" title="Payment Processing">
          <H>10.1 Flutterwave</H>
          <P>All online payments are processed by Flutterwave Inc. When you make a payment, you enter your payment details directly into Flutterwave's secure interface. Folsey Limited does not collect, process, or store your payment card or bank account details at any point. We encourage you to review Flutterwave's Privacy Policy at <strong>flutterwave.com/privacy-policy</strong>.</P>
          <H>10.2 What We Receive from Flutterwave</H>
          <P>Upon payment completion, Flutterwave provides us with: a unique transaction reference number, the transaction status, the transaction amount and currency, and your name and email address as entered in Flutterwave's form.</P>
          <H>10.3 Payment Data Security</H>
          <P>Flutterwave is PCI-DSS compliant. All payment data is encrypted using SSL/TLS protocols. Our website enforces HTTPS and standard security headers to protect against common web vulnerabilities.</P>
          <H>10.4 WhatsApp Payments</H>
          <P>Customers may also complete orders via WhatsApp. Payment is arranged directly through WhatsApp's platform. Folsey Limited is responsible for data exchanged through WhatsApp orders in accordance with this Policy, and WhatsApp's own privacy policy also applies.</P>
          <H>10.5 Order Records</H>
          <P>We retain records of all completed transactions for a minimum of six (6) years in compliance with Nigerian tax and accounting laws.</P>
        </PolicySection>

        <PolicySection number="11" title="Data Sharing and Disclosure">
          <H>11.1 We Do Not Sell Your Data</H>
          <P>Folsey Limited does not sell, rent, trade, or otherwise commercially transfer your personal data to any third parties for their marketing or commercial purposes.</P>
          <H>11.2 Service Providers</H>
          <P>We may share your data with carefully selected third-party service providers including: Neon Inc. (database hosting, US), Vercel Inc. (web hosting, London), Cloudinary Inc. (image hosting, admin use only), Flutterwave Inc. (payment processing), Google LLC (authentication), ip-api.com (IP geolocation, server-side), OpenStreetMap Nominatim (reverse geocoding, GPS feature), WhatsApp/Meta (customer communication), and Resend Inc. (transactional email, if configured). All providers are contractually bound to process your data only on our instructions.</P>
          <H>11.3 Legal Requirements</H>
          <P>We may disclose your personal information where required to comply with applicable law, enforce our Terms of Service, protect the rights or safety of Folsey Limited or its customers, or detect and prevent fraud or security issues.</P>
          <H>11.4 Business Transfers</H>
          <P>In the event of a merger, acquisition, or sale of assets, your personal data may be transferred as part of that transaction. We will notify you of any change in ownership or uses of your personal data.</P>
        </PolicySection>

        <PolicySection number="12" title="Data Retention">
          <Table rows={[
            ['Account Information',    'Name, email, phone, password hash',      'For the duration of your account, plus 1 year after deletion'],
            ['Order Records',          'Order details, delivery address, amount', 'Minimum 6 years (Nigerian tax law compliance)'],
            ['Payment References',     'Flutterwave transaction IDs',            'Minimum 6 years'],
            ['Analytics Sessions',     'Anonymous session data',                 'Maximum 2 years'],
            ['Analytics Events',       'Anonymous event data',                   'Maximum 2 years'],
            ['Product Reviews',        'Review text, rating, username',          'Until you request deletion or account is deleted'],
            ['Newsletter Subscribers', 'Email address only',                     'Until you unsubscribe or request deletion'],
            ['Communication Records',  'Emails and WhatsApp messages',           'Up to 2 years for customer service purposes'],
            ['Security Logs',          'Authentication events, IP logs',         'Up to 90 days'],
          ]} />
          <H>Deletion Upon Request</H>
          <P>Subject to overriding legal obligations, we will delete your personal data upon a valid deletion request made in accordance with Section 14 of this Policy. Anonymised analytics data may be retained even after deletion as it no longer constitutes personal data.</P>
        </PolicySection>

        <PolicySection number="13" title="Data Security">
          <H>13.1 Technical Safeguards</H>
          <P>We implement HTTPS encryption on all pages, bcrypt password hashing (cost factor 12), JWT authentication (HS256, 7-day expiry), input validation and sanitisation on all API endpoints, rate limiting on authentication endpoints (10 requests/minute per IP), standard security headers (X-Content-Type-Options, X-Frame-Options, X-XSS-Protection, Referrer-Policy, CSP), and restricted database access over encrypted authenticated connections.</P>
          <H>13.2 Organisational Safeguards</H>
          <P>Access to customer data is restricted to authorised personnel on a need-to-know basis. We regularly review our security practices, use trusted reputable service providers, and do not retain payment card details.</P>
          <H>13.3 Breach Notification</H>
          <P>In the event of a personal data breach likely to result in risk to your rights, we will notify you and the relevant regulatory authorities as required under the NDPA 2023, without undue delay and where feasible within 72 hours of becoming aware.</P>
        </PolicySection>

        <PolicySection number="14" title="Your Rights Under NDPA 2023">
          <P>The Nigeria Data Protection Act (NDPA) 2023 grants Nigerian data subjects the following rights:</P>
          <H>14.1 Right of Access</H>
          <P>You have the right to obtain confirmation of whether we process your personal data and to receive a copy of that data along with information about the purposes, categories, recipients, and retention period.</P>
          <H>14.2 Right to Rectification</H>
          <P>You have the right to require us to rectify inaccurate personal data without undue delay, and to have incomplete data completed.</P>
          <H>14.3 Right to Erasure</H>
          <P>You have the right to request erasure of personal data in certain circumstances, including where the data is no longer necessary for the purposes collected, where you withdraw consent, or where the data has been unlawfully processed. This right is subject to legal retention requirements such as financial records for tax purposes.</P>
          <H>14.4 Right to Restriction</H>
          <P>You have the right to request restriction of processing in certain circumstances, such as where you contest data accuracy or where processing is unlawful.</P>
          <H>14.5 Right to Data Portability</H>
          <P>Where processing is based on consent or contract and carried out by automated means, you have the right to receive your personal data in a structured, commonly used, machine-readable format.</P>
          <H>14.6 Right to Object</H>
          <P>You have the right to object to processing based on legitimate interests. We will cease processing unless we can demonstrate compelling legitimate grounds that override your interests.</P>
          <H>14.7 How to Exercise Your Rights</H>
          <P>Contact us at <strong>{CONTACT_EMAIL}</strong> or <strong>{CONTACT_PHONE}</strong>. We will respond within thirty (30) days. You may also delete your account directly through Settings → Account → Delete Account, though financial records required by law will be retained.</P>
        </PolicySection>

        <PolicySection number="15" title="Children's Privacy">
          <P>Our website and services are not directed to children under the age of eighteen (18) years. We do not knowingly collect personal data from children. If you are a parent or guardian who believes their child has provided us with personal information without consent, please contact us immediately at {CONTACT_EMAIL} and we will delete such information from our records.</P>
        </PolicySection>

        <PolicySection number="16" title="Third-Party Services">
          <Table rows={[
            ['Google Sign-In',         'Provides OAuth authentication',                    'https://policies.google.com/privacy'],
            ['Google Fonts',           'Loads Cormorant Garamond and Inter typefaces',    'https://policies.google.com/privacy'],
            ['Flutterwave',            'Payment processing',                               'https://flutterwave.com/privacy-policy'],
            ['Cloudinary',             'Image hosting (admin use only)',                   'https://cloudinary.com/privacy'],
            ['Vercel',                 'Website hosting and edge delivery',                'https://vercel.com/legal/privacy-policy'],
            ['Neon Inc.',              'PostgreSQL database hosting',                      'https://neon.tech/privacy'],
            ['ip-api.com',             'IP geolocation (server-side, checkout only)',      'https://ip-api.com/docs/legal'],
            ['OpenStreetMap Nominatim','Reverse geocoding (GPS checkout feature)',         'https://osmfoundation.org/wiki/Privacy_Policy'],
            ['WhatsApp (Meta)',         'Customer communication and order coordination',   'https://www.whatsapp.com/legal/privacy-policy'],
            ['Resend Inc.',            'Transactional email (admin notifications)',        'https://resend.com/privacy'],
          ]} />
        </PolicySection>

        <PolicySection number="17" title="International Data Transfers">
          <P>Our use of third-party service providers means your personal data may be transferred to countries outside Nigeria, including the United States (Neon database hosting) and the United Kingdom (Vercel web hosting). We ensure appropriate safeguards are in place including standard contractual clauses (data processing agreements) and transferring data only to providers subject to equivalent data protection standards.</P>
          <P>We process personal data in compliance with the Nigeria Data Protection Act 2023 and the regulations issued by the Nigeria Data Protection Commission (NDPC).</P>
        </PolicySection>

        <PolicySection number="18" title="Changes to This Policy">
          <P>We reserve the right to modify or update this Privacy Policy at any time. We will post the updated Policy with a new "Last Updated" date. Where we make material changes, we will take reasonable steps to notify you, including displaying a prominent notice on our website or sending an email notification where you have an account. Your continued use of our website after changes are posted constitutes your acceptance of those changes.</P>
          <P>This is Version 1.0 of the Folsey Limited Privacy Policy, effective from {EFFECTIVE}. Previous versions are available upon request by contacting us at {CONTACT_EMAIL}.</P>
        </PolicySection>

        <PolicySection number="19" title="Complaints and Contact">
          <P>If you have any questions, concerns, or complaints about this Privacy Policy, please contact us:</P>
          <ul>
            <Li><strong>Business Name:</strong> {COMPANY}</Li>
            <Li><strong>Email:</strong> {CONTACT_EMAIL}</Li>
            <Li><strong>WhatsApp:</strong> {CONTACT_PHONE}</Li>
            <Li><strong>Website:</strong> {WEBSITE}</Li>
            <Li><strong>Address:</strong> {ADDRESS}</Li>
          </ul>
          <P>We will endeavour to respond within five (5) business days. If you are not satisfied with our response, you have the right to lodge a complaint with the Nigeria Data Protection Commission (NDPC) at ndpc.gov.ng or info@ndpc.gov.ng.</P>
        </PolicySection>

        <PolicySection number="20" title="Definitions">
          <ul>
            <Li><strong>"Personal Data"</strong> — any information relating to an identified or identifiable natural person.</Li>
            <Li><strong>"Processing"</strong> — any operation performed on personal data, including collection, storage, use, disclosure, or deletion.</Li>
            <Li><strong>"Data Controller"</strong> — the entity that determines the purposes and means of processing. For this Policy, Folsey Limited is the Data Controller.</Li>
            <Li><strong>"Data Processor"</strong> — a natural or legal person who processes personal data on behalf of the Data Controller.</Li>
            <Li><strong>"Data Subject"</strong> — an identified or identifiable natural person whose personal data is processed.</Li>
            <Li><strong>"Consent"</strong> — freely given, specific, informed, and unambiguous agreement to data processing.</Li>
            <Li><strong>"NDPA 2023"</strong> — the Nigeria Data Protection Act 2023.</Li>
            <Li><strong>"NDPC"</strong> — the Nigeria Data Protection Commission.</Li>
            <Li><strong>"JWT"</strong> — JSON Web Token, used for authentication.</Li>
            <Li><strong>"Bcrypt"</strong> — a password-hashing function used to securely store passwords.</Li>
            <Li><strong>"LocalStorage"</strong> — a browser feature that stores data persistently on a user's device.</Li>
            <Li><strong>"SessionStorage"</strong> — a browser feature that stores data for the duration of a page session.</Li>
          </ul>
        </PolicySection>

        {/* Footer */}
        <div className="mt-10 bg-gradient-to-r from-[#922B21] to-[#C0392B] rounded-2xl p-6 text-white text-center">
          <Shield size={32} className="mx-auto mb-3 text-[#F5A623]" />
          <h3 className="font-heading font-bold text-lg mb-2">Your Privacy Matters to Us</h3>
          <p className="text-white/70 text-sm max-w-md mx-auto mb-4">
            Folsey Limited is committed to protecting your personal information and respecting your privacy rights under the Nigeria Data Protection Act 2023.
          </p>
          <p className="text-white/50 text-xs">
            Last Updated: {LAST_UPDATED} · Effective: {EFFECTIVE} · Version 1.0
          </p>
          <p className="text-white/50 text-xs mt-1">
            Questions? Contact us at {CONTACT_EMAIL} or {CONTACT_PHONE}
          </p>
          <button
            onClick={() => setActiveTab('home')}
            className="mt-4 bg-[#F5A623] hover:bg-[#d4860e] text-[#1A1A1A] font-bold px-6 py-2.5 rounded-full text-sm transition-all active:scale-95"
          >
            Return to Store
          </button>
        </div>
      </div>
    </div>
  );
};
