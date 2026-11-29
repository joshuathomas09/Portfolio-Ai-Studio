import { useState } from 'react';
import { BarChart3 } from 'lucide-react';

interface ResilientImageProps {
  src: string;
  alt: string;
  fallbackTitle: string;
  className?: string;
  width?: number;
  height?: number;
}

export function ResilientImage({
  src,
  alt,
  fallbackTitle,
  className = '',
  width,
  height,
}: ResilientImageProps) {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center gap-3 bg-gradient-to-br from-[#1C1632] via-[#140F24] to-[#0B0814] p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#2B224A] bg-[#140F24] text-[#A799F5]">
          <BarChart3 className="h-5 w-5" />
        </div>
        <span className="max-w-[22ch] text-xs font-medium text-[#B9B0D0]">
          {fallbackTitle}
        </span>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#140F24] ${className}`}>
      {!loaded && (
        <div className="absolute inset-0 bg-[#140F24]" aria-hidden="true" />
      )}
      <img
        src={src}
        alt={alt}
        width={width}
        height={height}
        referrerPolicy="no-referrer"
        onLoad={() => setLoaded(true)}
        onError={() => setFailed(true)}
        className={`h-full w-full object-cover transition-opacity duration-300 ${
          loaded ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
}
