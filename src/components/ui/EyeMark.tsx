interface Props {
  size?: number;
  /** "light" for use on the forest sidebar, "dark" on parchment. */
  tone?: 'light' | 'dark';
  className?: string;
}

/** The OptiFlip eye: an almond outline, a marigold iris and a pupil. Original artwork. */
export default function EyeMark({ size = 36, tone = 'light', className }: Props) {
  const outline = tone === 'light' ? '#F4E7D3' : '#244E3B';
  const pupil = tone === 'light' ? '#173B30' : '#173B30';
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={className} aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="eye-iris" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0.45" stopColor="#2F9E8F" />
          <stop offset="0.8" stopColor="#D5A65A" />
          <stop offset="1" stopColor="#B9722F" />
        </radialGradient>
        <linearGradient id="eye-leaf" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#244E3B" />
          <stop offset="1" stopColor="#5BA06F" />
        </linearGradient>
      </defs>
      <path d="M14 22C12 10 24 4 36 6c-3 8-9 13-22 16z" fill="url(#eye-leaf)" />
      <path d="M4 34c6.5-12 16-17.5 28-17.5S53.5 22 60 34c-6.5 12-16 17.5-28 17.5S10.5 46 4 34z" fill={tone === 'light' ? outline : '#FFFBF2'} stroke="#244E3B" strokeWidth="3" />
      <circle cx="32" cy="34" r="13" fill="url(#eye-iris)" />
      <circle cx="32" cy="34" r="6.2" fill={pupil} />
      <circle cx="36" cy="30" r="2.4" fill="#F7F0DF" />
    </svg>
  );
}
