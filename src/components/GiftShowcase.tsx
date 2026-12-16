import { useState } from 'react';
import { ExternalLink, Gift, Check, Copy, ArrowLeft } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

interface GiftOption {
  id: string;
  brand: string;
  category: string;
  title: string;
  sizeNote?: string;
  subtitle: string;
  url: string;
  image: string;
  imageAlt: string;
  imagePositionClass: string;
}

const GIFT_OPTIONS: GiftOption[] = [
  {
    id: 'zaydn-sneaker',
    brand: 'Zaydn',
    category: 'Footwear',
    title: "ASH Beige Brown Men's Casual Sneaker",
    sizeNote: 'Size: 9 Number',
    subtitle: 'Ash grey, warm beige suede, and brown casual low-top sneaker.',
    url: 'http://zaydns.com/products/ash-beige-brown-mens-casual-sneaker',
    image: '/assets/aistudio/image_babef2ec.png',
    imageAlt: "Zaydn ASH Beige Brown Men's Casual Sneaker - Size 9 Number",
    imagePositionClass: 'object-[50%_75%]',
  },
  {
    id: 'sarkar-legacy-set',
    brand: 'Sarkar',
    category: 'Perfume Gift Set',
    title: 'The Legacy Set (4 × 20ml)',
    subtitle: 'Four signatures — Sarkar, Orion, Noble & Throne (20 ml each) in a premium leather-textured case.',
    url: 'https://www.sarkar.store/products/the-legacy-set-4-20ml',
    image: 'https://cdn.shopify.com/s/files/1/0937/2778/5239/files/image_1.webp?v=1787734815',
    imageAlt: 'The Legacy Set (4 × 20ml) Perfume Gift Set by Sarkar',
    imagePositionClass: 'object-center',
  },
  {
    id: 'sonata-poze-watch',
    brand: 'Poze by Sonata',
    category: 'Analog Watch',
    title: 'Poze Quartz Blue Dial Leather Watch',
    subtitle: 'Blue round dial with brown leather strap and quartz analog movement (SP70117SL01W).',
    url: 'https://www.sonatawatches.in/product/poze-by-sonata-quartz-analog-blue-dial-brown-leather-strap-watch-for-men-sp70117sl01w.html?lang=en_IN',
    image: 'https://www.sonatawatches.in/dw/image/v2/BKDD_PRD/on/demandware.static/-/Sites-titan-master-catalog/default/dw67eeedb5/images/Sonata/Catalog/SP70117SL01W_1.jpg',
    imageAlt: 'Poze by Sonata Quartz Analog Blue Dial Brown Leather Strap Watch for Men',
    imagePositionClass: 'object-center',
  },
];

function SantaHatIllustration({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 96 78"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Drop shadow under brim */}
      <ellipse cx="43" cy="64" rx="34" ry="7" fill="rgba(15,23,42,0.16)" />
      {/* Crimson hat body */}
      <path
        d="M14 55C18 28 38 11 66 13C74 14 81 19 83 25C70 23 62 29 59 37C67 39 72 47 72 56H14Z"
        fill="#C41E3A"
      />
      {/* Warm velvet highlight */}
      <path
        d="M24 50C28 31 41 19 60 18C47 22 37 33 34 50H24Z"
        fill="#DE3550"
        opacity="0.65"
      />
      {/* Fluffy pom-pom */}
      <circle cx="83" cy="27" r="9.5" fill="#FFFFFF" stroke="#E7E5E4" strokeWidth="1.5" />
      {/* Scalloped faux-fur brim */}
      <path
        d="M11 54C11 49.5 15 46.5 19.5 47.5C22.5 45 27.5 45 30.5 47.5C34 45 39.5 45 43 47.5C46.5 45 52 45 55.5 47.5C58.5 45 63.5 45 66.5 47.5C71 46.5 75 49.5 75 54C75 59 71 62 66 62H20C15 62 11 59 11 54Z"
        fill="#FFFFFF"
        stroke="#E7E5E4"
        strokeWidth="1.5"
      />
    </svg>
  );
}

interface GiftShowcaseProps {
  visible: boolean;
  onBackToNote?: () => void;
}

