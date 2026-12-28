import { useEffect, useRef, useState } from 'react';
import { Gift, Heart, Moon, Shirt, ShoppingBag } from 'lucide-react';
import { BotanicalDivider, TinyBlossom } from './FloralDecor';

type GiftOptionId = 'dress' | 'bag' | 'bear' | 'moon';

interface GiftOption {
  id: GiftOptionId;
  label: string;
}

const GIFT_OPTIONS: GiftOption[] = [
  { id: 'dress', label: 'Dress' },
  { id: 'bag', label: 'Bag' },
  { id: 'bear', label: 'Cute bear' },
  { id: 'moon', label: 'Moon' },
];

const KISS_HEARTS = [
  { delay: 0.15, driftX: 46, driftY: -96, size: 18, color: '#f28eb0' },
  { delay: 0.85, driftX: 82, driftY: -118, size: 15, color: '#f7adc6' },
  { delay: 1.55, driftX: 60, driftY: -140, size: 21, color: '#e97ea6' },
  { delay: 2.25, driftX: 102, driftY: -102, size: 14, color: '#e6b8f0' },
  { delay: 2.95, driftX: 52, driftY: -124, size: 17, color: '#f49cbb' },
];

interface GiftBoxSceneProps {
  onNext: () => void;
}

export function GiftBoxScene({ onNext }: GiftBoxSceneProps) {
  const [wrongPicks, setWrongPicks] = useState<GiftOptionId[]>([]);
  const [shakingId, setShakingId] = useState<GiftOptionId | null>(null);
  const [feedback, setFeedback] = useState<string>('');
  const [guessedCorrectly, setGuessedCorrectly] = useState(false);
  const [firstTryWin, setFirstTryWin] = useState(false);
  const advanceTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (advanceTimerRef.current) {
        window.clearTimeout(advanceTimerRef.current);
      }
    };
  }, []);

  const handleSelect = (id: GiftOptionId) => {
    if (guessedCorrectly) return;

    if (id === 'bear') {
      const isFirstTry = wrongPicks.length === 0;
      setFirstTryWin(isFirstTry);
      setGuessedCorrectly(true);
      setFeedback(
        isFirstTry
          ? 'Wow, you got it on the first try!'
          : 'You found it! Here is your cute bear.',
      );
      advanceTimerRef.current = window.setTimeout(() => {
        onNext();
      }, 7000);
      return;
    }

    if (!wrongPicks.includes(id)) {
      setWrongPicks((prev) => [...prev, id]);
    }
    setFeedback('Try another one!');
    setShakingId(id);
    window.setTimeout(() => {
      setShakingId((prev) => (prev === id ? null : prev));
    }, 520);
  };

  const renderIcon = (id: GiftOptionId) => {
    switch (id) {
      case 'dress':
        return <Shirt className="h-5 w-5" aria-hidden="true" />;
      case 'bag':
        return <ShoppingBag className="h-5 w-5" aria-hidden="true" />;
      case 'bear':
        return <Heart className="h-5 w-5" aria-hidden="true" />;
      case 'moon':
        return <Moon className="h-5 w-5" aria-hidden="true" />;
    }
  };

  return (
    <div className="stage-enter relative z-10 flex min-h-dvh w-full flex-col items-center justify-center px-5 py-16 sm:px-8 sm:py-20">
      <div className="flex w-full max-w-lg flex-col items-center text-center">
        {/* Heading */}
        <div className="flex flex-col items-center">
          <BotanicalDivider className="mb-2.5 h-6 w-40 sm:w-48" />
          <h1 className="font-display text-[clamp(2rem,6vw,3rem)] font-semibold leading-tight tracking-wide text-[#4e3354]">
            {guessedCorrectly ? 'Your Gift, Aayusha' : 'Guess Your Gift'}
          </h1>
          <p className="mt-2 max-w-[38ch] text-[15px] leading-relaxed text-[#664a6d]/90 sm:text-[16px]">
            {guessedCorrectly
              ? firstTryWin
                ? 'Wow, you got it on the first try!'
                : 'You found it! Sending you sweet little flying kisses.'
              : 'I want to give you a gift, Aayusha — but you have to guess it first.'}
          </p>
        </div>

        {/* Guessing Card (before winning) */}
        {!guessedCorrectly ? (
          <div className="relative mt-8 w-full max-w-[420px] rounded-[28px] border border-[#d9b066]/42 bg-white/70 p-6 shadow-[0_20px_55px_rgba(122,82,126,0.12)] backdrop-blur-xl sm:p-8">
            <TinyBlossom className="pointer-events-none absolute -top-4 -left-4 h-9 w-9 opacity-85" />
            <TinyBlossom className="pointer-events-none absolute -right-3 -bottom-3 h-8 w-8 rotate-12 opacity-80" />

            <div className="mb-5 flex items-center justify-center gap-2 text-sm font-medium text-[#7b5276]">
              <Gift className="h-4.5 w-4.5 text-[#cc7395]" aria-hidden="true" />
              <span>Pick one option</span>
            </div>

            <div className="grid grid-cols-2 gap-3.5 sm:gap-4">
              {GIFT_OPTIONS.map((option) => {
                const isWrong = wrongPicks.includes(option.id);
                const isShaking = shakingId === option.id;

                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => handleSelect(option.id)}
                    className={`flex min-h-[76px] flex-col items-center justify-center gap-2 rounded-2xl border px-4 py-4 text-[15px] font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d9b066] ${
                      isShaking ? 'animate-gentle-shake' : ''
                    } ${
                      isWrong
                        ? 'border-[#e3b5c4]/65 bg-[#f7e7ed]/60 text-[#9c788a]'
                        : 'border-[#d9b066]/35 bg-gradient-to-b from-[#fffdf9] to-[#fcf3f7] text-[#4a324e] shadow-[0_6px_18px_rgba(140,94,132,0.08)] hover:-translate-y-0.5 hover:border-[#d9b066]/75 hover:shadow-[0_12px_26px_rgba(166,108,140,0.16)] active:scale-[0.97]'
                    }`}
                  >
                    <span
                      className={`flex h-9 w-9 items-center justify-center rounded-full transition-colors ${
                        isWrong
                          ? 'bg-[#edd6df]/70 text-[#a77e90]'
                          : 'bg-[#f8dfe8]/80 text-[#bf6689]'
                      }`}
                    >
                      {renderIcon(option.id)}
                    </span>
                    <span className="whitespace-nowrap">{option.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Smooth gentle feedback line */}
            <div className="mt-5 flex min-h-[26px] items-center justify-center" aria-live="polite">
              {feedback && (
                <p
                  key={wrongPicks.length}
                  className="text-sm font-medium text-[#b85b7f]"
                  style={{ animation: 'stage-fade-in 0.35s cubic-bezier(0.16, 1, 0.3, 1) both' }}
                >
                  {feedback}
                </p>
              )}
            </div>
          </div>
        ) : (
          /* Animated Cute Bear Giving Hand Kisses for 7 Seconds (No Moon) */
          <div className="animate-reveal-photo relative mt-6 flex h-[340px] w-full max-w-[360px] items-center justify-center sm:h-[370px]">
            {/* Soft warm rosy halo */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-br from-[#f8c6d8]/60 via-[#f6e4f2]/48 to-[#e3d3f5]/48 blur-3xl"
            />

            {/* Floating pink hearts blown from the bear's paw */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center"
            >
              {KISS_HEARTS.map((h, idx) => (
                <span
                  key={idx}
                  className="absolute"
                  style={{
                    left: '54%',
                    top: '46%',
                    ['--hx' as string]: `${h.driftX}px`,
                    ['--hy' as string]: `${h.driftY}px`,
                    animation: `kiss-heart-float 1.85s cubic-bezier(0.22, 1, 0.36, 1) ${h.delay}s infinite`,
                  }}
                >
                  <Heart
                    style={{ width: h.size, height: h.size, fill: h.color, color: h.color }}
                  />
                </span>
              ))}
            </div>

            {/* Storybook Cream Plush Bear SVG */}
            <svg
              viewBox="0 0 320 340"
              className="animate-float-slow relative z-20 h-[320px] w-[300px] sm:h-[350px] sm:w-[330px]"
              aria-label="Cute plush bear blowing hand kisses"
            >
              <defs>
                <radialGradient id="kissBearFur" cx="42%" cy="32%" r="68%">
                  <stop offset="0%" stopColor="#fffdf9" />
                  <stop offset="68%" stopColor="#f8eee2" />
                  <stop offset="100%" stopColor="#e8d6c4" />
                </radialGradient>

                <radialGradient id="kissBearSnout" cx="50%" cy="38%" r="60%">
                  <stop offset="0%" stopColor="#ffffff" />
                  <stop offset="100%" stopColor="#f4e6d8" />
                </radialGradient>

                <linearGradient id="kissScarfGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#dfd0f4" />
                  <stop offset="100%" stopColor="#bfa6e0" />
                </linearGradient>
              </defs>

              {/* Soft shadow */}
              <ellipse cx="160" cy="312" rx="74" ry="12" fill="#9c789a" opacity="0.16" />

              {/* Ears */}
              <g>
                <circle cx="106" cy="100" r="24" fill="url(#kissBearFur)" stroke="#e2cdbb" strokeWidth="1.5" />
                <circle cx="106" cy="101" r="12.5" fill="#f6c7d4" opacity="0.82" />
                <circle cx="214" cy="100" r="24" fill="url(#kissBearFur)" stroke="#e2cdbb" strokeWidth="1.5" />
                <circle cx="214" cy="101" r="12.5" fill="#f6c7d4" opacity="0.82" />
              </g>

              {/* Little tail */}
              <circle cx="214" cy="262" r="16" fill="url(#kissBearFur)" stroke="#e2cdbb" strokeWidth="1.2" />

              {/* Body */}
              <ellipse cx="160" cy="236" rx="64" ry="68" fill="url(#kissBearFur)" stroke="#e2cdbb" strokeWidth="1.5" />
              <ellipse cx="160" cy="242" rx="40" ry="44" fill="#fffaf4" opacity="0.84" />

              {/* Feet */}
              <g>
                <ellipse cx="116" cy="288" rx="25" ry="20" fill="url(#kissBearFur)" stroke="#e2cdbb" strokeWidth="1.4" />
                <ellipse cx="116" cy="290" rx="13" ry="9.5" fill="#f6c7d4" opacity="0.72" />
                <ellipse cx="204" cy="288" rx="25" ry="20" fill="url(#kissBearFur)" stroke="#e2cdbb" strokeWidth="1.4" />
                <ellipse cx="204" cy="290" rx="13" ry="9.5" fill="#f6c7d4" opacity="0.72" />
              </g>

              {/* Lavender scarf */}
              <g>
                <path
                  d="M110 186 Q160 212 210 186 Q216 196 208 206 Q160 228 112 206 Q104 196 110 186 Z"
                  fill="url(#kissScarfGrad)"
                  stroke="#ad92d2"
                  strokeWidth="1.2"
                />
                <g className="origin-[192px_200px] animate-scarf-sway">
                  <path
                    d="M184 202 L205 204 L214 252 Q204 256 190 253 Z"
                    fill="url(#kissScarfGrad)"
                    stroke="#ad92d2"
                    strokeWidth="1.1"
                  />
                  <path d="M192 246 L190 258 M199 247 L198 259 M206 246 L207 258" stroke="#a68ac9" strokeWidth="2" strokeLinecap="round" />
                </g>
              </g>

              {/* Head */}
              <ellipse cx="160" cy="142" rx="68" ry="59" fill="url(#kissBearFur)" stroke="#e2cdbb" strokeWidth="1.5" />
              <path d="M150 86 Q158 76 164 85 Q170 78 175 87" fill="url(#kissBearFur)" stroke="#e2cdbb" strokeWidth="1.4" strokeLinecap="round" />

              {/* Snout & nose */}
              <ellipse cx="160" cy="158" rx="22" ry="17" fill="url(#kissBearSnout)" />
              <ellipse cx="160" cy="152" rx="6.5" ry="4.6" fill="#6b4642" />
              <ellipse cx="158" cy="150.5" rx="2.2" ry="1.2" fill="#a8807b" opacity="0.7" />

              {/* Rosy cheeks */}
              <ellipse cx="116" cy="156" rx="14.5" ry="9.5" fill="#f7a8be" opacity="0.62" />
              <ellipse cx="204" cy="156" rx="14.5" ry="9.5" fill="#f7a8be" opacity="0.62" />

              {/* Playful wink + shiny eye + cute puckered kiss mouth */}
              <circle cx="134" cy="138" r="6" fill="#4f3338" />
              <circle cx="132" cy="136" r="2" fill="#ffffff" />
              <path d="M179 139 Q186 132 193 139" stroke="#4f3338" strokeWidth="3.2" strokeLinecap="round" fill="none" />
              <path
                d="M155 162 Q160 159 164 162 Q160 164.5 164 167 Q160 170 155 166.5"
                stroke="#6b4642"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />

              {/* Left arm resting gently */}
              <ellipse
                cx="104"
                cy="226"
                rx="18"
                ry="30"
                transform="rotate(18 104 226)"
                fill="url(#kissBearFur)"
                stroke="#e2cdbb"
                strokeWidth="1.5"
              />

              {/* Right arm blowing hand kisses */}
              <g className="origin-[198px_214px] animate-bear-kiss-arm">
                <ellipse
                  cx="188"
                  cy="192"
                  rx="17"
                  ry="32"
                  transform="rotate(-38 188 192)"
                  fill="url(#kissBearFur)"
                  stroke="#e2cdbb"
                  strokeWidth="1.5"
                />
                <circle cx="170" cy="172" r="6.2" fill="#f6c7d4" opacity="0.82" />
              </g>
            </svg>
          </div>
        )}
      </div>
    </div>
  );
}
