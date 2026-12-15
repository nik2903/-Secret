import { useEffect, useMemo, useState } from 'react';
import { RotateCcw, FastForward } from 'lucide-react';
import { motion } from 'motion/react';
import { PeekingSantaHeader } from './PeekingSantaHeader';

interface TypewriterMessageProps {
  santaName: string;
  replayKey: number;
  onComplete: () => void;
  onReplay: () => void;
}

const MESSAGE_PARAGRAPHS = [
  '🎅 Hello, Secret Santa! 🎁',
  "Surprise! Looks like you've got my name! 😄",
  'Thank you for being my Secret Santa!',
  "I've shared two gift links below. Feel free to choose whichever you like the most for me. No pressure, just pick the one you think is best! 😊",
  'Thanks for making this Secret Santa fun! 🎄✨',
];

export function TypewriterMessage({
  santaName,
  replayKey,
  onComplete,
  onReplay,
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
      let delay = 22;
      if (currentChar === '\n') delay = 180;
      else if (currentChar === '!' || currentChar === '.') delay = 140;
      else if (currentChar === ',') delay = 75;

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

      <div className="relative z-10 rounded-2xl border border-stone-200 bg-white px-5 py-6 pt-7 shadow-[0_14px_40px_rgba(15,23,42,0.08)]">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-stone-200/80">
          <div className="flex items-center gap-3">
            <motion.div
              aria-hidden="true"
              animate={{ rotate: [-6, 6, -6], y: [0, -2, 0] }}
              transition={{ repeat: Infinity, duration: 2.8, ease: 'easeInOut' }}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#fff1f2] border border-[#fecdd3] text-xl"
            >
              🎅
            </motion.div>
            <div>
              <p className="text-[11px] font-semibold tracking-[0.12em] uppercase text-[#c41e3a]">
                Secret Santa Note
              </p>
              <h2 className="mt-0.5 font-display text-xl font-bold text-stone-900 tracking-[-0.02em]">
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
          className="mt-5 min-h-[140px] space-y-3.5 text-[15.5px] leading-[1.68] text-stone-900 font-medium"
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
      </div>
    </motion.section>
  );
}
