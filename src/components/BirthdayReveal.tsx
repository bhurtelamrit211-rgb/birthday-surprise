import { useEffect, useState } from 'react';
import { Heart, ArrowRight } from 'lucide-react';
import { BotanicalDivider, CornerFloral } from './FloralDecor';

const PHOTO_SRC = '/birthday-surprise/assets/aistudio/8e894416-8222-498e-b109-20c241c273f7_83fa1622.jpg';

interface BirthdayRevealProps {
  onNext: () => void;
}

export function BirthdayReveal({ onNext }: BirthdayRevealProps) {
  const [showButton, setShowButton] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [photoLoaded, setPhotoLoaded] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setShowButton(true);
    }, 1850);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div className="stage-enter relative z-10 flex min-h-dvh w-full flex-col items-center justify-center px-5 py-16 sm:px-8 sm:py-20">
      <div className="flex w-full max-w-xl flex-col items-center text-center">
        {/* Main Attraction: Elegant Floral-Framed Photograph */}
        <div className="animate-reveal-photo relative mx-auto mb-8 w-full max-w-[300px] sm:mb-10 sm:max-w-[335px]">
          {/* Soft ambient halo behind frame */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-5 rounded-[36px] bg-gradient-to-br from-[#f7c6d5]/45 via-[#e5d2f2]/35 to-[#f5e2b8]/40 blur-2xl"
          />

          {/* Botanical corner bouquets blooming around the frame */}
          <CornerFloral className="animate-bloom-flourish pointer-events-none absolute -top-11 -left-11 z-20 h-28 w-28 sm:-top-13 sm:-left-13 sm:h-32 sm:w-32" />
          <CornerFloral className="animate-bloom-flourish pointer-events-none absolute -right-11 -bottom-11 z-20 h-28 w-28 rotate-180 sm:-right-13 sm:-bottom-13 sm:h-32 sm:w-32" />

          {/* Glowing double-matted keepsake portrait frame */}
          <div className="animate-soft-glow relative z-10 rounded-[26px] border border-[#d9b066]/55 bg-gradient-to-b from-[#fffdf9] via-[#fdf7ef] to-[#f8eff3] p-3 sm:p-3.5">
            <div className="relative aspect-[3/4] w-full overflow-hidden rounded-[17px] border border-[#e5c27b]/40 bg-[#f6eaf0]">
              {!imgError ? (
                <img
                  src={PHOTO_SRC}
                  alt="Birthday portrait"
                  referrerPolicy="no-referrer"
                  onLoad={() => setPhotoLoaded(true)}
                  onError={() => setImgError(true)}
                  className={`h-full w-full object-cover object-top transition-all duration-[1400ms] ease-out ${
                    photoLoaded ? 'scale-100 opacity-100' : 'scale-105 opacity-0'
                  }`}
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#fae4ec] via-[#f2e8f7] to-[#fbf0de] p-6 text-center text-[#5c3e60]">
                  <Heart className="mb-2 h-8 w-8 text-[#d16b8f]/70" aria-hidden="true" />
                  <span className="font-display text-lg">A Special Portrait</span>
                </div>
              )}

              {/* Subtle golden vignette kiss on lower edge */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-[17px] ring-1 ring-inset ring-white/45"
              />
            </div>
          </div>
        </div>

        {/* Heading & Greeting */}
        <div
          className="flex flex-col items-center"
          style={{ animation: 'stage-fade-in 1.1s cubic-bezier(0.16, 1, 0.3, 1) 0.55s both' }}
        >
          <BotanicalDivider className="mb-3 h-7 w-44 sm:w-52" />

          <h1
            className="animate-shimmer-gold font-display text-[clamp(2.35rem,7vw,3.8rem)] font-semibold leading-[1.08] tracking-[0.06em] text-transparent bg-clip-text bg-gradient-to-r from-[#8f4c6c] via-[#c78f46] to-[#7c538e]"
            style={{ textWrap: 'balance' }}
          >
            HAPPY BIRTHDAY!
          </h1>

          <p className="font-display mt-1 text-[clamp(1.65rem,4.5vw,2.2rem)] font-medium italic tracking-wide text-[#7c4d6e]">
            Aayusha
          </p>

          <p className="mt-3 max-w-[42ch] text-[15px] leading-[1.7] text-[#533c59]/90 sm:text-[16.5px]">
            Wishing you a day filled with happiness, beautiful memories, and endless reasons to smile.
          </p>
        </div>

        {/* Delayed animated button leading to the final personal letter */}
        <div className="mt-9 flex min-h-[54px] items-center justify-center sm:mt-10">
          {showButton && (
            <button
              type="button"
              onClick={onNext}
              className="animate-cta-rise group relative inline-flex items-center gap-2.5 overflow-hidden rounded-full border border-[#d9b066]/65 bg-gradient-to-r from-[#f8d7e2] via-[#fff8f1] to-[#e7daf5] px-8 py-3.5 text-[15px] font-medium text-[#3b2844] shadow-[0_12px_34px_rgba(166,108,140,0.22)] transition-all duration-250 hover:scale-[1.03] hover:shadow-[0_16px_42px_rgba(217,176,102,0.34)] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d9b066] whitespace-nowrap"
            >
              <Heart
                className="h-4 w-4 fill-[#d16b8f]/85 text-[#d16b8f] transition-transform duration-250 group-hover:scale-110"
                aria-hidden="true"
              />
              <span>One Last Thing...</span>
              <ArrowRight
                className="h-4 w-4 text-[#8c5d88] transition-transform duration-250 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
