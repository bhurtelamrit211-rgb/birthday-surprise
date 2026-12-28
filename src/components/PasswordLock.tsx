import { useEffect, useState, useCallback, useRef } from 'react';
import { Delete, Heart, LockKeyhole } from 'lucide-react';
import { TinyBlossom } from './FloralDecor';

const CORRECT_CODE = '0922';

interface PasswordLockProps {
  onUnlock: () => void;
  onFirstInteraction: () => void;
}

export function PasswordLock({ onUnlock, onFirstInteraction }: PasswordLockProps) {
  const [digits, setDigits] = useState<string>('');
  const [errorState, setErrorState] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [unlocked, setUnlocked] = useState(false);
  const clearTimerRef = useRef<number | null>(null);
  const unlockTimerRef = useRef<number | null>(null);
  const interactedRef = useRef(false);

  const notifyInteraction = useCallback(() => {
    if (!interactedRef.current) {
      interactedRef.current = true;
      onFirstInteraction();
    }
  }, [onFirstInteraction]);

  const submitCode = useCallback(
    (code: string) => {
      if (code === CORRECT_CODE) {
        setErrorState(false);
        setErrorMsg('');
        setUnlocked(true);
        unlockTimerRef.current = window.setTimeout(() => {
          onUnlock();
        }, 720);
      } else {
        setErrorState(true);
        setErrorMsg('That’s not quite right — try again.');
        clearTimerRef.current = window.setTimeout(() => {
          setDigits('');
          setErrorState(false);
        }, 720);
      }
    },
    [onUnlock],
  );

  const handleDigit = useCallback(
    (digit: string) => {
      if (unlocked || errorState) return;
      notifyInteraction();
      setErrorMsg('');
      setDigits((prev) => {
        if (prev.length >= 4) return prev;
        const next = prev + digit;
        if (next.length === 4) {
          window.setTimeout(() => submitCode(next), 120);
        }
        return next;
      });
    },
    [unlocked, errorState, notifyInteraction, submitCode],
  );

  const handleBackspace = useCallback(() => {
    if (unlocked || errorState) return;
    notifyInteraction();
    setErrorMsg('');
    setDigits((prev) => prev.slice(0, -1));
  }, [unlocked, errorState, notifyInteraction]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key >= '0' && e.key <= '9') {
        handleDigit(e.key);
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleBackspace();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleDigit, handleBackspace]);

  useEffect(() => {
    return () => {
      if (clearTimerRef.current) window.clearTimeout(clearTimerRef.current);
      if (unlockTimerRef.current) window.clearTimeout(unlockTimerRef.current);
    };
  }, []);

  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];

  return (
    <div
      className={`relative z-10 flex min-h-dvh w-full items-center justify-center px-5 py-16 transition-all duration-700 ${
        unlocked ? 'scale-[1.03] opacity-0' : 'opacity-100'
      }`}
    >
      <div className="stage-enter relative w-full max-w-[390px] rounded-[28px] border border-[#f5e2b8]/28 bg-[#241938]/58 px-6 py-8 shadow-[0_24px_70px_rgba(12,7,24,0.55)] backdrop-blur-xl sm:px-8 sm:py-9">
        {/* Delicate corner blossom accents */}
        <TinyBlossom className="pointer-events-none absolute -top-4 -left-4 h-9 w-9 opacity-80" />
        <TinyBlossom className="pointer-events-none absolute -right-3 -bottom-3 h-8 w-8 rotate-12 opacity-75" />

        {/* Subtle golden hairline highlight along top edge */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-[#f5e2b8]/65 to-transparent"
        />

        {/* Header */}
        <div className="flex flex-col items-center text-center">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-[#f5e2b8]/35 bg-gradient-to-br from-[#f7c6d5]/25 to-[#e5c27b]/15 shadow-[0_0_24px_rgba(247,198,213,0.22)]">
            {unlocked ? (
              <Heart className="h-5 w-5 fill-[#f7c6d5] text-[#f7c6d5]" aria-hidden="true" />
            ) : (
              <LockKeyhole className="h-5 w-5 text-[#f5e2b8]" aria-hidden="true" />
            )}
          </div>

          <h1 className="font-display text-[28px] font-medium leading-tight tracking-wide text-[#fdf8f2] sm:text-[32px]">
            For Aayusha
          </h1>
          <p className="mt-2 max-w-[28ch] text-[14px] leading-relaxed text-[#e8d9ee]/85">
            A little surprise is waiting for you...
          </p>
        </div>

        {/* Four separate password digit boxes */}
        <div
          className={`mt-7 flex items-center justify-center gap-3 sm:gap-3.5 ${
            errorState ? 'animate-gentle-shake' : ''
          }`}
          role="group"
          aria-label="Four-digit password entry"
        >
          {[0, 1, 2, 3].map((idx) => {
            const char = digits[idx];
            const isActive = digits.length === idx && !unlocked && !errorState;
            return (
              <div
                key={idx}
                className={`relative flex h-14 w-13 items-center justify-center rounded-2xl border text-xl font-medium transition-all duration-200 tabular-nums sm:h-15 sm:w-14 ${
                  unlocked
                    ? 'animate-unlock-pop border-[#f5e2b8]/85 bg-gradient-to-br from-[#f7c6d5]/35 to-[#f5e2b8]/30 text-[#fffdf9]'
                    : errorState
                      ? 'border-[#e87997]/80 bg-[#e87997]/18 text-[#ffd7e2]'
                      : char
                        ? 'border-[#f5e2b8]/65 bg-[#f7c6d5]/16 text-[#fffdf9] shadow-[0_0_16px_rgba(247,198,213,0.18)]'
                        : isActive
                          ? 'border-[#f5e2b8]/55 bg-white/8 text-[#fffdf9]'
                          : 'border-white/18 bg-white/5 text-[#fffdf9]'
                }`}
              >
                {char ? (
                  <span className="font-display text-2xl font-semibold tracking-normal">
                    {char}
                  </span>
                ) : isActive ? (
                  <span
                    aria-hidden="true"
                    className="h-5 w-[1.5px] rounded-full bg-[#f5e2b8]/80 animate-caret-blink"
                  />
                ) : (
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 rounded-full bg-white/25"
                  />
                )}
              </div>
            );
          })}
        </div>

        {/* Status feedback */}
        <div className="mt-3 flex h-5 items-center justify-center text-center" aria-live="polite">
          {errorMsg ? (
            <span className="text-xs font-medium text-[#ffb6c9]">{errorMsg}</span>
          ) : unlocked ? (
            <span className="text-xs font-medium text-[#f5e2b8]">Opening your surprise...</span>
          ) : (
            <span className="text-xs font-medium text-[#e4d2ee]/82">
              Enter your month and date
            </span>
          )}
        </div>

        {/* Numeric keypad 0–9 + Backspace */}
        <div className="mt-5 grid grid-cols-3 gap-2.5 sm:gap-3">
          {keys.map((num) => (
            <button
              key={num}
              type="button"
              onClick={() => handleDigit(num)}
              aria-label={`Enter ${num}`}
              className="flex h-13 items-center justify-center rounded-2xl border border-white/14 bg-white/[0.06] text-lg font-medium text-[#fdf8f2] tabular-nums transition-all duration-150 hover:border-[#f5e2b8]/45 hover:bg-white/[0.13] active:scale-[0.94] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f5e2b8]/70 sm:h-14"
            >
              {num}
            </button>
          ))}

          {/* Left spacer keeps 0 centered and Backspace on the bottom right */}
          <div aria-hidden="true" />

          <button
            type="button"
            onClick={() => handleDigit('0')}
            aria-label="Enter 0"
            className="flex h-13 items-center justify-center rounded-2xl border border-white/14 bg-white/[0.06] text-lg font-medium text-[#fdf8f2] tabular-nums transition-all duration-150 hover:border-[#f5e2b8]/45 hover:bg-white/[0.13] active:scale-[0.94] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f5e2b8]/70 sm:h-14"
          >
            0
          </button>

          <button
            type="button"
            onClick={handleBackspace}
            aria-label="Delete last digit"
            disabled={digits.length === 0}
            className="flex h-13 items-center justify-center rounded-2xl border border-white/12 bg-white/[0.04] text-[#f2dce8] transition-all duration-150 hover:border-[#f7c6d5]/45 hover:bg-white/[0.11] active:scale-[0.94] disabled:cursor-default disabled:opacity-35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f5e2b8]/70 sm:h-14"
          >
            <Delete className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
