import { FormEvent, useCallback, useState } from 'react';
import { Gift, ArrowRight } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { ThreeSantaBackground } from './components/ThreeSantaBackground';
import { TypewriterMessage } from './components/TypewriterMessage';
import { GiftShowcase } from './components/GiftShowcase';
import { ConfettiBurst } from './components/ConfettiBurst';
import { PeekingSantaHeader } from './components/PeekingSantaHeader';

export default function App() {
  const [nameInput, setNameInput] = useState('');
  const [santaName, setSantaName] = useState<string | null>(null);
  const [showGifts, setShowGifts] = useState(false);
  const [replayKey, setReplayKey] = useState(0);
  const [burstKey, setBurstKey] = useState(0);
  const [nameError, setNameError] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = nameInput.trim();
    if (!trimmed) {
      setNameError('Please enter your name to unwrap your Secret Santa note.');
      return;
    }
    setNameError('');
    setShowGifts(false);
    setSantaName(trimmed);
    setBurstKey((b) => b + 1);
  };

  const handleTypingComplete = useCallback(() => {}, []);

  const handleReplay = useCallback(() => {
    setReplayKey((k) => k + 1);
    setBurstKey((b) => b + 1);
  }, []);

  const handleContinueToGifts = useCallback(() => {
    setShowGifts(true);
    setBurstKey((b) => b + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleBackToNote = useCallback(() => {
    setShowGifts(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <div className="relative min-h-[100dvh] w-full overflow-x-hidden text-stone-900 flex flex-col">
      <ThreeSantaBackground revealed={santaName !== null} burstKey={burstKey} />
      <ConfettiBurst burstKey={burstKey} />

      <header className="relative z-10 w-full max-w-[430px] mx-auto px-4 sm:px-5 pt-5 pb-1.5 flex items-center justify-center">
        <motion.span
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="font-display text-[1.75rem] sm:text-[1.9rem] font-bold tracking-[-0.025em] text-stone-950 text-center whitespace-nowrap shrink-0"
        >
          Secret Santa 🎅
        </motion.span>
      </header>

      <main className="relative z-10 flex-1 w-full max-w-[430px] mx-auto px-4 sm:px-5 py-3 pb-7 flex flex-col justify-center">
        <AnimatePresence mode="wait">
          {!santaName ? (
            <motion.section
              key="name-entry"
              aria-label="Secret Santa name entry"
              initial={{ opacity: 0, y: 20, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -14, scale: 0.97 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="w-full mx-auto"
            >
              <PeekingSantaHeader />

              <div className="relative z-10 rounded-2xl border border-stone-200 bg-white p-5 pt-6 sm:p-6 sm:pt-7 shadow-[0_16px_42px_rgba(15,23,42,0.08)]">
                <div className="flex items-center gap-2 text-[11px] sm:text-xs font-semibold tracking-[0.12em] uppercase text-[#c41e3a]">
                  <motion.span
                    animate={{ rotate: [0, -10, 10, 0] }}
                    transition={{ repeat: Infinity, repeatDelay: 2.5, duration: 0.9 }}
                    className="inline-flex shrink-0"
                  >
                    <Gift className="w-4 h-4" aria-hidden="true" />
                  </motion.span>
                  <span>Ho Ho Ho · Holiday Surprise</span>
                </div>

                <h1 className="mt-2 font-display text-[1.65rem] sm:text-[1.85rem] font-bold text-stone-950 tracking-[-0.025em] leading-[1.15] [text-wrap:balance]">
                  Hello, Secret Santa! 🎅
                </h1>

                <p className="mt-2 text-[14.5px] sm:text-[15px] leading-relaxed text-stone-700 font-medium">
                  Type your name below to open your personal thank-you note and three gift ideas.
                </p>

                <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
                  <div>
                    <label
                      htmlFor="santa-name-input"
                      className="block text-sm font-semibold text-stone-800 mb-1.5"
                    >
                      Your Name
                    </label>
                    <input
                      id="santa-name-input"
                      type="text"
                      value={nameInput}
                      onChange={(e) => {
                        setNameInput(e.target.value);
                        if (nameError) setNameError('');
                      }}
                      placeholder="Enter your name..."
                      autoFocus
                      autoComplete="name"
                      maxLength={50}
                      className="w-full min-h-[48px] rounded-xl border border-stone-300 bg-white px-4 py-3 text-base text-stone-900 placeholder-stone-400 focus:border-[#c41e3a] focus:outline-none focus:ring-2 focus:ring-[#c41e3a]/25 transition-colors"
                    />
                    {nameError && (
                      <p role="alert" className="mt-2 text-sm font-medium text-[#c41e3a]">
                        {nameError}
                      </p>
                    )}
                  </div>

                  <motion.button
                    type="submit"
                    whileHover={{ scale: 1.015 }}
                    whileTap={{ scale: 0.98 }}
                    className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#c41e3a] px-6 py-3 text-base font-semibold text-white hover:bg-[#a91830] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900"
                  >
                    <Gift className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Unwrap Gift Note</span>
                    <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                  </motion.button>
                </form>
              </div>
            </motion.section>
          ) : !showGifts ? (
            <motion.div
              key="note-step"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="py-1"
            >
              <TypewriterMessage
                santaName={santaName}
                replayKey={replayKey}
                onComplete={handleTypingComplete}
                onReplay={handleReplay}
                onContinue={handleContinueToGifts}
              />
            </motion.div>
          ) : (
            <motion.div
              key="gifts-step"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="py-1"
            >
              <GiftShowcase visible onBackToNote={handleBackToNote} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="relative z-10 w-full max-w-[430px] mx-auto px-4 sm:px-5 py-4 text-center text-xs text-stone-500">
        Secret Santa 🎁 · Happy Holidays
      </footer>
    </div>
  );
}
