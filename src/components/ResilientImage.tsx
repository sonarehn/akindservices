import { useState } from 'react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  fallbackIcon?: string;
}

export function ResilientImage({
  src,
  alt,
  className = '',
  fallbackTitle = 'Industrial Visual',
  fallbackIcon = 'precision_manufacturing',
}: ResilientImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-surface-container-low to-surface-container text-on-surface-variant p-6 text-center ${className}`}
      >
        <span className="material-symbols-outlined text-4xl text-primary" aria-hidden="true">
          {fallbackIcon}
        </span>
        <span className="font-title text-title-md text-on-surface">{fallbackTitle}</span>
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