export function GiftShowcase({ visible, onBackToNote }: GiftShowcaseProps) {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showSantaHats, setShowSantaHats] = useState(true);
  const [wiggleId, setWiggleId] = useState<string | null>(null);

  const handleCopyLink = async (id: string, url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(id);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === id ? null : prev));
      }, 1800);
    } catch {
      // Clipboard API unavailable; ignore gracefully
    }
  };

  const handleHatClick = (id: string) => {
    setWiggleId(id);
    window.setTimeout(() => {
      setWiggleId((prev) => (prev === id ? null : prev));
    }, 650);
  };

  return (
    <motion.section
      aria-label="Gift choices"
      initial={false}
      animate={{
        opacity: visible ? 1 : 0.45,
        y: visible ? 0 : 12,
      }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
    >
      {onBackToNote && (
        <button
          type="button"
          onClick={onBackToNote}
          className="mb-3 inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs font-semibold text-stone-700 hover:border-stone-300 hover:bg-stone-50 hover:text-stone-950 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c41e3a]"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Back to Secret Note</span>
        </button>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2.5 mb-5">
        <div className="min-w-0">
          <h3 className="font-display text-[1.35rem] sm:text-2xl font-bold text-stone-950 tracking-[-0.02em]">
            Three Gift Links 🎁
          </h3>
          <p className="mt-0.5 text-xs font-medium text-stone-700">
            Whichever one you like best
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowSantaHats((prev) => !prev)}
          aria-pressed={showSantaHats}
          className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c41e3a] ${
            showSantaHats
              ? 'border-[#c41e3a]/30 bg-[#fff1f2] text-[#b01831] hover:bg-[#ffe4e6]'
              : 'border-stone-200 bg-white text-stone-700 hover:border-stone-300 hover:bg-stone-50'
          }`}
        >
          <SantaHatIllustration className="w-5 h-4 shrink-0" />
          <span>{showSantaHats ? 'Santa Hats: On' : 'Santa Hats: Off'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {GIFT_OPTIONS.map((item, idx) => {
          const isFallback = failedImages[item.id];
          const isCopied = copiedId === item.id;
          const isRightHat = idx % 2 === 1;
          const isWiggling = wiggleId === item.id;

          return (
            <motion.article
              key={item.id}
              initial={{ opacity: 0, y: 18, scale: 0.98 }}
              animate={{
                opacity: visible ? 1 : 0.55,
                y: visible ? 0 : 10,
                scale: visible ? 1 : 0.98,
              }}
              transition={{
                duration: 0.45,
                delay: visible ? idx * 0.14 : 0,
                ease: [0.16, 1, 0.3, 1],
              }}
              whileHover={{ y: -4 }}
              className="group relative flex flex-col rounded-2xl border border-stone-200 bg-white shadow-[0_12px_36px_rgba(15,23,42,0.08)] transition-colors duration-200 hover:border-[#c41e3a]/35"
            >
              <AnimatePresence>
                {showSantaHats && (
                  <motion.button
                    type="button"
                    aria-label={`Wiggle festive Santa hat on ${item.title}`}
                    onClick={() => handleHatClick(item.id)}
                    initial={{ opacity: 0, scale: 0.4, y: -16, rotate: isRightHat ? 22 : -22 }}
                    animate={{
                      opacity: 1,
                      scale: isWiggling ? [1, 1.16, 0.96, 1.05, 1] : 1,
                      y: isWiggling ? [0, -8, 0, -4, 0] : 0,
                      rotate: isWiggling
                        ? isRightHat
                          ? [14, 24, 6, 18, 14]
                          : [-14, -24, -6, -18, -14]
                        : isRightHat
                          ? 14
                          : -14,
                    }}
                    exit={{ opacity: 0, scale: 0.35, y: -14 }}
                    transition={{
                      type: 'spring',
                      stiffness: 380,
                      damping: 20,
                    }}
                    className={`absolute -top-5 z-10 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c41e3a] rounded-lg ${
                      isRightHat ? '-right-1' : '-left-1'
                    }`}
                  >
                    <SantaHatIllustration
                      className={`w-[72px] h-[58px] sm:w-20 sm:h-16 drop-shadow-md ${
                        isRightHat ? '-scale-x-100' : ''
                      }`}
                    />
                  </motion.button>
                )}
              </AnimatePresence>

              <a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="relative block aspect-square w-full overflow-hidden rounded-t-2xl bg-stone-50 border-b border-stone-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c41e3a]"
              >
                {!isFallback ? (
                  <img
                    src={item.image}
                    alt={item.imageAlt}
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setFailedImages((prev) => ({ ...prev, [item.id]: true }))
                    }
                    className={`h-full w-full object-cover ${item.imagePositionClass} transition-transform duration-500 ease-out group-hover:scale-[1.03]`}
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-stone-50 p-6 text-center">
                    <Gift className="h-9 w-9 text-[#c41e3a]" aria-hidden="true" />
                    <span className="font-display text-lg font-semibold text-stone-900">
                      {item.title}
                    </span>
                  </div>
                )}
              </a>

              <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-stone-600">
                    <span>Gift 0{idx + 1}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.brand}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.category}</span>
                  </div>

                  <h4 className="mt-1.5 font-display text-lg sm:text-xl font-bold text-stone-950 tracking-[-0.015em] leading-snug">
                    {item.title}
                  </h4>

                  {item.sizeNote && (
                    <p className="mt-1.5 text-sm font-bold text-[#c41e3a]">
                      {item.sizeNote}
                    </p>
                  )}

                  <p className="mt-2 text-sm leading-relaxed text-stone-700">
                    {item.subtitle}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-stone-100 flex items-center gap-2.5">
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 min-h-[46px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#c41e3a] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#a91830] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900"
                  >
                    <span>Open Gift Link</span>
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  </a>

                  <button
                    type="button"
                    onClick={() => handleCopyLink(item.id, item.url)}
                    aria-label={`Copy link for ${item.title}`}
                    className="min-h-[46px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-sm font-medium text-stone-700 hover:border-stone-300 hover:bg-stone-100 hover:text-stone-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c41e3a]"
                  >
                    {isCopied ? (
                      <>
                        <Check className="h-4 w-4 text-[#165b33]" aria-hidden="true" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4" aria-hidden="true" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </motion.article>
          );
        })}
      </div>
    </motion.section>
  );
}
