import { useState } from 'react';

interface ResilientImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackIcon?: string;
  fallbackLabel?: string;
  isLogo?: boolean;
}

export function ResilientImage({
  src,
  alt,
  className = '',
  fallbackIcon = 'checkroom',
  fallbackLabel,
  isLogo = false,
}: ResilientImageProps) {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    if (isLogo) {
      return (
        <div
          className={`flex items-center justify-center rounded-lg bg-primary text-on-primary shrink-0 ${className}`}
          aria-label={alt}
        >
          <span className="material-symbols-outlined text-[20px]">inventory_2</span>
        </div>
      );
    }

    return (
      <div
        className={`flex flex-col items-center justify-center bg-surface-container-high text-on-surface-variant select-none ${className}`}
        role="img"
        aria-label={alt}
      >
        <span className="material-symbols-outlined text-[26px] text-primary">
          {fallbackIcon}
        </span>
        {fallbackLabel && (
          <span className="text-[10px] font-semibold mt-0.5 truncate max-w-full px-1">
            {fallbackLabel}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
