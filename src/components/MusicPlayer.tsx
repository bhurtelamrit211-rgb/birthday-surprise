import { useEffect, useRef, useState, useImperativeHandle, forwardRef } from 'react';
import { Pause, Play, Volume2, VolumeX, Music2 } from 'lucide-react';

const YOUTUBE_VIDEO_ID = '6VCJI71ilWw';
const START_SECONDS = 4;

interface YTPlayer {
  playVideo: () => void;
  pauseVideo: () => void;
  mute: () => void;
  unMute: () => void;
  isMuted: () => boolean;
  seekTo: (seconds: number, allowSeekAhead?: boolean) => void;
  getPlayerState: () => number;
  setVolume: (volume: number) => void;
  destroy: () => void;
}

interface YTNamespace {
  Player: new (
    element: HTMLElement | string,
    config: {
      videoId: string;
      playerVars?: Record<string, string | number>;
      events?: {
        onReady?: (event: { target: YTPlayer }) => void;
        onStateChange?: (event: { data: number; target: YTPlayer }) => void;
        onError?: () => void;
      };
    },
  ) => YTPlayer;
  PlayerState: {
    ENDED: number;
    PLAYING: number;
    PAUSED: number;
    BUFFERING: number;
    CUED: number;
  };
}

declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

export interface MusicPlayerHandle {
  startMusic: () => void;
}

interface MusicPlayerProps {
  tone: 'dark' | 'light';
  showTapPrompt: boolean;
  onUserStarted: () => void;
}

let ytApiPromise: Promise<void> | null = null;

function loadYouTubeApi(): Promise<void> {
  if (typeof window === 'undefined') return Promise.resolve();
  if (window.YT?.Player) return Promise.resolve();
  if (ytApiPromise) return ytApiPromise;

  ytApiPromise = new Promise<void>((resolve) => {
    const prevCallback = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (typeof prevCallback === 'function') prevCallback();
      resolve();
    };

    if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
      const script = document.createElement('script');
      script.src = 'https://www.youtube.com/iframe_api';
      script.async = true;
      document.head.appendChild(script);
    }
  });

  return ytApiPromise;
}

