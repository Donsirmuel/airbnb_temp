import React, { useState } from 'react';

interface CuratedImageProps {
  src: string;
  alt: string;
  className?: string;
  containerClassName?: string;
  aspectRatio?: 'video' | 'square' | 'portrait' | 'tall' | 'wide' | 'auto';
  priority?: boolean;
  instant?: boolean;
  onLoad?: () => void;
}

const FALLBACK_IMAGE = '/brisbane/brisbane1.jfif';

export const CuratedImage: React.FC<CuratedImageProps> = ({
  src,
  alt,
  className = '',
  containerClassName = '',
  aspectRatio = 'auto',
  priority = false,
  instant = false,
  onLoad,
}) => {
  const [isLoaded, setIsLoaded] = useState(instant);
  const [hasError, setHasError] = useState(false);

  const aspectClass = {
    video: 'aspect-[16/10]',
    square: 'aspect-square',
    portrait: 'aspect-[4/5]',
    tall: 'aspect-[3/4]',
    wide: 'aspect-[21/9]',
    auto: '',
  }[aspectRatio];

  const handleImageLoad = () => {
    setIsLoaded(true);
    if (onLoad) onLoad();
  };

  const handleImageError = () => {
    setHasError(true);
    setIsLoaded(true);
  };

  const activeSrc = hasError ? FALLBACK_IMAGE : src;

  const isPositioned = containerClassName.includes('absolute') || containerClassName.includes('fixed');
  const positionClass = isPositioned ? '' : 'relative';
  const fillContainer =
    aspectRatio !== 'auto' ||
    containerClassName.includes('h-full') ||
    containerClassName.includes('inset-0');

  return (
    <div
      className={`${positionClass} overflow-hidden bg-[#EAE5DC] ${aspectClass} ${containerClassName}`.trim()}
    >
      {/* Subtle warm stone shimmer skeleton while loading */}
      {!instant && (
        <div
          className={`absolute inset-0 z-0 bg-gradient-to-tr from-[#E6E0D5] via-[#EFEBE3] to-[#E2DBD0] transition-opacity duration-700 ease-out ${
            isLoaded ? 'opacity-0 pointer-events-none' : 'opacity-100'
          }`}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/35 to-transparent animate-pulse" />
        </div>
      )}

      {/* Target Image */}
      <img
        src={activeSrc}
        alt={alt}
        loading={priority ? 'eager' : 'lazy'}
        decoding={instant ? 'sync' : 'async'}
        referrerPolicy="no-referrer"
        onLoad={handleImageLoad}
        onError={handleImageError}
        className={`${fillContainer ? 'absolute inset-0 ' : ''}w-full h-full object-cover ${
          instant
            ? 'opacity-100 scale-100 filter-none'
            : `transition-all duration-700 ease-out ${
                isLoaded ? 'opacity-100 scale-100 filter-none' : 'opacity-0 scale-105 filter blur-xs'
              }`
        } ${className}`}
      />
    </div>
  );
};
