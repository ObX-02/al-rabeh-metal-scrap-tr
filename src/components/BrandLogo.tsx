interface BrandLogoProps {
  compact?: boolean;
  darkBg?: boolean;
  onClick?: () => void;
}

export function BrandLogo({ compact = false, darkBg = false, onClick }: BrandLogoProps) {
  const inner = (
    <span className="inline-flex items-center gap-2.5 shrink-0" dir="ltr">
      {/* Faithful AR gold interlocking monogram matching the official AL RABEH visiting card */}
      <svg
        width={compact ? 36 : 42}
        height={compact ? 36 : 42}
        viewBox="0 0 80 80"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0 rounded-xl shadow-sm"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="arNavyBg" x1="0" y1="0" x2="80" y2="80" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0C1C2E" />
            <stop offset="100%" stopColor="#07121F" />
          </linearGradient>
          <linearGradient id="arGoldMain" x1="12" y1="16" x2="68" y2="66" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F5DE8C" />
            <stop offset="38%" stopColor="#DFAD47" />
            <stop offset="72%" stopColor="#C8872C" />
            <stop offset="100%" stopColor="#E9BE5E" />
          </linearGradient>
          <linearGradient id="arGoldAccent" x1="40" y1="18" x2="66" y2="60" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#E6B954" />
            <stop offset="55%" stopColor="#D6872E" />
            <stop offset="100%" stopColor="#B86B1E" />
          </linearGradient>
        </defs>
        <rect width="80" height="80" rx="16" fill="url(#arNavyBg)" />
        {/* Diagonal golden card accent lines */}
        <path d="M58 0L72 24L52 80" stroke="#D9A84E" strokeWidth="1.2" strokeOpacity="0.28" />
        <path d="M0 64L18 80" stroke="#D9A84E" strokeWidth="1.2" strokeOpacity="0.22" />
        {/* Outer gold trim border */}
        <rect x="2" y="2" width="76" height="76" rx="14" stroke="#D9A84E" strokeWidth="1.4" strokeOpacity="0.45" />
        {/* Bold geometric 'A' letter */}
        <path
          d="M11 60L27.5 18H36.5L51.5 55.5C47.5 50.2 42 46 37 45.2L32 29.5L21 60H11Z"
          fill="url(#arGoldMain)"
        />
        {/* Crossbar of A */}
        <path
          d="M23.5 43.5H39.5L37.5 50H21.2L23.5 43.5Z"
          fill="url(#arGoldMain)"
        />
        {/* Interlocking stylized 'R' top bowl and sweeping leg */}
        <path
          d="M36 18H55.5C63.8 18 69.2 22.8 69.2 30.2C69.2 36.2 65.4 40.4 59.5 42.1L69.5 60H58.5L49.5 43.2H42.2L40.5 36.8H54.2C57.6 36.8 59.8 34.4 59.8 30.6C59.8 26.8 57.6 24.5 54 24.5H38.5L36 18Z"
          fill="url(#arGoldAccent)"
        />
      </svg>
      <span className="flex flex-col leading-none text-left">
        <span
          className={`font-display font-extrabold text-[15px] md:text-[16px] tracking-[0.04em] whitespace-nowrap ${
            darkBg ? 'text-[#F1D27B]' : 'text-[#0E1E30]'
          }`}
        >
          AL RABEH
        </span>
        {!compact && (
          <span
            className={`font-sans text-[9.5px] font-bold tracking-[0.13em] mt-0.5 whitespace-nowrap ${
              darkBg ? 'text-[#DFB45A]' : 'text-[#9A6826]'
            }`}
          >
            METAL SCRAP TR
          </span>
        )}
      </span>
    </span>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className="cursor-pointer hover:opacity-85 transition-opacity shrink-0"
        aria-label="AL RABEH METAL SCRAP TR home"
      >
        {inner}
      </button>
    );
  }

  return inner;
}
