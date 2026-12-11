import React from 'react';

interface BrandLogoProps {
  className?: string;
  variant?: 'full' | 'mark-only' | 'stacked';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  light?: boolean;
  showSubtext?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  className = '',
  variant = 'full',
  size = 'md',
  light = false,
  showSubtext = false,
}) => {
  const iconDimensions = {
    sm: { w: 24, h: 24 },
    md: { w: 28, h: 28 },
    lg: { w: 34, h: 34 },
    xl: { w: 44, h: 44 },
  }[size];

  const textColor = light ? 'text-[#FAF8F5]' : 'text-[#1C1815]';
  const subtextColor = light ? 'text-[#A89E94]' : 'text-[#6B6259]';
  const primaryStroke = light ? '#FAF8F5' : '#1C1815';
  const accentStroke = '#B56A45';
  const waveStroke = light ? 'rgba(250, 248, 245, 0.45)' : 'rgba(28, 24, 21, 0.28)';

  const LogoMark = (
    <svg
      width={iconDimensions.w}
      height={iconDimensions.h}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="shrink-0 transition-transform duration-300 group-hover:scale-105"
      aria-label="Near Home Emblem"
    >
      <path
        d="M10 42V22C10 14.268 16.268 8 24 8C31.732 8 38 14.268 38 22V42"
        stroke={primaryStroke}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M6 42H42"
        stroke={primaryStroke}
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M15 22C15 17.0294 19.0294 13 24 13C28.9706 13 33 17.0294 33 22"
        stroke={waveStroke}
        strokeWidth="1.25"
        strokeDasharray="2.5 2.5"
        strokeLinecap="round"
      />
      <path
        d="M18 42V25C18 21.6863 20.6863 19 24 19C27.3137 19 30 21.6863 30 25V42"
        stroke={accentStroke}
        strokeWidth="1.85"
        strokeLinecap="round"
      />
      <circle cx="24" cy="28" r="2" fill={accentStroke} />
    </svg>
  );

  if (variant === 'mark-only') {
    return <div className={`inline-flex items-center justify-center ${className}`}>{LogoMark}</div>;
  }

  if (variant === 'stacked') {
    return (
      <div className={`flex flex-col items-center text-center gap-2 group ${className}`}>
        {LogoMark}
        <div className="flex flex-col items-center">
          <span className={`font-serif text-xl tracking-tight font-medium leading-none whitespace-nowrap ${textColor}`}>
            Near Home
          </span>
          {showSubtext && (
            <span className={`text-xs mt-1 whitespace-nowrap ${subtextColor}`}>
              Short stays and rentals
            </span>
          )}
        </div>
      </div>
    );
  }

  const textSizes = {
    sm: { title: 'text-base tracking-tight', desc: 'text-xs' },
    md: { title: 'text-xl tracking-tight', desc: 'text-xs' },
    lg: { title: 'text-2xl tracking-tight', desc: 'text-xs' },
    xl: { title: 'text-3xl tracking-tight', desc: 'text-sm' },
  }[size];

  return (
    <div className={`flex items-center gap-2.5 group shrink-0 ${className}`}>
      {LogoMark}
      <div className="flex flex-col justify-center">
        <span className={`font-serif font-medium leading-none whitespace-nowrap ${textSizes.title} ${textColor}`}>
          Near Home
        </span>
        {showSubtext && (
          <span className={`mt-1 leading-none whitespace-nowrap ${textSizes.desc} ${subtextColor}`}>
            Short stays and rentals
          </span>
        )}
      </div>
    </div>
  );
};
