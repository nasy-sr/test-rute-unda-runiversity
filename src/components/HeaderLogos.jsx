import { useState } from 'react';
import { HEADER_LOGOS } from '../config/constants';

function LogoSlot({ src, alt, label }) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div className="flex h-10 items-center justify-center rounded-md border border-dashed border-royal/30 bg-slate-50 px-2.5 text-center text-[11px] font-semibold text-navy/70 sm:h-12 sm:text-xs">
        {label}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      onError={() => setHasError(true)}
      className="h-9 w-auto max-w-[92px] object-contain sm:h-12 sm:max-w-[130px]"
    />
  );
}

export default function HeaderLogos() {
  return (
    <header className="relative z-10 w-full border-b border-royal/10 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-center gap-3 px-4 py-3.5 sm:gap-5 sm:py-4">
        {HEADER_LOGOS.map((logo, index) => (
          <div key={logo.src} className="flex items-center gap-3 sm:gap-5">
            <LogoSlot src={logo.src} alt={logo.alt} label={logo.label} />
            {index < HEADER_LOGOS.length - 1 && (
              <span
                aria-hidden="true"
                className="hidden h-7 w-px bg-navy/20 sm:inline-block"
              />
            )}
          </div>
        ))}
      </div>
    </header>
  );
}
