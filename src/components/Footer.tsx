import { useState, type FormEvent } from 'react';
import { ArrowRight, Check, Globe, Instagram, Mail, Share2, Youtube } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import MagneticButton from './MagneticButton';

export default function Footer() {
  const {
    navigateHome,
    navigateShop,
    setInfoModal,
    newsletterEmail,
    subscribeNewsletter,
    pushToast,
  } = useStore();
  const [emailInput, setEmailInput] = useState(newsletterEmail ?? '');

  const handleSubscribe = (e: FormEvent) => {
    e.preventDefault();
    if (subscribeNewsletter(emailInput)) {
      setEmailInput('');
    }
  };

  const handleSocial = (platform: string) => {
    pushToast(`NEXORA on ${platform}`, '@nexorastudio', 'default');
  };

  return (
    <footer className="relative border-t border-[#25282D] bg-[#090A0C]">
      <div className="mx-auto max-w-[1360px] px-5 pt-16 pb-10 sm:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-4">
            <button
              type="button"
              onClick={() => navigateHome()}
              className="flex items-center gap-2.5 cursor-pointer"
            >
              <svg viewBox="0 0 28 28" className="h-6 w-6" aria-hidden="true">
                <defs>
                  <linearGradient id="nxFootLogo" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#F5F5F5" />
                    <stop offset="100%" stopColor="#64748B" />
                  </linearGradient>
                </defs>
                <rect
                  x="1.5"
                  y="1.5"
                  width="25"
                  height="25"
                  rx="6"
                  fill="rgba(184,199,217,0.06)"
                  stroke="url(#nxFootLogo)"
                  strokeWidth="1.5"
                />
                <path
                  d="M8.5 19.5V8.5L19.5 19.5V8.5"
                  fill="none"
                  stroke="#F5F5F5"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span className="font-display text-lg font-semibold tracking-[0.22em] text-[#F5F5F5]">
                NEXORA
              </span>
            </button>
            <p className="mt-4 max-w-[34ch] text-sm leading-relaxed text-[#92969E]">
              The Future of Shopping. Precision hardware, spatial acoustics, and modern essentials
              built for people who live beyond the ordinary.
            </p>

            {/* Social Icons */}
            <div className="mt-6 flex items-center gap-2.5">
              {[
                { label: 'Instagram', icon: Instagram },
                { label: 'YouTube', icon: Youtube },
                { label: 'Journal', icon: Globe },
                { label: 'Share', icon: Share2 },
              ].map((s) => {
                const Icon = s.icon;
                return (
                  <button
                    key={s.label}
                    type="button"
                    aria-label={s.label}
                    onClick={() => handleSocial(s.label)}
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-[#25282D] bg-[#111316] text-[#92969E] transition-colors hover:border-[#64748B] hover:text-[#F5F5F5] cursor-pointer"
                  >
                    <Icon className="h-4 w-4" />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Navigation Columns */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-2 lg:col-span-4">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#F5F5F5]">
                Explore
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#92969E]">
                <li>
                  <button
                    type="button"
                    onClick={() => navigateShop({ category: 'all', newOnly: false })}
                    className="hover:text-[#F5F5F5] transition-colors cursor-pointer"
                  >
                    Shop All
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigateShop({ category: 'all', newOnly: true })}
                    className="hover:text-[#F5F5F5] transition-colors cursor-pointer"
                  >
                    New Arrivals
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigateHome('categories')}
                    className="hover:text-[#F5F5F5] transition-colors cursor-pointer"
                  >
                    Categories
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigateHome('featured')}
                    className="hover:text-[#F5F5F5] transition-colors cursor-pointer"
                  >
                    Featured Releases
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#F5F5F5]">
                Company
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#92969E]">
                <li>
                  <button
                    type="button"
                    onClick={() => setInfoModal('about')}
                    className="hover:text-[#F5F5F5] transition-colors cursor-pointer"
                  >
                    About Us
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setInfoModal('support')}
                    className="hover:text-[#F5F5F5] transition-colors cursor-pointer"
                  >
                    Customer Support
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setInfoModal('privacy')}
                    className="hover:text-[#F5F5F5] transition-colors cursor-pointer"
                  >
                    Privacy Policy
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setInfoModal('terms')}
                    className="hover:text-[#F5F5F5] transition-colors cursor-pointer"
                  >
                    Terms & Conditions
                  </button>
                </li>
              </ul>
            </div>
          </div>

          {/* Newsletter Column */}
          <div className="lg:col-span-4">
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#F5F5F5]">
              Private Releases
            </h3>
            <p className="mt-4 text-sm text-[#92969E]">
              Receive quiet dispatches for limited hardware drops and spatial studio editions.
            </p>

            {newsletterEmail ? (
              <div className="mt-5 flex items-center gap-2.5 rounded-2xl border border-[#25282D] bg-[#111316] px-4 py-3.5 text-sm text-[#B8C7D9]">
                <Check className="h-4 w-4 shrink-0" />
                <span className="truncate">Subscribed: {newsletterEmail}</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="mt-5 flex items-center gap-2">
                <div className="relative flex-1">
                  <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                  <input
                    type="email"
                    required
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder="you@domain.com"
                    aria-label="Email address for newsletter"
                    className="h-11 w-full rounded-full border border-[#25282D] bg-[#111316] pr-4 pl-10 text-sm text-[#F5F5F5] placeholder:text-[#64748B] focus:border-[#B8C7D9]/60 focus:outline-none"
                  />
                </div>
                <MagneticButton strength={0.2}>
                  <button
                    type="submit"
                    aria-label="Subscribe"
                    className="inline-flex h-11 items-center gap-1.5 rounded-full bg-[#F5F5F5] px-5 text-xs font-semibold text-[#090A0C] transition-colors hover:bg-[#B8C7D9] cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Join
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </MagneticButton>
              </form>
            )}
          </div>
        </div>

        {/* Bottom Copyright Row */}
        <div className="mt-14 flex flex-col items-center justify-between gap-3 border-t border-[#25282D] pt-6 text-xs text-[#64748B] sm:flex-row">
          <p>© {new Date().getFullYear()} NEXORA. All rights reserved.</p>
          <p>Designed for immersive spatial commerce.</p>
        </div>
      </div>
    </footer>
  );
}
