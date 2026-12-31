import { useState } from 'react';
import { Package } from 'lucide-react';

interface ProductVisualProps {
  image?: string;
  visualType?: 'speaker' | 'mouse';
  alt: string;
  accentHex?: string;
  className?: string;
}

/**
 * Renders either the studio-photographed asset with resilient fallback
 * or a bespoke studio-lit dark SVG hardware showcase for secondary catalog slots.
 */
export default function ProductVisual({
  image,
  visualType,
  alt,
  accentHex = '#B8C7D9',
  className = '',
}: ProductVisualProps) {
  const [errored, setErrored] = useState(false);

  if (visualType === 'speaker') {
    return (
      <div
        className={`relative flex h-full w-full items-center justify-center overflow-hidden bg-[#0E1013] ${className}`}
      >
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background: `radial-gradient(ellipse 68% 58% at 50% 46%, ${accentHex}14, rgba(100,116,139,0.06) 46%, transparent 78%)`,
          }}
        />
        <svg
          viewBox="0 0 400 300"
          className="relative z-10 h-full w-full max-w-[340px] transition-transform duration-500 ease-out group-hover:scale-[1.04]"
          aria-label={alt}
        >
          <defs>
            <linearGradient id="spBody" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#0f1118" />
              <stop offset="28%" stopColor="#262b38" />
              <stop offset="56%" stopColor="#1b1f29" />
              <stop offset="86%" stopColor="#101219" />
              <stop offset="100%" stopColor="#2b2740" />
            </linearGradient>
            <linearGradient id="spBase" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#171922" />
              <stop offset="35%" stopColor="#464d5e" />
              <stop offset="65%" stopColor="#20242f" />
              <stop offset="100%" stopColor="#13151d" />
            </linearGradient>
            <radialGradient id="spTop" cx="50%" cy="45%" r="55%">
              <stop offset="0%" stopColor="#1d2230" />
              <stop offset="100%" stopColor="#07080b" />
            </radialGradient>
            <radialGradient id="spShadow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#000000" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#000000" stopOpacity="0" />
            </radialGradient>
            <pattern id="spWeave" width="6" height="6" patternUnits="userSpaceOnUse">
              <path d="M0 3 H6 M3 0 V6" stroke="rgba(255,255,255,0.045)" strokeWidth="0.8" />
            </pattern>
          </defs>

          {/* Studio contact shadow */}
          <ellipse cx="200" cy="252" rx="92" ry="18" fill="url(#spShadow)" />

          {/* Machined base */}
          <path
            d="M142 222 L142 240 C142 250 258 250 258 240 L258 222 Z"
            fill="url(#spBase)"
          />
          <ellipse cx="200" cy="222" rx="58" ry="12" fill="none" stroke={accentHex} strokeWidth="1.5" opacity="0.9" />

          {/* Acoustic cylinder body */}
          <path
            d="M142 66 C142 82 140 160 142 222 C142 234 258 234 258 222 C260 160 258 82 258 66 Z"
            fill="url(#spBody)"
          />
          <path
            d="M142 66 C142 82 140 160 142 222 C142 234 258 234 258 222 C260 160 258 82 258 66 Z"
            fill="url(#spWeave)"
          />

          {/* Rim light strokes */}
          <path
            d="M143 68 C142 125 142 175 143 220"
            fill="none"
            stroke="#B8C7D9"
            strokeWidth="1.0"
            opacity="0.45"
          />
          <path
            d="M257 68 C258 125 258 175 257 220"
            fill="none"
            stroke="#64748B"
            strokeWidth="1.0"
            opacity="0.4"
          />

          {/* Top machined bezel & obsidian glass plate */}
          <ellipse cx="200" cy="66" rx="58" ry="15" fill="#4b5563" opacity="0.65" />
          <ellipse cx="200" cy="65" rx="54" ry="13.5" fill="url(#spTop)" />
          <ellipse
            cx="200"
            cy="65"
            rx="30"
            ry="7.5"
            fill="none"
            stroke={accentHex}
            strokeWidth="1.4"
            opacity="0.72"
          />
          <ellipse
            cx="200"
            cy="65"
            rx="30"
            ry="7.5"
            fill="none"
            stroke="#64748B"
            strokeWidth="0.6"
            opacity="0.4"
            transform="scale(1.18) translate(-30.5 -10)"
          />
          <circle cx="176" cy="65" r="1.5" fill="#9ca3af" opacity="0.8" />
          <circle cx="224" cy="65" r="1.5" fill="#9ca3af" opacity="0.8" />
        </svg>
      </div>
    );
  }

  if (visualType === 'mouse') {
    return (
      <div
        className={`relative flex h-full w-full items-center justify-center overflow-hidden bg-[#0E1013] ${className}`}
      >
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background: `radial-gradient(ellipse 66% 52% at 50% 52%, ${accentHex}14, rgba(100,116,139,0.06) 46%, transparent 78%)`,
          }}
        />
        <svg
          viewBox="0 0 400 300"
          className="relative z-10 h-full w-full max-w-[360px] transition-transform duration-500 ease-out group-hover:scale-[1.04]"
          aria-label={alt}
        >
          <defs>
            <linearGradient id="msShell" x1="15%" y1="0%" x2="88%" y2="100%">
              <stop offset="0%" stopColor="#31353D" />
              <stop offset="38%" stopColor="#1E2126" />
              <stop offset="78%" stopColor="#111316" />
              <stop offset="100%" stopColor="#262A32" />
            </linearGradient>
            <linearGradient id="msRim" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#64748B" />
              <stop offset="55%" stopColor="#B8C7D9" />
              <stop offset="100%" stopColor="#64748B" />
            </linearGradient>
            <radialGradient id="msShadow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#000000" stopOpacity="0.88" />
              <stop offset="100%" stopColor="#000000" stopOpacity="0" />
            </radialGradient>
          </defs>

          <ellipse cx="200" cy="212" rx="118" ry="26" fill="url(#msShadow)" />

          {/* Subtle underglow curve */}
          <path
            d="M96 184 C118 202 275 206 306 182"
            fill="none"
            stroke="url(#msRim)"
            strokeWidth="1.5"
            strokeLinecap="round"
            opacity="0.52"
          />

          {/* Mouse silhouette - sleek side three-quarter profile */}
          <path
            d="M94 182 C92 162 114 134 152 114 C190 94 242 98 278 122 C298 136 310 156 308 176 C306 186 286 192 252 192 L124 192 C104 192 95 188 94 182 Z"
            fill="url(#msShell)"
            stroke="rgba(184,199,217,0.16)"
            strokeWidth="1"
          />

          {/* Left rim catchlight */}
          <path
            d="M100 172 C110 148 138 126 172 112"
            fill="none"
            stroke="#B8C7D9"
            strokeWidth="1.2"
            opacity="0.48"
            strokeLinecap="round"
          />
          {/* Right slate rim */}
          <path
            d="M236 106 C268 116 292 134 303 158"
            fill="none"
            stroke="#64748B"
            strokeWidth="1.1"
            opacity="0.42"
            strokeLinecap="round"
          />

          {/* Split click paddle seam */}
          <path
            d="M138 124 L178 148"
            stroke="#090a0e"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path
            d="M102 162 L162 146"
            stroke="#090a0e"
            strokeWidth="1.6"
            strokeLinecap="round"
          />

          {/* Machined scroll wheel */}
          <rect
            x="130"
            y="122"
            width="28"
            height="12"
            rx="6"
            transform="rotate(-22 144 128)"
            fill="#6b7280"
          />
          <rect
            x="132"
            y="124"
            width="24"
            height="8"
            rx="4"
            transform="rotate(-22 144 128)"
            fill="#171922"
            stroke={accentHex}
            strokeWidth="1"
          />

          {/* Side thumb buttons */}
          <rect
            x="196"
            y="156"
            width="22"
            height="7"
            rx="3"
            fill="#4b5563"
            opacity="0.8"
          />
          <rect
            x="222"
            y="154"
            width="20"
            height="7"
            rx="3"
            fill="#4b5563"
            opacity="0.8"
          />

          {/* Minimalist DPI hairline */}
          <line
            x1="216"
            y1="112"
            x2="232"
            y2="115"
            stroke={accentHex}
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      </div>
    );
  }

  if (!image || errored) {
    return (
      <div
        className={`flex h-full w-full flex-col items-center justify-center gap-2 bg-[#11131a] text-white/40 ${className}`}
      >
        <Package className="h-8 w-8 stroke-[1.5]" />
        <span className="text-xs tracking-wide">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={image}
      alt={alt}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setErrored(true)}
      className={`h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.05] ${className}`}
    />
  );
}
