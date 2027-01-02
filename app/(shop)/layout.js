import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import WhatsAppButton from '@/components/WhatsAppButton';
import { getNavCategories } from '@/lib/navCategories';
import { getSiteSettings } from '@/lib/siteSettings';

export default async function ShopLayout({ children }) {
  const [categories, settings] = await Promise.all([
    getNavCategories().catch(() => []),
    getSiteSettings().catch(() => ({})),
  ]);

  return (
    <div className="min-h-screen flex flex-col bg-[#FFF8F1] text-[#261E1C]">
      <Navbar
        categories={categories}
        whatsappNumber={settings?.whatsapp}
        instagram={settings?.instagram}
      />
      <main className="flex-1">{children}</main>
      <Footer />
      <WhatsAppButton phone={settings?.whatsapp} />
    </div>
  );
}
