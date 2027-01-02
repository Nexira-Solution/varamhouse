import './globals.css';
import { Cormorant_Garamond, Playfair_Display, Outfit, Allura } from 'next/font/google';
import { Toaster } from 'react-hot-toast';
import { CartProvider } from '@/components/CartContext';
import { WishlistProvider } from '@/components/WhishlistContext';
import SmoothScrollProvider from '@/components/SmoothScroll';
import { getSiteSettings } from '@/lib/siteSettings';

// Heading / title fonts preserved unchanged
const display = Cormorant_Garamond({
  subsets: ['latin'],
  variable: '--font-display',
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
  display: 'swap',
});

const heading = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-heading',
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
  display: 'swap',
});

// Regular text font switched consistently to Outfit
const body = Outfit({
  subsets: ['latin'],
  variable: '--font-body',
  weight: ['300', '400', '500', '600', '700'],
  display: 'swap',
});

const script = Allura({
  subsets: ['latin'],
  variable: '--font-script',
  weight: ['400'],
  display: 'swap',
});

const SITE_NAME = 'Varam House';
const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://varamhouse.in').replace(/\/+$/, '');
const DEFAULT_TITLE = 'Varam House | Premium Ethnic Wear & Fashion Boutique';
const DEFAULT_DESCRIPTION =
  'Discover elegant sarees, kurtis, ethnic wear, dresses and accessories at Varam House. Explore timeless Indian fashion and curated boutique collections.';

export async function generateMetadata() {
  const settings = await getSiteSettings().catch(() => null);
  const title =
    settings?.seoTitle && !/palaniappa/i.test(settings.seoTitle)
      ? settings.seoTitle
      : DEFAULT_TITLE;
  const description =
    settings?.seoDescription && !/palaniappa/i.test(settings.seoDescription)
      ? settings.seoDescription
      : DEFAULT_DESCRIPTION;

  return {
    metadataBase: new URL(SITE_URL),
    title: { default: title, template: `%s | ${SITE_NAME}` },
    description,
    applicationName: SITE_NAME,
    generator: 'Next.js',
    authors: [{ name: SITE_NAME, url: SITE_URL }],
    creator: SITE_NAME,
    publisher: SITE_NAME,
    category: 'shopping',
    alternates: { canonical: '/' },
    keywords: [
      'Varam House',
      'Premium Ethnic Wear',
      'Curated Fashion Boutique',
      'Indian sarees online',
      'designer kurtis',
      'ethnic dresses women',
      'fusion wear India',
      'boutique accessories',
    ],
    formatDetection: { email: false, address: false, telephone: false },
    openGraph: {
      title,
      description,
      siteName: SITE_NAME,
      type: 'website',
      locale: 'en_IN',
      url: SITE_URL,
      images: ['/logo.png?v=varam'],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: ['/logo.png?v=varam'],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-image-preview': 'large',
        'max-snippet': -1,
        'max-video-preview': -1,
      },
    },
    icons: {
      icon: '/logo.png?v=varam',
      shortcut: '/logo.png?v=varam',
      apple: '/logo.png?v=varam',
    },
  };
}

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#211B1B',
};

export default async function RootLayout({ children }) {
  const settings = await getSiteSettings().catch(() => null);
  const storeName =
    settings?.storeName && !/palaniappa/i.test(settings.storeName)
      ? settings.storeName
      : SITE_NAME;
  const logoUrl = `${SITE_URL}/logo.png`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': ['Organization', 'ClothingStore'],
        '@id': `${SITE_URL}/#organization`,
        name: storeName,
        url: SITE_URL,
        logo: logoUrl,
        email: 'archana90biotech@gmail.com',
        telephone: '+919790908654',
        address: {
          '@type': 'PostalAddress',
          streetAddress: 'No.32, 7th Main Road, 3rd Cross Street, ICL Home Town, Noombal',
          addressLocality: 'Chennai',
          addressRegion: 'Tamil Nadu',
          postalCode: '600077',
          addressCountry: 'IN',
        },
        sameAs: settings?.instagram ? [settings.instagram] : [],
      },
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        url: SITE_URL,
        name: storeName,
        inLanguage: 'en-IN',
        potentialAction: {
          '@type': 'SearchAction',
          target: `${SITE_URL}/search?q={search_term_string}`,
          'query-input': 'required name=search_term_string',
        },
        publisher: { '@id': `${SITE_URL}/#organization` },
      },
    ],
  };

  return (
    <html
      lang="en-IN"
      className={`${display.variable} ${heading.variable} ${body.variable} ${script.variable}`}
    >
      <body className="font-body antialiased bg-[#FFF8F1] text-[#261E1C] selection:bg-[#EFC0AB] selection:text-[#211B1B]">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
        />

        <SmoothScrollProvider>
          <CartProvider>
            <WishlistProvider>{children}</WishlistProvider>
          </CartProvider>
        </SmoothScrollProvider>

        <Toaster
          position="top-center"
          toastOptions={{
            style: {
              fontFamily: 'var(--font-body), Outfit, sans-serif',
              background: '#211B1B',
              color: '#FFF8F1',
              border: '1px solid rgba(239, 192, 171, 0.35)',
              borderRadius: '2px',
              fontSize: '12.5px',
              fontWeight: '400',
              letterSpacing: '0.02em',
              padding: '12px 18px',
            },
            success: {
              iconTheme: { primary: '#EFC0AB', secondary: '#211B1B' },
            },
            error: {
              iconTheme: { primary: '#E89B84', secondary: '#211B1B' },
            },
          }}
        />
      </body>
    </html>
  );
}
