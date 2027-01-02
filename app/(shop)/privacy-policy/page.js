import { FloralDivider } from '@/components/MotionPrimitives';

export const metadata = {
  title: 'Privacy Policy',
};

export default function PrivacyPolicyPage() {
  return (
    <div className="bg-[#FFF8F1] min-h-screen py-16 sm:py-24">
      <div className="max-w-3xl mx-auto px-5 sm:px-8">
        <div className="text-center mb-12">
          <p className="vh-eyebrow">Legal</p>
          <h1 className="font-display text-4xl sm:text-5xl text-[#211B1B] mt-2">Privacy Policy</h1>
          <FloralDivider className="mt-4" />
        </div>
        <article className="bg-white border border-[#E8D6CB] p-8 sm:p-12 rounded-[2px] space-y-6 text-sm leading-relaxed text-[#79665D]">
          <p>
            Varam House respects your privacy and is committed to protecting the personal details you share while browsing or placing orders on our boutique storefront.
          </p>
          <div>
            <h2 className="font-display text-2xl text-[#211B1B] mb-2">Information We Collect</h2>
            <p>
              When you place an order, we collect your name, phone number, email (optional), and shipping address solely to process, ship, and support your order. Payment details are securely processed by Razorpay and are never stored on our servers.
            </p>
          </div>
          <div>
            <h2 className="font-display text-2xl text-[#211B1B] mb-2">How We Use Your Information</h2>
            <p>
              Your details are used to confirm orders, send dispatch updates, calculate delivery fees, and answer customer care enquiries. We do not sell or trade your personal information to third parties.
            </p>
          </div>
        </article>
      </div>
    </div>
  );
}
