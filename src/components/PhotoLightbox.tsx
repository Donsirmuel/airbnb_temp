import React, { useState, useEffect, useRef } from 'react';
import { X, CaretLeft, CaretRight } from '@phosphor-icons/react';
import gsap from 'gsap';

interface PhotoLightboxProps {
  isOpen: boolean;
  images: string[];
  initialIndex?: number;
  title: string;
  onClose: () => void;
}

export const PhotoLightbox: React.FC<PhotoLightboxProps> = ({
  isOpen,
  images,
  initialIndex = 0,
  title,
  onClose,
}) => {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const modalRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    setCurrentIndex(initialIndex);
  }, [initialIndex]);

  useEffect(() => {
    if (isOpen && modalRef.current) {
      const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      if (!prefersReduced) {
        gsap.fromTo(
          modalRef.current,
          { opacity: 0, scale: 0.96 },
          { opacity: 1, scale: 1, duration: 0.35, ease: 'power2.out', clearProps: 'transform' }
        );
      }
    }
  }, [isOpen]);

  useEffect(() => {
    if (isOpen && imgRef.current) {
      const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      if (!prefersReduced) {
        gsap.fromTo(
          imgRef.current,
          { opacity: 0.35, scale: 0.99 },
          { opacity: 1, scale: 1, duration: 0.28, ease: 'power2.out', clearProps: 'transform' }
        );
      }
    }
  }, [currentIndex, isOpen]);

  if (!isOpen || images.length === 0) return null;

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentIndex(prev => (prev === 0 ? images.length - 1 : prev - 1));
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentIndex(prev => (prev === images.length - 1 ? 0 : prev + 1));
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8 bg-[#FAF8F5]/95 backdrop-blur-xl text-[#1C1815] select-none"
      onClick={onClose}
    >
      <div
        ref={modalRef}
        className="gallery-modal w-full max-w-6xl h-full flex flex-col justify-between"
        onClick={e => e.stopPropagation()}
      >
        <div className="w-full flex items-center justify-between z-10 pb-4 border-b border-[#E4DFD5]">
          <div>
            <span className="text-xs font-medium text-[#6B6259] block">Gallery</span>
            <h4 className="font-serif text-lg sm:text-xl text-[#1C1815]">{title}</h4>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-xs font-medium text-[#6B6259] tabular-nums">
              {currentIndex + 1} / {images.length}
            </span>
            <button
              onClick={onClose}
              aria-label="Close photos"
              className="w-10 h-10 rounded-lg bg-white border border-[#E4DFD5] flex items-center justify-center text-[#1C1815] hover:bg-[#1C1815] hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="relative w-full flex-1 flex items-center justify-center my-4 overflow-hidden">
          <img
            ref={imgRef}
            key={currentIndex}
            src={images[currentIndex]}
            alt={`${title} - Photo ${currentIndex + 1}`}
            referrerPolicy="no-referrer"
            className="max-h-full max-w-full object-contain rounded-xl shadow-xl border border-[#E4DFD5]"
          />

          {images.length > 1 && (
            <>
              <button
                onClick={handlePrev}
                className="absolute left-2 sm:left-4 w-11 h-11 rounded-lg bg-white/95 border border-[#E4DFD5] flex items-center justify-center text-[#1C1815] hover:bg-[#1C1815] hover:text-white transition-all cursor-pointer shadow-md"
                aria-label="Previous photo"
              >
                <CaretLeft className="w-5 h-5" />
              </button>
              <button
                onClick={handleNext}
                className="absolute right-2 sm:right-4 w-11 h-11 rounded-lg bg-white/95 border border-[#E4DFD5] flex items-center justify-center text-[#1C1815] hover:bg-[#1C1815] hover:text-white transition-all cursor-pointer shadow-md"
                aria-label="Next photo"
              >
                <CaretRight className="w-5 h-5" />
              </button>
            </>
          )}
        </div>

        {images.length > 1 && (
          <div className="w-full flex items-center justify-center gap-2 overflow-x-auto py-2 no-scrollbar">
            {images.map((img, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentIndex(idx)}
                className={`relative w-16 h-12 rounded-lg overflow-hidden shrink-0 border transition-all cursor-pointer ${
                  currentIndex === idx
                    ? 'border-[#B56A45] scale-105 opacity-100 ring-1 ring-[#B56A45]'
                    : 'border-[#E4DFD5] opacity-50 hover:opacity-90'
                }`}
              >
                <img src={img} alt={`Thumbnail ${idx + 1}`} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
