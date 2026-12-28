import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, RotateCcw } from 'lucide-react';
import { BotanicalDivider, CornerFloral, TinyBlossom } from './FloralDecor';

const LETTER_PARAGRAPHS = [
  'Dear Aayusha,',
  'First of all, Happy Belated Birthday!',
  'I hope you are doing well and enjoying your days. I strongly believe that you have enough potential, strength, and energy to overcome any challenges that come your way and achieve the success you deserve. Never underestimate yourself or your abilities.',
  "Also, I'm genuinely sorry that, due to some reasons, I couldn't make a beautiful sketch of you as I had planned. I really wanted to create something special for you, but unfortunately, things didn't go as expected.",
  'Lastly, today is your special day, so forget all your worries, enjoy every moment, and keep smiling. I hope this new chapter of your life brings you happiness, success, wonderful opportunities, and beautiful memories.',
  'Once again, Happy Birthday! Stay happy and keep shining.',
];

const SIGNATURE = 'With best wishes ❤️';
const SENDER_NAME = '— Amrit';

interface PersonalLetterProps {
  onBackToPhoto: () => void;
  onReplayTree: () => void;
}

export function PersonalLetter({ onBackToPhoto, onReplayTree }: PersonalLetterProps) {
  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const paragraphTokens = useMemo(
    () => LETTER_PARAGRAPHS.map((p) => p.split(' ')),
    [],
  );
  const totalWords = useMemo(
    () => paragraphTokens.reduce((sum, arr) => sum + arr.length, 0),
    [paragraphTokens],
  );

  const [revealedCount, setRevealedCount] = useState(prefersReduced ? totalWords : 0);
  const isComplete = revealedCount >= totalWords;

  useEffect(() => {
    if (isComplete) return;

    // Gentle pacing: slightly longer pause at paragraph endings
    const currentDelay = (() => {
      let running = 0;
      for (let i = 0; i < paragraphTokens.length; i++) {
        running += paragraphTokens[i].length;
        if (revealedCount === running) return 420;
      }
      return revealedCount === 0 ? 320 : 95;
    })();

    const timer = window.setTimeout(() => {
      setRevealedCount((prev) => Math.min(prev + 1, totalWords));
    }, currentDelay);

    return () => window.clearTimeout(timer);
  }, [revealedCount, isComplete, paragraphTokens, totalWords]);

  // Compute cumulative offsets so each paragraph slices cleanly
  const cumulativeOffsets = useMemo(() => {
    const offsets: number[] = [];
    let acc = 0;
    for (let i = 0; i < paragraphTokens.length; i++) {
      offsets.push(acc);
      acc += paragraphTokens[i].length;
    }
    return offsets;
  }, [paragraphTokens]);

  return (
    <div className="stage-enter relative z-10 flex min-h-dvh w-full items-center justify-center px-4 py-18 sm:px-6 sm:py-22">
      <div className="relative w-full max-w-[680px]">
        {/* Soft warm shadow glow underneath stationery */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-3 rounded-[28px] bg-gradient-to-br from-[#f7c6d5]/28 via-transparent to-[#dfd1f0]/30 blur-xl"
        />

        {/* Handmade cream stationery paper container */}
        <article className="paper-texture relative overflow-hidden rounded-[22px] border border-[#d9b066]/42 px-6 py-10 shadow-[0_24px_65px_rgba(92,62,88,0.12)] sm:px-12 sm:py-13">
          {/* Ultra-subtle double inner stationery border */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-2.5 rounded-[15px] border border-[#d9b066]/20 sm:inset-3.5"
          />

          {/* Subtle pressed-flower corner illustrations */}
          <CornerFloral className="pointer-events-none absolute -top-6 -right-6 h-28 w-28 rotate-90 opacity-65 sm:h-36 sm:w-36" />
          <CornerFloral className="pointer-events-none absolute -bottom-8 -left-8 h-28 w-28 -rotate-90 opacity-55 sm:h-36 sm:w-36" />

          {/* Tiny skip button during typing for effortless reading */}
          {!isComplete && (
            <button
              type="button"
              onClick={() => setRevealedCount(totalWords)}
              className="absolute right-5 bottom-4 z-20 text-xs font-medium text-[#8a6a7d]/70 underline decoration-[#d9b066]/40 underline-offset-4 transition-colors hover:text-[#4c344f] sm:right-7 sm:bottom-5"
            >
              Show full letter
            </button>
          )}

          {/* Header ornament */}
          <div className="relative z-10 mb-7 flex flex-col items-center text-center sm:mb-9">
            <TinyBlossom className="mb-2 h-8 w-8 opacity-90" />
            <h2 className="font-display text-[26px] font-medium tracking-wide text-[#5a3b58] sm:text-[31px]">
              A Note For You
            </h2>
            <BotanicalDivider className="mt-2 h-6 w-44" />
          </div>

          {/* Handwritten letter body with smooth word-by-word fade-in */}
          <div className="relative z-10 space-y-5 text-[19px] leading-[1.78] text-[#453147] sm:space-y-6 sm:text-[21.5px] sm:leading-[1.82]">
            {paragraphTokens.map((words, pIdx) => {
              const offset = cumulativeOffsets[pIdx];
              const visibleInParagraph = Math.max(0, Math.min(words.length, revealedCount - offset));
              if (visibleInParagraph === 0 && pIdx > 0) return null;

              const isCurrentParagraph =
                !isComplete && revealedCount >= offset && revealedCount < offset + words.length;

              return (
                <p
                  key={pIdx}
                  className={`font-hand font-normal ${pIdx === 0 ? 'text-[22px] sm:text-[25px] text-[#5e3758]' : ''}`}
                >
                  {words.slice(0, visibleInParagraph).map((word, wIdx) => (
                    <span
                      key={wIdx}
                      className="inline-block"
                      style={{
                        animation: 'stage-fade-in 0.45s cubic-bezier(0.16, 1, 0.3, 1) both',
                        marginRight: wIdx === words.length - 1 ? 0 : '0.32em',
                      }}
                    >
                      {word}
                    </span>
                  ))}
                  {isCurrentParagraph && (
                    <span
                      aria-hidden="true"
                      className="ml-1 inline-block h-[0.95em] w-[2px] translate-y-[2px] rounded-full bg-[#c97e9d]/70 animate-caret-blink"
                    />
                  )}
                </p>
              );
            })}

            {/* Closing signature */}
            {isComplete && (
              <div
                className="pt-5 text-right sm:pt-7"
                style={{ animation: 'stage-fade-in 0.9s cubic-bezier(0.16, 1, 0.3, 1) 0.15s both' }}
              >
                <p className="font-hand text-[23px] text-[#6d3f60] sm:text-[26px]">
                  {SIGNATURE}
                </p>
                <p className="font-hand mt-1 text-[22px] font-bold text-[#5e3454] sm:text-[25px]">
                  {SENDER_NAME}
                </p>
              </div>
            )}
          </div>
        </article>

        {/* Quiet revisit actions once the letter has finished revealing */}
        {isComplete && (
          <div
            className="mt-7 flex flex-wrap items-center justify-center gap-6"
            style={{ animation: 'stage-fade-in 0.9s cubic-bezier(0.16, 1, 0.3, 1) 0.4s both' }}
          >
            <button
              type="button"
              onClick={onBackToPhoto}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#6f5070]/85 transition-colors hover:text-[#3b2844] focus-visible:outline-none focus-visible:underline"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Back to photo</span>
            </button>

            <span aria-hidden="true" className="text-[#d9b066]/70">
              ·
            </span>

            <button
              type="button"
              onClick={onReplayTree}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#6f5070]/85 transition-colors hover:text-[#3b2844] focus-visible:outline-none focus-visible:underline"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Replay animation</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
