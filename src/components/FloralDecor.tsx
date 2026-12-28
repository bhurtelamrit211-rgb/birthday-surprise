export function CornerFloral({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 180 180"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Delicate curving stems */}
      <path
        d="M12 162 C 26 112, 58 64, 118 28 C 138 16, 156 12, 170 12"
        stroke="#c9a574"
        strokeWidth="1.5"
        strokeLinecap="round"
        opacity="0.72"
      />
      <path
        d="M22 142 C 52 124, 72 96, 86 64"
        stroke="#8fa88d"
        strokeWidth="1.4"
        strokeLinecap="round"
        opacity="0.72"
      />
      <path
        d="M54 92 C 88 86, 114 68, 136 42"
        stroke="#8fa88d"
        strokeWidth="1.2"
        strokeLinecap="round"
        opacity="0.68"
      />

      {/* Soft sage & gold leaves */}
      <path
        d="M26 132 C 12 114, 16 94, 34 90 C 42 108, 38 122, 26 132 Z"
        fill="#b8ccb4"
        opacity="0.72"
      />
      <path
        d="M78 66 C 84 44, 102 36, 118 44 C 108 62, 92 68, 78 66 Z"
        fill="#a7be9f"
        opacity="0.68"
      />
      <path
        d="M108 38 C 122 20, 144 16, 158 26 C 142 40, 124 44, 108 38 Z"
        fill="#e6cfa0"
        opacity="0.58"
      />
      <path
        d="M46 116 C 60 122, 74 114, 80 100 C 66 96, 52 104, 46 116 Z"
        fill="#c3d4bf"
        opacity="0.65"
      />

      {/* Lavender sprig buds */}
      <g fill="#c9b2e6" opacity="0.82">
        <ellipse cx="144" cy="22" rx="4" ry="7" transform="rotate(42 144 22)" />
        <ellipse cx="134" cy="30" rx="4" ry="6.5" transform="rotate(35 134 30)" />
        <ellipse cx="122" cy="40" rx="3.5" ry="6" transform="rotate(28 122 40)" />
        <ellipse cx="155" cy="18" rx="3.2" ry="5.5" transform="rotate(56 155 18)" />
      </g>

      {/* Main blush sakura blossom */}
      <g transform="translate(56, 62)">
        {[0, 72, 144, 216, 288].map((angle) => (
          <path
            key={angle}
            d="M0 -4 C 11 -10, 16 -24, 0 -30 C -16 -24, -11 -10, 0 -4 Z"
            fill={angle % 144 === 0 ? '#f7c2d2' : '#fad4df'}
            stroke="#e99bb4"
            strokeWidth="0.7"
            transform={`rotate(${angle})`}
            opacity="0.95"
          />
        ))}
        <circle cx="0" cy="0" r="6" fill="#fae5b8" />
        {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
          <circle
            key={angle}
            cx={Math.cos((angle * Math.PI) / 180) * 8.5}
            cy={Math.sin((angle * Math.PI) / 180) * 8.5}
            r="1.4"
            fill="#d4a44d"
          />
        ))}
      </g>

      {/* Secondary creamy white blossom */}
      <g transform="translate(96, 36) scale(0.68)">
        {[0, 72, 144, 216, 288].map((angle) => (
          <path
            key={angle}
            d="M0 -4 C 10 -10, 15 -22, 0 -27 C -15 -22, -10 -10, 0 -4 Z"
            fill="#fff8f4"
            stroke="#ecd1d9"
            strokeWidth="0.8"
            transform={`rotate(${angle})`}
            opacity="0.96"
          />
        ))}
        <circle cx="0" cy="0" r="5" fill="#f3d69b" />
      </g>

      {/* Small soft rose bud */}
      <g transform="translate(30, 102) scale(0.55)">
        {[0, 72, 144, 216, 288].map((angle) => (
          <path
            key={angle}
            d="M0 -4 C 10 -9, 14 -21, 0 -26 C -14 -21, -10 -9, 0 -4 Z"
            fill="#f2afc5"
            transform={`rotate(${angle})`}
            opacity="0.92"
          />
        ))}
        <circle cx="0" cy="0" r="4.5" fill="#f8e3b2" />
      </g>

      {/* Tiny golden dew sparkles */}
      <circle cx="72" cy="30" r="2.2" fill="#e5c27b" opacity="0.7" />
      <circle cx="118" cy="64" r="1.8" fill="#e5c27b" opacity="0.65" />
      <circle cx="42" cy="144" r="1.7" fill="#d9b066" opacity="0.6" />
    </svg>
  );
}

export function BotanicalDivider({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 220 28"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path d="M12 14 H86" stroke="#d9b066" strokeWidth="1" opacity="0.65" />
      <path d="M134 14 H208" stroke="#d9b066" strokeWidth="1" opacity="0.65" />
      <g transform="translate(110, 14)">
        {[0, 72, 144, 216, 288].map((angle) => (
          <ellipse
            key={angle}
            cx="0"
            cy="-6.5"
            rx="3.4"
            ry="5.5"
            fill={angle % 144 === 0 ? '#f4b5c9' : '#f9d5e0'}
            transform={`rotate(${angle})`}
          />
        ))}
        <circle cx="0" cy="0" r="2.8" fill="#d9b066" />
      </g>
      <ellipse cx="92" cy="14" rx="4.5" ry="2" fill="#bfd0ba" transform="rotate(-18 92 14)" />
      <ellipse cx="128" cy="14" rx="4.5" ry="2" fill="#bfd0ba" transform="rotate(18 128 14)" />
    </svg>
  );
}

export function TinyBlossom({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" fill="none" aria-hidden="true" className={className}>
      {[0, 72, 144, 216, 288].map((angle) => (
        <path
          key={angle}
          d="M20 17 C 25 13, 27 6, 20 3 C 13 6, 15 13, 20 17 Z"
          fill={angle % 144 === 0 ? '#f7c2d2' : '#fce4ec'}
          stroke="#e59db5"
          strokeWidth="0.6"
          transform={`rotate(${angle} 20 20)`}
        />
      ))}
      <circle cx="20" cy="20" r="3.4" fill="#ecd090" />
    </svg>
  );
}
