import { motion } from 'motion/react';

export function PeekingSantaHeader() {
  return (
    <div
      aria-hidden="true"
      className="relative z-20 mx-auto w-[204px] sm:w-[224px] -mb-[13px] pointer-events-none select-none"
    >
      <motion.svg
        viewBox="0 0 260 118"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        initial={{ y: 12, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="w-full h-auto drop-shadow-[0_6px_14px_rgba(15,23,42,0.12)]"
      >
        <defs>
          <radialGradient id="santaFaceGrad" cx="50%" cy="42%" r="58%">
            <stop offset="0%" stopColor="#FFE1CB" />
            <stop offset="72%" stopColor="#F7C2A2" />
            <stop offset="100%" stopColor="#EAA882" />
          </radialGradient>
          <linearGradient id="santaHatGrad" x1="88" y1="8" x2="178" y2="66" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#E12D48" />
            <stop offset="55%" stopColor="#C41E3A" />
            <stop offset="100%" stopColor="#9B142C" />
          </linearGradient>
          <linearGradient id="mittenGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#DE2A46" />
            <stop offset="100%" stopColor="#A91830" />
          </linearGradient>
        </defs>

        {/* Subtle festive sparkles beside Santa */}
        <motion.g
          animate={{ opacity: [0.45, 1, 0.45], scale: [0.92, 1.08, 0.92] }}
          transition={{ repeat: Infinity, duration: 2.6, ease: 'easeInOut' }}
          style={{ transformOrigin: '46px 46px' }}
        >
          <path d="M46 37L48.2 43.8L55 46L48.2 48.2L46 55L43.8 48.2L37 46L43.8 43.8L46 37Z" fill="#F59E0B" />
        </motion.g>
        <motion.g
          animate={{ opacity: [0.5, 1, 0.5], scale: [0.9, 1.1, 0.9] }}
          transition={{ repeat: Infinity, duration: 2.2, delay: 0.9, ease: 'easeInOut' }}
          style={{ transformOrigin: '214px 40px' }}
        >
          <path d="M214 32L215.9 38.1L222 40L215.9 41.9L214 48L212.1 41.9L206 40L212.1 38.1L214 32Z" fill="#F59E0B" />
        </motion.g>

        {/* Santa shoulders peeking behind card rim */}
        <path
          d="M66 112C70 92 94 84 130 84C166 84 190 92 194 112H66Z"
          fill="#B31B34"
        />

        {/* Head & Hat gently bobbing */}
        <motion.g
          animate={{ y: [0, -2.5, 0], rotate: [-1.2, 1.2, -1.2] }}
          transition={{ repeat: Infinity, duration: 3.4, ease: 'easeInOut' }}
          style={{ transformOrigin: '130px 76px' }}
        >
          {/* Santa Ears */}
          <ellipse cx="90" cy="64" rx="7.5" ry="9" fill="#F3B896" />
          <ellipse cx="170" cy="64" rx="7.5" ry="9" fill="#F3B896" />

          {/* Fluffy Beard Base */}
          <path
            d="M89 67C85 83 96 105 130 107C164 105 175 83 171 67C162 72 146 74 130 74C114 74 98 72 89 67Z"
            fill="#FFFFFF"
            stroke="#E7E5E4"
            strokeWidth="1.2"
          />

          {/* Face */}
          <ellipse cx="130" cy="59" rx="36" ry="30" fill="url(#santaFaceGrad)" />

          {/* Rosy Cheeks */}
          <ellipse cx="105" cy="67" rx="7.5" ry="5" fill="#F28D8D" opacity="0.55" />
          <ellipse cx="155" cy="67" rx="7.5" ry="5" fill="#F28D8D" opacity="0.55" />

          {/* Warm Smile */}
          <path
            d="M120 77C124 83 136 83 140 77C136 79.5 124 79.5 120 77Z"
            fill="#9F2435"
          />

          {/* Fluffy Mustache */}
          <path
            d="M130 70C123 66 109 67 104 75C108 79 120 78 129 73C138 78 150 79 154 75C149 67 137 66 130 70Z"
            fill="#FFFFFF"
            stroke="#E7E5E4"
            strokeWidth="1"
          />

          {/* Button Nose */}
          <ellipse cx="130" cy="65" rx="7.2" ry="5.8" fill="#EE917F" />
          <ellipse cx="128" cy="63.3" rx="2.5" ry="1.5" fill="#FFC5B7" opacity="0.8" />

          {/* White Eyebrows */}
          <path d="M104 45C109 41 117 41 122 44" stroke="#FFFFFF" strokeWidth="4.6" strokeLinecap="round" />
          <path d="M138 44C143 41 151 41 156 45" stroke="#FFFFFF" strokeWidth="4.6" strokeLinecap="round" />

          {/* Left Eye behind tinted round glass */}
          <circle cx="114" cy="54" r="3.4" fill="#1C1917" />
          <circle cx="115.2" cy="52.8" r="1.1" fill="#FFFFFF" />

          {/* Right Winking Eye */}
          <path
            d="M139 55C142.5 51.2 149.5 51.2 153 55"
            stroke="#292524"
            strokeWidth="2.8"
            strokeLinecap="round"
          />

          {/* Cool Round Glasses */}
          <circle cx="114" cy="54" r="11" fill="#1C1917" fillOpacity="0.46" stroke="#1C1917" strokeWidth="2.4" />
          <path d="M107 49L112 56" stroke="#FFFFFF" strokeOpacity="0.35" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="146" cy="54" r="11" stroke="#1C1917" strokeWidth="2.4" />
          <path d="M125 53.5H135" stroke="#1C1917" strokeWidth="2.4" strokeLinecap="round" />

          {/* Santa Hat */}
          <path
            d="M93 38C96 14 118 4 146 6C165 8 179 18 184 36C174 31 164 31 158 37C142 33 112 33 93 38Z"
            fill="url(#santaHatGrad)"
          />
          {/* Pom-pom */}
          <circle cx="184" cy="39" r="9.5" fill="#FFFFFF" stroke="#E7E5E4" strokeWidth="1.2" />
          {/* Hat Fluffy Fur Brim */}
          <path
            d="M87 38C87 32 94 29 101 31C106 27 114 27 120 30C126 27 134 27 140 30C146 27 154 27 159 31C166 29 173 32 173 38C173 44 166 47 159 46C146 44 114 44 101 46C94 47 87 44 87 38Z"
            fill="#FFFFFF"
            stroke="#E7E5E4"
            strokeWidth="1.2"
          />
        </motion.g>

        {/* Left & Right Red Mittens gripping the top rim of the card */}
        <g>
          {/* Left fluffy cuff & mitten */}
          <ellipse cx="67" cy="103" rx="14" ry="7" fill="#FFFFFF" stroke="#E7E5E4" strokeWidth="1.2" />
          <rect x="58" y="96" width="22" height="19" rx="9" fill="url(#mittenGrad)" />
          <ellipse cx="77" cy="105" rx="5.5" ry="4.5" fill="#C41E3A" />

          {/* Right fluffy cuff & mitten */}
          <ellipse cx="193" cy="103" rx="14" ry="7" fill="#FFFFFF" stroke="#E7E5E4" strokeWidth="1.2" />
          <rect x="180" y="96" width="22" height="19" rx="9" fill="url(#mittenGrad)" />
          <ellipse cx="183" cy="105" rx="5.5" ry="4.5" fill="#C41E3A" />
        </g>
      </motion.svg>
    </div>
  );
}
