import { useRef, useState, useCallback } from 'react';
import type { SurpriseStage } from './types';
import { MusicPlayer, type MusicPlayerHandle } from './components/MusicPlayer';
import { AmbientParticles } from './components/AmbientParticles';
import { PasswordLock } from './components/PasswordLock';
import { BloomingTreeScene } from './components/BloomingTreeScene';
import { GiftBoxScene } from './components/GiftBoxScene';
import { BirthdayReveal } from './components/BirthdayReveal';
import { PersonalLetter } from './components/PersonalLetter';

export default function App() {
  const [stage, setStage] = useState<SurpriseStage>('lock');
  const [treeKey, setTreeKey] = useState(0);
  const [musicStartedByUser, setMusicStartedByUser] = useState(false);
  const musicRef = useRef<MusicPlayerHandle | null>(null);

  const handleFirstInteraction = useCallback(() => {
    musicRef.current?.startMusic();
  }, []);

  const handleReplayTree = useCallback(() => {
    setTreeKey((k) => k + 1);
    setStage('tree');
  }, []);

  const backgroundClass =
    stage === 'lock'
      ? 'bg-[radial-gradient(ellipse_at_top,#3c2858_0%,#241838_52%,#191128_100%)]'
      : stage === 'tree'
        ? 'bg-[#e8bfd0]'
        : stage === 'gift'
          ? 'bg-[radial-gradient(ellipse_at_top,#f6e2ef_0%,#e7dbf5_52%,#fbf1e5_100%)]'
          : stage === 'reveal'
            ? 'bg-[radial-gradient(ellipse_at_top,#fce8ef_0%,#f3e7f7_48%,#fbf3e7_100%)]'
            : 'bg-[radial-gradient(ellipse_at_top,#fbf0e6_0%,#f5e8f2_55%,#f9f2e9_100%)]';

  return (
    <main
      className={`relative min-h-dvh w-full overflow-x-hidden transition-colors duration-1000 ${backgroundClass}`}
    >
      {/* Ambient soft color orbs for atmospheric depth */}
      {stage === 'lock' && (
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
          <div className="absolute -top-28 -left-24 h-80 w-80 rounded-full bg-[#c683a5]/20 blur-[100px]" />
          <div className="absolute -right-24 bottom-8 h-96 w-96 rounded-full bg-[#8f74c2]/22 blur-[110px]" />
          <div className="absolute bottom-1/3 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full bg-[#e5c27b]/10 blur-[90px]" />
        </div>
      )}

      {(stage === 'gift' || stage === 'reveal' || stage === 'letter') && (
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
          <div className="absolute -top-24 left-1/4 h-96 w-96 rounded-full bg-[#f7c6d5]/30 blur-[110px]" />
          <div className="absolute right-1/6 bottom-0 h-96 w-96 rounded-full bg-[#dfd1f0]/38 blur-[120px]" />
          <div className="absolute top-1/2 -left-20 h-72 w-72 rounded-full bg-[#f5e2b8]/26 blur-[100px]" />
        </div>
      )}

      {/* Ambient background particles tailored to current mood */}
      {stage === 'lock' && <AmbientParticles mode="lock" />}
      {(stage === 'gift' || stage === 'reveal' || stage === 'letter') && (
        <AmbientParticles mode="petals" />
      )}

      {/* Persistent YouTube background music player — never unmounted or restarted across scenes */}
      <MusicPlayer
        ref={musicRef}
        tone={stage === 'lock' ? 'dark' : 'light'}
        showTapPrompt={!musicStartedByUser && stage === 'lock'}
        onUserStarted={() => setMusicStartedByUser(true)}
      />

      {/* Sequential surprise stages */}
      {stage === 'lock' && (
        <PasswordLock
          onUnlock={() => setStage('tree')}
          onFirstInteraction={handleFirstInteraction}
        />
      )}

      {stage === 'tree' && (
        <BloomingTreeScene
          key={treeKey}
          onComplete={() => setStage('gift')}
        />
      )}

      {stage === 'gift' && (
        <GiftBoxScene onNext={() => setStage('reveal')} />
      )}

      {stage === 'reveal' && (
        <BirthdayReveal onNext={() => setStage('letter')} />
      )}

      {stage === 'letter' && (
        <PersonalLetter
          onBackToPhoto={() => setStage('reveal')}
          onReplayTree={handleReplayTree}
        />
      )}
    </main>
  );
}
