import { FloralDivider } from '@/components/MotionPrimitives';

export const metadata = {
  title: 'Terms of Service',
};

export default function TermsPage() {
  return (
    <div className="bg-[#FFF8F1] min-h-screen py-16 sm:py-24">
      <div className="max-w-3xl mx-auto px-5 sm:px-8">
        <div className="text-center mb-12">
          <p className="vh-eyebrow">Legal</p>
          <h1 className="font-display text-4xl sm:text-5xl text-[#211B1B] mt-2">Terms of Service</h1>
          <FloralDivider className="mt-4" />
        </div>
        <article className="bg-white border border-[#E8D6CB] p-8 sm:p-12 rounded-[2px] space-y-6 text-sm leading-relaxed text-[#79665D]">
          <p>
            Welcome to Varam House. By browsing or purchasing from our online boutique, you agree to the following terms governing orders, pricing, and product care.
          </p>
          <div>
            <h2 className="font-display text-2xl text-[#211B1B] mb-2">Product Imagery &amp; Colours</h2>
            <p>
              We make every effort to photograph our sarees, kurtis, and garments in natural warm light. Slight variations in hue may occur due to screen calibration or handcrafted textile characteristics.
            </p>
          </div>
          <div>
            <h2 className="font-display text-2xl text-[#211B1B] mb-2">Orders &amp; Pricing</h2>
            <p>
              All prices are displayed in Indian Rupees (INR) and verified server-side at checkout. Orders are confirmed only after successful payment or order verification.
            </p>
          </div>
        </article>
      </div>
    </div>
  );
}
