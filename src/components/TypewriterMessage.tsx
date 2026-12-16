import { useEffect, useMemo, useState } from 'react';
import { RotateCcw, FastForward, ArrowRight } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { PeekingSantaHeader } from './PeekingSantaHeader';

interface TypewriterMessageProps {
  santaName: string;
  replayKey: number;
  onComplete: () => void;
  onReplay: () => void;
  onContinue: () => void;
}

const MESSAGE_PARAGRAPHS = [
  'Hello, Secret Santa! 🎅🎁',
  "Surprise! Looks like you've got my name! 😄",
  'First of all, a big thank you for being my Secret Santa! 🧑🏻‍🎄',
  "I've shared three gift links below. You can choose whichever one you like the most for me. No pressure at all! I'll be happy with anything you pick. 😊",
  "Just a little hint: I'm already excited to see what surprise you've planned for me! 👀🎁",
  'Thank you for making this Secret Santa extra special and fun!',
  'Wishing you lots of happiness, laughter, and Christmas magic! 🎄✨',
  'Your Secret Santa Buddy! 🎅',
];

export function TypewriterMessage({
  santaName,
  replayKey,
  onComplete,
  onReplay,
  onContinue,
}: TypewriterMessageProps) {
  const fullText = useMemo(() => MESSAGE_PARAGRAPHS.join('\n\n'), []);
  const chars = useMemo(() => Array.from(fullText), [fullText]);
  const [visibleCount, setVisibleCount] = useState(0);
  const [isDone, setIsDone] = useState(false);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      setVisibleCount(chars.length);
      setIsDone(true);
      onComplete();
      return;
    }

    setVisibleCount(0);
    setIsDone(false);

    let index = 0;
    let timerId = 0;

    const step = () => {
      index += 1;
      setVisibleCount(index);

      if (index >= chars.length) {
        setIsDone(true);
        onComplete();
        return;
      }

      const currentChar = chars[index - 1];
      let delay = 16;
      if (currentChar === '\n') delay = 120;
      else if (currentChar === '!' || currentChar === '.') delay = 85;
      else if (currentChar === ',') delay = 50;

      timerId = window.setTimeout(step, delay);
    };

    timerId = window.setTimeout(step, 240);
    return () => window.clearTimeout(timerId);
  }, [chars, replayKey, onComplete]);

  const handleSkip = () => {
    setVisibleCount(chars.length);
    setIsDone(true);
    onComplete();
  };

  const renderedText = chars.slice(0, visibleCount).join('');
  const paragraphs = renderedText.split('\n\n');

  return (
    <motion.section
      aria-label="Personal Secret Santa thank you note"
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
    >
      <PeekingSantaHeader />

      <div className="relative z-10 rounded-2xl border border-stone-200 bg-white px-4 py-5 pt-6 sm:px-6 sm:py-6 sm:pt-7 shadow-[0_14px_40px_rgba(15,23,42,0.08)]">
        <div className="flex flex-wrap items-center justify-between gap-2.5 pb-4 border-b border-stone-200/80">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <motion.div
              aria-hidden="true"
              animate={{ rotate: [-6, 6, -6], y: [0, -2, 0] }}
              transition={{ repeat: Infinity, duration: 2.8, ease: 'easeInOut' }}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#fff1f2] border border-[#fecdd3] text-xl"
            >
              🎅
            </motion.div>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold tracking-[0.12em] uppercase text-[#c41e3a]">
                Secret Santa Note
              </p>
              <h2 className="mt-0.5 font-display text-lg sm:text-xl font-bold text-stone-900 tracking-[-0.02em] break-words">
                Dear {santaName},
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {!isDone ? (
              <button
                type="button"
                onClick={handleSkip}
                className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-stone-50 px-3 py-1.5 text-xs font-medium text-stone-700 hover:border-stone-300 hover:bg-stone-100 hover:text-stone-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c41e3a]"
              >
                <FastForward className="w-3.5 h-3.5" aria-hidden="true" />
                Show full note
              </button>
            ) : (
              <button
                type="button"
                onClick={onReplay}
                className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-stone-50 px-3 py-1.5 text-xs font-medium text-stone-700 hover:border-stone-300 hover:bg-stone-100 hover:text-stone-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c41e3a]"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                Replay typing
              </button>
            )}
          </div>
        </div>

        <div
          className="mt-4 min-h-[140px] space-y-3 text-[14.5px] sm:text-[15.5px] leading-[1.66] text-stone-900 font-medium"
          aria-live="polite"
        >
        {paragraphs.map((para, idx) => {
          const isLastActiveParagraph = idx === paragraphs.length - 1;
          return (
            <p key={idx} className={idx === 0 ? 'font-semibold text-stone-950' : 'text-stone-900'}>
              {para}
              {!isDone && isLastActiveParagraph && (
                <span className="typewriter-caret" aria-hidden="true" />
              )}
            </p>
          );
        })}
        </div>

        <AnimatePresence>
          {isDone && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="mt-6 pt-5 border-t border-stone-100"
            >
              <motion.button
                type="button"
                onClick={onContinue}
                whileHover={{ scale: 1.015 }}
                whileTap={{ scale: 0.98 }}
                className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#c41e3a] px-6 py-3 text-base font-semibold text-white hover:bg-[#a91830] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900"
              >
                <span>Continue</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.section>
  );
}