export const MusicPlayer = forwardRef<MusicPlayerHandle, MusicPlayerProps>(
  function MusicPlayer({ tone, showTapPrompt, onUserStarted }, ref) {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const playerRef = useRef<YTPlayer | null>(null);
    const isReadyRef = useRef(false);
    const pendingPlayRef = useRef(false);
    const startedOnceRef = useRef(false);

    const [isPlaying, setIsPlaying] = useState(false);
    const [isMuted, setIsMuted] = useState(false);
    const [autoplayBlocked, setAutoplayBlocked] = useState(false);
    const [isReady, setIsReady] = useState(false);

    const attemptPlayFromStart = (userTriggered: boolean) => {
      const player = playerRef.current;
      if (!player || !isReadyRef.current) {
        if (userTriggered) {
          pendingPlayRef.current = true;
          startedOnceRef.current = true;
          setAutoplayBlocked(false);
          onUserStarted();
        }
        return;
      }

      try {
        if (!startedOnceRef.current) {
          player.seekTo(START_SECONDS, true);
          startedOnceRef.current = true;
        }
        player.setVolume(80);
        if (userTriggered) {
          player.unMute();
          setIsMuted(false);
          setAutoplayBlocked(false);
          onUserStarted();
        }
        player.playVideo();
      } catch {
        if (!userTriggered) {
          setAutoplayBlocked(true);
        }
      }
    };

    useImperativeHandle(ref, () => ({
      startMusic: () => {
        if (!isPlaying) {
          attemptPlayFromStart(true);
        } else {
          setAutoplayBlocked(false);
          onUserStarted();
        }
      },
    }));

    useEffect(() => {
      let cancelled = false;
      let autoplayCheckTimer: number | undefined;

      loadYouTubeApi().then(() => {
        if (cancelled || !containerRef.current || !window.YT?.Player) return;

        const targetEl = document.createElement('div');
        containerRef.current.innerHTML = '';
        containerRef.current.appendChild(targetEl);

        playerRef.current = new window.YT.Player(targetEl, {
          videoId: YOUTUBE_VIDEO_ID,
          playerVars: {
            autoplay: 1,
            controls: 0,
            disablekb: 1,
            fs: 0,
            modestbranding: 1,
            playsinline: 1,
            rel: 0,
            start: START_SECONDS,
            iv_load_policy: 3,
          },
          events: {
            onReady: (event) => {
              if (cancelled) return;
              isReadyRef.current = true;
              setIsReady(true);
              try {
                event.target.setVolume(80);
                event.target.seekTo(START_SECONDS, true);
                event.target.playVideo();
              } catch {
                // Autoplay restricted
              }

              if (pendingPlayRef.current) {
                pendingPlayRef.current = false;
                try {
                  event.target.unMute();
                  event.target.playVideo();
                } catch {
                  // Ignore
                }
              }

              autoplayCheckTimer = window.setTimeout(() => {
                if (cancelled) return;
                try {
                  const state = event.target.getPlayerState();
                  if (state === window.YT?.PlayerState.PLAYING) {
                    startedOnceRef.current = true;
                    setIsPlaying(true);
                    setAutoplayBlocked(false);
                    onUserStarted();
                  } else {
                    setAutoplayBlocked(true);
                  }
                } catch {
                  setAutoplayBlocked(true);
                }
              }, 1150);
            },
            onStateChange: (event) => {
              if (cancelled || !window.YT) return;
              const { PlayerState } = window.YT;
              if (event.data === PlayerState.PLAYING) {
                startedOnceRef.current = true;
                setIsPlaying(true);
                setAutoplayBlocked(false);
                onUserStarted();
              } else if (event.data === PlayerState.PAUSED) {
                setIsPlaying(false);
              } else if (event.data === PlayerState.ENDED) {
                try {
                  event.target.seekTo(START_SECONDS, true);
                  event.target.playVideo();
                } catch {
                  // Ignore
                }
              }
            },
            onError: () => {
              if (!cancelled) {
                setIsPlaying(false);
              }
            },
          },
        });
      });

      return () => {
        cancelled = true;
        if (autoplayCheckTimer) window.clearTimeout(autoplayCheckTimer);
        if (playerRef.current) {
          try {
            playerRef.current.destroy();
          } catch {
            // Ignore cleanup errors
          }
          playerRef.current = null;
        }
      };
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const togglePlay = () => {
      const player = playerRef.current;
      if (!player || !isReadyRef.current) {
        attemptPlayFromStart(true);
        return;
      }

      try {
        if (isPlaying) {
          player.pauseVideo();
          setIsPlaying(false);
        } else {
          if (!startedOnceRef.current) {
            player.seekTo(START_SECONDS, true);
            startedOnceRef.current = true;
          }
          if (isMuted) {
            player.unMute();
            setIsMuted(false);
          }
          player.playVideo();
          setIsPlaying(true);
          setAutoplayBlocked(false);
          onUserStarted();
        }
      } catch {
        setAutoplayBlocked(true);
      }
    };

    const toggleMute = () => {
      const player = playerRef.current;
      if (!player || !isReadyRef.current) return;
      try {
        if (isMuted) {
          player.unMute();
          setIsMuted(false);
        } else {
          player.mute();
          setIsMuted(true);
        }
      } catch {
        // Ignore
      }
    };

    const controlSurface =
      tone === 'dark'
        ? 'bg-[#2a1f40]/60 border-[#f5e2b8]/25 text-[#fdf8f2] hover:bg-[#382954]/75'
        : 'bg-white/75 border-[#d9b066]/35 text-[#4b354d] hover:bg-white/95 shadow-sm';

    return (
      <>
        {/* Offscreen persistent YouTube player (kept non-display:none so audio never pauses across stages) */}
        <div
          ref={containerRef}
          aria-hidden="true"
          className="pointer-events-none fixed -bottom-10 -left-10 h-1 w-1 overflow-hidden opacity-0"
        />

        {/* Floating minimal music controls */}
        <div
          className="fixed top-4 right-4 z-50 flex items-center gap-2 sm:top-5 sm:right-5"
          role="group"
          aria-label="Music controls"
        >
          <button
            type="button"
            onClick={togglePlay}
            aria-label={isPlaying ? 'Pause background music' : 'Play background music'}
            className={`group flex h-11 items-center gap-2 rounded-full border px-3.5 backdrop-blur-md transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e5c27b] ${controlSurface}`}
          >
            {isPlaying && !isMuted ? (
              <span className="flex h-3.5 items-end gap-[2px]" aria-hidden="true">
                <span
                  className="w-[2px] h-full rounded-full bg-current origin-bottom"
                  style={{ animation: 'sound-bar 0.9s ease-in-out infinite' }}
                />
                <span
                  className="w-[2px] h-full rounded-full bg-current origin-bottom"
                  style={{ animation: 'sound-bar 0.7s ease-in-out 0.15s infinite' }}
                />
                <span
                  className="w-[2px] h-full rounded-full bg-current origin-bottom"
                  style={{ animation: 'sound-bar 1.05s ease-in-out 0.3s infinite' }}
                />
              </span>
            ) : (
              <Music2 className="h-4 w-4 opacity-80" aria-hidden="true" />
            )}
            <span className="text-xs font-medium tracking-wide whitespace-nowrap">
              {isPlaying ? 'Pause' : isReady ? 'Play' : 'Music'}
            </span>
            {isPlaying ? (
              <Pause className="h-3.5 w-3.5 opacity-80" aria-hidden="true" />
            ) : (
              <Play className="h-3.5 w-3.5 opacity-80" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={toggleMute}
            aria-label={isMuted ? 'Unmute background music' : 'Mute background music'}
            className={`flex h-11 w-11 items-center justify-center rounded-full border backdrop-blur-md transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e5c27b] ${controlSurface}`}
          >
            {isMuted ? (
              <VolumeX className="h-4 w-4 opacity-85" aria-hidden="true" />
            ) : (
              <Volume2 className="h-4 w-4 opacity-85" aria-hidden="true" />
            )}
          </button>
        </div>

        {/* Autoplay blocked fallback prompt */}
        {showTapPrompt && autoplayBlocked && !isPlaying && (
          <div className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 px-4 sm:bottom-7">
            <button
              type="button"
              onClick={() => attemptPlayFromStart(true)}
              className="group flex items-center gap-2.5 rounded-full border border-[#f5e2b8]/55 bg-gradient-to-r from-[#f7c6d5]/95 via-[#fdf8f2]/95 to-[#dfd1f0]/95 px-6 py-3 text-sm font-medium text-[#3b2844] shadow-[0_10px_34px_rgba(20,12,35,0.45)] backdrop-blur-md transition-all duration-200 hover:scale-[1.03] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e5c27b] whitespace-nowrap"
            >
              <Play className="h-4 w-4 fill-[#d16b8f] text-[#d16b8f]" aria-hidden="true" />
              <span>Tap to Begin</span>
            </button>
          </div>
        )}
      </>
    );
  },
);
