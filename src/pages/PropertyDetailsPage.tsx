import React, { useState, useEffect } from 'react';
import {
  WifiHigh as Wifi,
  ShieldCheck,
  ArrowsOut as Maximize2,
  CalendarBlank as CalendarIcon,
  Users,
  Check,
  CaretRight as ChevronRight,
  Coffee,
  ForkKnife as Utensils,
  Wine,
  ChatCircleDots as MessageSquare,
} from '@phosphor-icons/react';
import { useBooking } from '../context/BookingContext';
import { PROPERTIES } from '../data/properties';
import { Property } from '../types';
import { PhotoLightbox } from '../components/PhotoLightbox';
import { DatePickerModal } from '../components/DatePickerModal';
import { CuratedImage } from '../components/CuratedImage';
import { useScrollAnimation, gsap } from '../hooks/useScrollAnimation';

interface PropertyDetailsPageProps {
  slug?: string;
}

export const PropertyDetailsPage: React.FC<PropertyDetailsPageProps> = ({ slug: propSlug }) => {
  const {
    currentRoute,
    navigate,
    searchParams,
    updateSearchParam,
    formatPrice,
    getPricingBreakdown,
    getWhatsAppConciergeUrl,
    showToast,
  } = useBooking();

  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [datePickerOpen, setDatePickerOpen] = useState(false);

  const activeSlug = propSlug || currentRoute.replace('/residences/', '').split('/')[0] || 'the-oakwood-loft-lagos';
  const property: Property = PROPERTIES.find(p => p.slug === activeSlug || p.id === activeSlug) || PROPERTIES[0];

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [activeSlug]);

  useScrollAnimation(() => {
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const titleLines = document.querySelectorAll('.hero-title-line');
    const galleryHero = document.querySelector('.detail-gallery-hero');
    const galleryFrames = document.querySelectorAll('.detail-gallery-frame');
    const specItems = document.querySelectorAll('.detail-spec-item');
    const detailBlocks = document.querySelectorAll('.detail-reveal-block');
    const bookingSidebar = document.querySelector('.detail-booking-sidebar');

    if (titleLines.length > 0) {
      gsap.fromTo(
        titleLines,
        { y: 28, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.7, stagger: 0.08, ease: 'power3.out' }
      );
    }

    if (galleryHero) {
      gsap.fromTo(
        galleryHero,
        { clipPath: 'inset(0 100% 0 0)', scale: 1.05 },
        { clipPath: 'inset(0 0% 0 0)', scale: 1, duration: 0.85, ease: 'power3.inOut', clearProps: 'clipPath,transform' }
      );
    }

    if (galleryFrames.length > 0) {
      gsap.fromTo(
        galleryFrames,
        { opacity: 0, scale: 0.94 },
        { opacity: 1, scale: 1, duration: 0.65, stagger: 0.07, delay: 0.12, ease: 'power2.out', clearProps: 'transform' }
      );
    }

    if (specItems.length > 0) {
      gsap.fromTo(
        specItems,
        { opacity: 0, y: 12 },
        {
          opacity: 1,
          y: 0,
          duration: 0.45,
          stagger: 0.06,
          delay: 0.2,
          ease: 'power2.out',
          clearProps: 'transform',
        }
      );
    }

    detailBlocks.forEach((block, index) => {
      gsap.fromTo(
        block,
        { opacity: 0, x: index % 2 === 0 ? -18 : 18 },
        {
          opacity: 1,
          x: 0,
          duration: 0.65,
          ease: 'power3.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: block,
            start: 'top 86%',
            once: true,
          },
        }
      );
    });

    if (bookingSidebar) {
      gsap.fromTo(
        bookingSidebar,
        { opacity: 0, x: 26 },
        {
          opacity: 1,
          x: 0,
          duration: 0.7,
          ease: 'power3.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: bookingSidebar,
            start: 'top 88%',
            once: true,
          },
        }
      );
    }
  }, [activeSlug]);

  const pricing = getPricingBreakdown(property);
  const gallery = property.galleryImages.length > 0 ? property.galleryImages : [property.heroImage];

  const handleOpenLightbox = (index: number = 0) => {
    setLightboxIndex(index);
    setLightboxOpen(true);
  };

  const handleProceedToCheckout = () => {
    showToast({
      title: 'Added to reservation',
      message: `${property.title} in ${property.city} selected for ${pricing.nights} nights.`,
      type: 'booking',
    });
    navigate(`/book/${property.slug}`);
  };

  const getPlaceIcon = (icon: string) => {
    if (icon === 'coffee') return <Coffee className="w-4 h-4 text-[#B56A45]" />;
    if (icon === 'utensils') return <Utensils className="w-4 h-4 text-[#B56A45]" />;
    return <Wine className="w-4 h-4 text-[#B56A45]" />;
  };

  return (
    <div className="w-full pt-12 sm:pt-16 pb-24 px-6 sm:px-12 lg:px-20 max-w-7xl mx-auto">
      <PhotoLightbox
        isOpen={lightboxOpen}
        images={gallery}
        initialIndex={lightboxIndex}
        title={property.title}
        onClose={() => setLightboxOpen(false)}
      />

      <DatePickerModal isOpen={datePickerOpen} onClose={() => setDatePickerOpen(false)} />

      {/* Breadcrumb Navigation */}
      <div className="flex items-center gap-2 text-xs text-[#6B6259] mb-6">
        <button onClick={() => navigate('/')} className="hover:text-[#1C1815] transition-colors cursor-pointer">
          Home
        </button>
        <ChevronRight className="w-3 h-3 text-[#6B6259]/60" />
        <button onClick={() => navigate('/residences')} className="hover:text-[#1C1815] transition-colors cursor-pointer">
          Short stays
        </button>
        <ChevronRight className="w-3 h-3 text-[#6B6259]/60" />
        <span className="text-[#1C1815] font-medium truncate">{property.title}</span>
      </div>

      {/* Header Info */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <div className="text-sm font-medium text-[#B56A45] mb-1.5">
            {property.neighborhoodArea}, {property.country}
          </div>
          <h1 className="font-serif text-3xl sm:text-5xl text-[#1C1815] font-normal tracking-tight">
            <span className="hero-title-line block">{property.title}</span>
          </h1>
        </div>

        <a
          href={getWhatsAppConciergeUrl(`Hello, I have a question about staying at ${property.title}.`)}
          target="_blank"
          rel="noreferrer"
          className="px-4 py-2.5 rounded-lg bg-white border border-[#E4DFD5] hover:border-[#1C1815] text-sm text-[#1C1815] inline-flex items-center gap-2 transition-colors self-start md:self-auto whitespace-nowrap"
        >
          <MessageSquare className="w-4 h-4 text-[#2D5A46]" />
          <span>Ask about this home</span>
        </a>
      </div>

      {/* Photo Gallery Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-3 rounded-xl overflow-hidden mb-10">
        <div
          onClick={() => handleOpenLightbox(0)}
          className="detail-gallery-hero lg:col-span-2 relative h-80 sm:h-96 lg:h-[460px] overflow-hidden group cursor-pointer bg-[#EAE5DC]"
        >
          <CuratedImage
            src={gallery[0]}
            alt={`${property.title} main living room`}
            className="group-hover:scale-105 transition-transform duration-700 ease-out"
            containerClassName="w-full h-full"
            priority={true}
          />
        </div>

        <div className="lg:col-span-2 grid grid-cols-2 gap-3 h-80 sm:h-96 lg:h-[460px]">
          {gallery.slice(1, 5).map((img, idx) => {
            const photoIdx = idx + 1;
            const isLast = idx === 3;
            return (
              <div
                key={idx}
                onClick={() => handleOpenLightbox(photoIdx)}
                className="detail-gallery-frame relative overflow-hidden group cursor-pointer bg-[#EAE5DC]"
              >
                <CuratedImage
                  src={img}
                  alt={`${property.title} view ${photoIdx}`}
                  className="group-hover:scale-105 transition-transform duration-700 ease-out"
                  containerClassName="w-full h-full"
                />

                {isLast && (
                  <div className="absolute inset-0 bg-[#1C1815]/55 backdrop-blur-[2px] flex flex-col items-center justify-center text-center p-4 pointer-events-none">
                    <Maximize2 className="w-5 h-5 text-white mb-1" />
                    <span className="text-sm font-medium text-white">All photos</span>
                    <span className="text-xs text-white/80 mt-0.5 tabular-nums">
                      {gallery.length} total
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Specifications Bar */}
      <div className="detail-spec-bar grid grid-cols-2 sm:grid-cols-5 gap-3 p-4 sm:p-5 rounded-xl bg-white border border-[#E4DFD5] mb-14 text-center tabular-nums">
        <div className="detail-spec-item p-2">
          <span className="text-xs text-[#6B6259] block mb-1">Floor area</span>
          <span className="text-sm font-semibold text-[#1C1815]">
            {property.scaleSqFt.toLocaleString()} sq ft
          </span>
        </div>

        <div className="detail-spec-item p-2 border-l border-[#E4DFD5]">
          <span className="text-xs text-[#6B6259] block mb-1">Windows and sound</span>
          <span className="text-sm font-semibold text-[#1C1815]">
            {property.acousticsRating}
          </span>
        </div>

        <div className="detail-spec-item p-2 sm:border-l border-[#E4DFD5]">
          <span className="text-xs text-[#6B6259] block mb-1">Tested fiber</span>
          <span className="text-sm font-semibold text-[#2D5A46] inline-flex items-center justify-center gap-1">
            <Wifi className="w-4 h-4" />
            <span>{property.fiberSpeedMbps} Mbps</span>
          </span>
        </div>

        <div className="detail-spec-item p-2 border-l border-[#E4DFD5]">
          <span className="text-xs text-[#6B6259] block mb-1">Check-in / out</span>
          <span className="text-sm font-semibold text-[#1C1815]">
            {property.checkInTime} / {property.checkOutTime}
          </span>
        </div>

        <div className="detail-spec-item col-span-2 sm:col-span-1 p-2 sm:border-l border-[#E4DFD5]">
          <span className="text-xs text-[#6B6259] block mb-1">Beds</span>
          <span className="text-sm font-semibold text-[#1C1815] truncate block">
            {property.bedConfig}
          </span>
        </div>
      </div>

      {/* Main Content + Sticky Reservation Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        <div className="lg:col-span-7 space-y-12">
          <div className="detail-reveal-block">
            <h2 className="font-serif text-2xl sm:text-3xl text-[#1C1815] font-normal mb-4">About this home</h2>
            <p className="text-sm sm:text-base text-[#1C1815] leading-relaxed mb-4">{property.desc}</p>
            <p className="text-sm text-[#6B6259] leading-relaxed">{property.architecturalStory}</p>
          </div>

          <div className="detail-reveal-block pt-8 border-t border-[#E4DFD5]">
            <h2 className="font-serif text-2xl sm:text-3xl text-[#1C1815] font-normal mb-6">What is included</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {property.amenityGroups.map(group => (
                <div key={group.category} className="p-5 rounded-xl bg-white border border-[#E4DFD5]">
                  <h3 className="text-sm font-semibold text-[#1C1815] pb-3 border-b border-[#E4DFD5] mb-3">
                    {group.category}
                  </h3>
                  <ul className="space-y-2">
                    {group.items.map(item => (
                      <li key={item} className="flex items-start gap-2.5 text-sm text-[#6B6259]">
                        <Check className="w-4 h-4 text-[#2D5A46] shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          <div className="detail-reveal-block pt-8 border-t border-[#E4DFD5]">
            <h2 className="font-serif text-2xl sm:text-3xl text-[#1C1815] font-normal mb-4">House rules</h2>
            <div className="p-6 rounded-xl bg-white border border-[#E4DFD5] space-y-2.5">
              {property.houseRules.map((rule, idx) => (
                <div key={idx} className="flex items-start gap-3 text-sm text-[#6B6259]">
                  <span className="text-[#B56A45] font-bold">·</span>
                  <p>{rule}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="detail-reveal-block pt-8 border-t border-[#E4DFD5]">
            <h2 className="font-serif text-2xl sm:text-3xl text-[#1C1815] font-normal mb-2">
              {property.neighborhood.area}
            </h2>
            <p className="text-sm text-[#6B6259] mb-6">{property.neighborhood.tagline}</p>

            <div className="space-y-3">
              {property.neighborhood.places.map((place, idx) => (
                <div
                  key={idx}
                  className="bg-white border border-[#E4DFD5] rounded-xl p-4 flex items-start justify-between gap-4"
                >
                  <div className="flex items-start gap-3.5">
                    <div className="w-9 h-9 rounded-lg bg-[#F1EDE5] border border-[#E4DFD5] flex items-center justify-center shrink-0">
                      {getPlaceIcon(place.icon)}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-semibold text-sm text-[#1C1815]">{place.name}</h4>
                        <span className="text-xs text-[#6B6259]">· {place.type}</span>
                      </div>
                      <p className="text-sm text-[#6B6259] mt-1 leading-relaxed">{place.note}</p>
                    </div>
                  </div>
                  <span className="text-xs font-medium text-[#2D5A46] whitespace-nowrap shrink-0">
                    {place.time}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sticky Reservation Sidebar */}
        <div className="detail-booking-sidebar lg:col-span-5 sticky top-24">
          <div className="bg-white border border-[#E4DFD5] rounded-xl p-6 sm:p-8 shadow-sm">
            <div className="flex items-baseline justify-between pb-5 border-b border-[#E4DFD5]">
              <div>
                <span className="text-xs font-medium text-[#6B6259] block">Nightly rate</span>
                <div className="flex items-baseline gap-1.5 mt-0.5 tabular-nums">
                  <span className="font-serif text-3xl text-[#1C1815] font-normal">
                    {formatPrice(property.pricePerNightUSD)}
                  </span>
                  <span className="text-sm text-[#6B6259]">/ night</span>
                </div>
              </div>
              <span className="text-xs font-medium text-[#2D5A46]">Direct booking</span>
            </div>

            <div className="my-5 space-y-3">
              <div
                onClick={() => setDatePickerOpen(true)}
                className="p-3.5 rounded-lg bg-[#FAF8F5] border border-[#E4DFD5] hover:border-[#1C1815] transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between text-xs font-medium text-[#6B6259]">
                  <span>Dates</span>
                  <span>{pricing.nights} nights</span>
                </div>
                <div className="flex items-center justify-between mt-1 text-sm text-[#1C1815] font-medium tabular-nums">
                  <span>{searchParams.checkIn} to {searchParams.checkOut}</span>
                  <CalendarIcon className="w-4 h-4 text-[#6B6259]" />
                </div>
              </div>

              <div className="p-3.5 rounded-lg bg-[#FAF8F5] border border-[#E4DFD5]">
                <div className="flex items-center justify-between text-xs font-medium text-[#6B6259] mb-1">
                  <span>Guests</span>
                  <span>Max {property.maxGuests}</span>
                </div>
                <div className="flex items-center justify-between">
                  <select
                    value={searchParams.guests}
                    onChange={e => updateSearchParam('guests', Number(e.target.value))}
                    className="w-full bg-transparent text-sm text-[#1C1815] font-medium focus:outline-none cursor-pointer"
                  >
                    {Array.from({ length: property.maxGuests }, (_, i) => i + 1).map(n => (
                      <option key={n} value={n}>
                        {n} {n === 1 ? 'guest' : 'guests'} (Entire home)
                      </option>
                    ))}
                  </select>
                  <Users className="w-4 h-4 text-[#6B6259] shrink-0 ml-2" />
                </div>
              </div>
            </div>

            <div className="space-y-2.5 py-5 border-y border-[#E4DFD5] text-sm tabular-nums">
              <div className="flex items-center justify-between text-[#6B6259]">
                <span>{formatPrice(property.pricePerNightUSD)} × {pricing.nights} nights</span>
                <span className="text-[#1C1815]">{formatPrice(pricing.baseTotal)}</span>
              </div>

              <div className="flex items-center justify-between text-[#6B6259]">
                <span>Cleaning fee</span>
                <span className="text-[#1C1815]">{formatPrice(pricing.cleaningFee)}</span>
              </div>

              <div className="flex items-center justify-between text-[#6B6259]">
                <span>Service fee (8%)</span>
                <span className="text-[#1C1815]">{formatPrice(pricing.serviceFee)}</span>
              </div>

              <div className="flex items-center justify-between text-[#6B6259]">
                <span>Taxes and local fees</span>
                <span className="text-[#1C1815]">{formatPrice(pricing.taxes)}</span>
              </div>

              <div className="pt-3 border-t border-[#E4DFD5] flex items-baseline justify-between">
                <span className="font-semibold text-[#1C1815]">Total</span>
                <span className="text-2xl text-[#1C1815] font-semibold">
                  {formatPrice(pricing.grandTotal)}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleProceedToCheckout}
              className="w-full mt-6 py-3.5 rounded-lg bg-[#1C1815] hover:bg-[#332C26] text-[#FAF8F5] text-sm font-medium transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Reserve this stay</span>
              <ChevronRight className="w-4 h-4" />
            </button>

            <p className="text-xs text-[#6B6259] text-center mt-3">
              Free cancellation up to 48 hours before check-in.
            </p>

            <div className="mt-5 pt-4 border-t border-[#E4DFD5] grid grid-cols-2 gap-2 text-xs text-[#6B6259]">
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#2D5A46]" />
                <span>Inspected in person</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Wifi className="w-4 h-4 text-[#2D5A46]" />
                <span>{property.fiberSpeedMbps} Mbps fiber</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
