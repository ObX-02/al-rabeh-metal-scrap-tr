import { useEffect, useState } from 'react';
import { Factory } from 'lucide-react';

interface SafeImageProps {
  src: string;
  alt: string;
  fallbackSrc?: string;
  className?: string;
}

export function SafeImage({ src, alt, fallbackSrc, className = '' }: SafeImageProps) {
  const [currentSrc, setCurrentSrc] = useState(src || fallbackSrc || '');
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setCurrentSrc(src || fallbackSrc || '');
    setFailed(false);
  }, [src, fallbackSrc]);

  if (!currentSrc || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#3a3636] via-[#2c2929] to-[#201e1e] text-white/40 ${className}`}
        role="img"
        aria-label={alt}
      >
        <Factory className="w-8 h-8 mb-2 opacity-60" strokeWidth={1.25} />
        <span className="text-xs tracking-wide px-4 text-center line-clamp-1">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={currentSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      className={className}
      onError={() => {
        if (fallbackSrc && currentSrc !== fallbackSrc) {
          setCurrentSrc(fallbackSrc);
        } else {
          setFailed(true);
        }
      }}
    />
  );
}
