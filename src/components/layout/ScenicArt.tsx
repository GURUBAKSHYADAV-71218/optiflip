/** Original decorative landscape (sun, hills, grass). Purely visual. */
export default function ScenicArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 240 150" preserveAspectRatio="xMidYMax slice" className={className} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#E5B943" stopOpacity="0.9" />
          <stop offset="0.55" stopColor="#E87952" stopOpacity="0.55" />
          <stop offset="1" stopColor="#244E3B" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width="240" height="150" fill="url(#sky)" />
      <circle cx="170" cy="52" r="22" fill="#F4E7D3" opacity="0.92" />
      <path d="M0 108c30-22 58-26 88-14s58 18 90 4 44-16 62-10v62H0z" fill="#1c4332" opacity="0.9" />
      <path d="M0 126c36-14 70-10 104 0s80 10 136-6v36H0z" fill="#173B30" />
      <g fill="#0f2c23" opacity="0.9">
        <path d="M38 126l8-30 8 30z" />
        <path d="M54 128l7-24 7 24z" />
        <path d="M188 124l9-34 9 34z" />
        <path d="M205 127l7-26 7 26z" />
      </g>
      <g stroke="#D5A65A" strokeWidth="1.4" strokeLinecap="round" opacity="0.8">
        <path d="M18 140v-8M24 142v-10M30 140v-7M120 142v-9M127 140v-7M214 142v-9M221 140v-7" />
      </g>
    </svg>
  );
}
