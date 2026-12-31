import { useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export default function InfoModal() {
  const { infoModal, setInfoModal, pushToast } = useStore();
  const [supportName, setSupportName] = useState('');
  const [supportEmail, setSupportEmail] = useState('');
  const [supportMessage, setSupportMessage] = useState('');
  const [sent, setSent] = useState(false);

  const handleClose = () => {
    setInfoModal(null);
    setSent(false);
  };

  const handleSupportSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!supportEmail.trim() || !supportMessage.trim()) return;
    setSent(true);
    setSupportName('');
    setSupportEmail('');
    setSupportMessage('');
    pushToast('Support request received', 'Our concierge replies within 24 hours', 'accent');
  };

  const titles: Record<string, string> = {
    about: 'About NEXORA',
    support: 'Customer Support',
    privacy: 'Privacy Policy',
    terms: 'Terms & Conditions',
  };

  return (
    <AnimatePresence>
      {infoModal && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={handleClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={titles[infoModal]}
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl max-h-[85vh] overflow-y-auto rounded-3xl border border-[#25282D] bg-[#111316] p-7 shadow-2xl"
          >
            <div className="flex items-center justify-between pb-5 border-b border-[#25282D]">
              <h2 className="font-display text-2xl font-semibold text-[#F5F5F5]">
                {titles[infoModal]}
              </h2>
              <button
                type="button"
                onClick={handleClose}
                aria-label="Close modal"
                className="flex h-9 w-9 items-center justify-center rounded-full text-[#92969E] hover:bg-[#171A1F] hover:text-[#F5F5F5] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-6 space-y-4 text-sm leading-relaxed text-[#92969E]">
              {infoModal === 'about' && (
                <>
                  <p>
                    NEXORA was built around a singular conviction: digital shopping should feel as
                    tactile, intentional, and inspiring as holding machined hardware in a quiet
                    studio.
                  </p>
                  <p>
                    Every product in our collection—from reference wireless acoustics to titanium
                    wearables and architectural footwear—is selected for precision geometry,
                    long-term durability, and understated visual restraint.
                  </p>
                  <p className="text-[#64748B] text-xs pt-2 border-t border-[#25282D]">
                    NEXORA · The Future of Shopping. Global studios in Tokyo, Zurich, and New York.
                  </p>
                </>
              )}

              {infoModal === 'support' &&
                (sent ? (
                  <div className="flex flex-col items-center py-8 text-center">
                    <CheckCircle2 className="h-10 w-10 text-[#B8C7D9]" />
                    <h3 className="font-display mt-3 text-lg font-semibold text-[#F5F5F5]">
                      Message received
                    </h3>
                    <p className="mt-1.5 max-w-xs text-xs text-[#92969E]">
                      Thank you for reaching out to NEXORA Concierge. A specialist will follow up
                      shortly.
                    </p>
                  </div>
                ) : (
                  <form onSubmit={handleSupportSubmit} className="space-y-4">
                    <p className="text-[#92969E]">
                      Need help with sizing, 3D previews, warranty coverage, or an existing order?
                      Send us a direct note below.
                    </p>
                    <input
                      type="text"
                      value={supportName}
                      onChange={(e) => setSupportName(e.target.value)}
                      placeholder="Your name"
                      className="h-11 w-full rounded-xl border border-[#25282D] bg-[#171A1F] px-3.5 text-sm text-[#F5F5F5] placeholder:text-[#64748B] focus:border-[#B8C7D9]/60 focus:outline-none"
                    />
                    <input
                      type="email"
                      required
                      value={supportEmail}
                      onChange={(e) => setSupportEmail(e.target.value)}
                      placeholder="Email address *"
                      className="h-11 w-full rounded-xl border border-[#25282D] bg-[#171A1F] px-3.5 text-sm text-[#F5F5F5] placeholder:text-[#64748B] focus:border-[#B8C7D9]/60 focus:outline-none"
                    />
                    <textarea
                      required
                      rows={4}
                      value={supportMessage}
                      onChange={(e) => setSupportMessage(e.target.value)}
                      placeholder="How can we assist you?"
                      className="w-full rounded-xl border border-[#25282D] bg-[#171A1F] p-3.5 text-sm text-[#F5F5F5] placeholder:text-[#64748B] focus:border-[#B8C7D9]/60 focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="h-11 w-full rounded-full bg-[#F5F5F5] text-sm font-semibold text-[#090A0C] cursor-pointer hover:bg-[#B8C7D9] transition-colors"
                    >
                      Send Message
                    </button>
                  </form>
                ))}

              {infoModal === 'privacy' && (
                <>
                  <p>
                    Your privacy is fundamental to the NEXORA experience. In this browser-first
                    storefront, your shopping bag, wishlist, saved guest preferences, newsletter
                    email, and order history are stored solely inside your device&apos;s local
                    storage.
                  </p>
                  <p>
                    We do not transmit personal contact details, payment numbers, or browsing
                    history to external advertising networks or third-party data brokers.
                  </p>
                  <p>
                    You may clear saved site data at any time via your browser settings to remove
                    all stored preferences and order receipts instantly.
                  </p>
                </>
              )}

              {infoModal === 'terms' && (
                <>
                  <p>
                    All products, pricing, specifications, and discount offers displayed in the
                    NEXORA showcase are presented for interactive storefront demonstration and guest
                    checkout preview.
                  </p>
                  <p>
                    Orders placed during checkout generate a local receipt reference stored in your
                    browser&apos;s Order History. No real financial transaction or shipment charge
                    is executed.
                  </p>
                  <p>
                    NEXORA designs, studio imagery, and interactive 3D visualizations remain the
                    intellectual property of the showcase experience.
                  </p>
                </>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
