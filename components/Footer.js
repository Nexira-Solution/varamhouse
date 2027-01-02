import Link from 'next/link';
import { MapPin } from 'lucide-react';
import { dbConnect } from '@/lib/mongodb';
import Settings from '@/models/Settings';
import Category from '@/models/Category';
import FooterLinks from './FooterLinks';
import BrandLogo from './BrandLogo';

async function getFooterData() {
  try {
    await dbConnect();
    const [settings, categories] = await Promise.all([
      Settings.findOne({ key: 'global' })
        .select('storeName whatsapp phone email instagram address')
        .lean(),
      Category.find({ isActive: true, parent: null })
        .sort({ sortOrder: 1, name: 1 })
        .select('name slug')
        .limit(8)
        .lean(),
    ]);

    return {
      settings: settings ? JSON.parse(JSON.stringify(settings)) : null,
      categories: JSON.parse(JSON.stringify(categories)),
    };
  } catch {
    return { settings: null, categories: [] };
  }
}

export default async function Footer() {
  const { settings, categories } = await getFooterData();

  // Pull live data directly from Admin Panel Settings & Categories
  const storeName = settings?.storeName || '';
  const whatsapp = settings?.whatsapp ? String(settings.whatsapp).replace(/\D/g, '') : '';
  const phoneDisplay = settings?.phone || (whatsapp ? whatsapp.slice(-10) : '');
  const phones = phoneDisplay ? [phoneDisplay] : [];
  const email = settings?.email || '';
  const address = settings?.address || '';
  const socials = settings?.instagram
    ? [{ key: 'instagram', label: 'Instagram', href: settings.instagram }]
    : [];

  const quickLinks = [
    { label: 'Home', href: '/' },
    { label: 'Collections', href: '/products' },
    { label: 'Our Story', href: '/about' },
    { label: 'Track Order', href: '/orders' },
    { label: 'Gallery', href: '/gallery' },
    { label: 'Contact Us', href: '/contact' },
    { label: 'FAQ', href: '/faq' },
  ];

  return (
    <footer
      className="relative bg-[#211B1B] text-[#FFF8F1] font-body overflow-hidden"
      style={{ borderTop: '1px solid rgba(239, 192, 171, 0.2)' }}
    >
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute -right-12 -bottom-12 w-72 h-72 opacity-[0.045] text-[#EFC0AB]"
        viewBox="0 0 200 200"
        fill="none"
      >
        <path
          d="M100 180C100 120 140 70 185 35M100 180C100 120 60 70 15 35M100 180V20M100 95C130 90 152 72 162 50M100 95C70 90 48 72 38 50M100 135C128 128 148 112 158 92M100 135C72 128 52 112 42 92"
          stroke="currentColor"
          strokeWidth="1.5"
        />
      </svg>

      <div className="relative max-w-[1320px] mx-auto px-5 sm:px-8 pt-16 pb-12">
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-10 sm:gap-8">
          <div className="sm:col-span-4 pr-0 sm:pr-6">
            <Link href="/" className="inline-block mb-4" aria-label={storeName || 'Home'}>
              <BrandLogo heightClass="h-20 sm:h-24" width={320} height={128} tone="dark" />
            </Link>
            <p className="font-display italic text-xl text-[#EFC0AB] mb-3">
              Where Tradition Meets Elegance
            </p>
            <p className="font-body text-[13.5px] leading-relaxed text-[#FFF8F1]/72 max-w-[340px]">
              Curated Indian ethnic &amp; contemporary fashion crafted for every woman who values grace, comfort, and timeless artistry.
            </p>

            {address && (
              <div className="flex items-start gap-2.5 mt-5 text-[13px] text-[#FFF8F1]/75">
                <MapPin size={15} strokeWidth={1.5} className="text-[#EFC0AB] shrink-0 mt-0.5" />
                <span className="leading-relaxed">{address}</span>
              </div>
            )}
          </div>

          <FooterLinks
            quickLinks={quickLinks}
            categories={categories}
            whatsapp={whatsapp}
            socials={socials}
            phones={phones}
            email={email}
          />
        </div>

        {/* Bottom signature bar — Nexira Solution credit stays static frontend text */}
        <div className="mt-14 pt-6 border-t border-[#EFC0AB]/15 flex flex-col sm:flex-row items-center justify-between gap-4 text-[12.5px] text-[#FFF8F1]/65">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-5 gap-y-1">
            <span>© {new Date().getFullYear()} {storeName || 'Varam House'}. All rights reserved.</span>
            <Link href="/privacy-policy" className="hover:text-[#EFC0AB] transition-colors">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-[#EFC0AB] transition-colors">
              Terms of Service
            </Link>
          </div>
          <a
            href="https://www.nexirasolution.in"
            target="_blank"
            rel="noreferrer"
            className="text-[12.5px] text-[#FFF8F1]/72 hover:text-[#EFC0AB] transition-colors"
          >
            Crafted &amp; Designed by{' '}
            <span className="font-medium text-[#EFC0AB]">Nexira Solution</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
