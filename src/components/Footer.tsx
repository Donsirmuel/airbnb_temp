import React, { useRef } from 'react';
import { ArrowUpRight, ArrowRight, ChatCircleDots } from '@phosphor-icons/react';
import { useBooking } from '../context/BookingContext';
import { Currency } from '../types';
import { BrandLogo } from './BrandLogo';
import { useScrollAnimation, gsap } from '../hooks/useScrollAnimation';

const FOOTER_CITIES = [
  'Lagos',
  'Abuja',
  'London',
  'New York',
  'Cape Town',
  'Dubai',
  'Kyoto',
  'Cairo',
  'Brisbane',
  'Highlands',
];

export const Footer: React.FC = () => {
  const {
    navigate,
    currentRoute,
    currency,
    setCurrency,
    currencyList,
    getWhatsAppConciergeUrl,
    setCatalogIntent,
    updateSearchParam,
  } = useBooking();

  const footerRef = useRef<HTMLElement>(null);

  useScrollAnimation(() => {
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !footerRef.current) return;

    const statement = footerRef.current.querySelector('.footer-statement');
    const contacts = footerRef.current.querySelector('.footer-contacts');
    const cities = footerRef.current.querySelectorAll('.footer-city-btn');
    const dirCols = footerRef.current.querySelectorAll('.footer-dir-col');
    const colophon = footerRef.current.querySelector('.footer-colophon');
    const wordmark = footerRef.current.querySelector('.footer-wordmark');

    const footerTl = gsap.timeline({
      scrollTrigger: {
        trigger: footerRef.current,
        start: 'top 86%',
        once: true,
      },
    });

    if (statement) {
      footerTl.fromTo(statement, { opacity: 0, x: -24 }, { opacity: 1, x: 0, duration: 0.65, ease: 'power3.out' });
    }
    if (contacts) {
      footerTl.fromTo(
        contacts,
        { opacity: 0, x: 24 },
        { opacity: 1, x: 0, duration: 0.65, ease: 'power3.out', clearProps: 'transform' },
        '<'
      );
    }
    if (cities.length > 0) {
      footerTl.fromTo(
        cities,
        { opacity: 0, y: 12 },
        { opacity: 1, y: 0, duration: 0.4, stagger: 0.03, ease: 'power2.out', clearProps: 'transform' },
        '-=0.3'
      );
    }
    if (dirCols.length > 0) {
      footerTl.fromTo(
        dirCols,
        { opacity: 0, y: 16 },
        { opacity: 1, y: 0, duration: 0.5, stagger: 0.08, ease: 'power2.out', clearProps: 'transform' },
        '-=0.35'
      );
    }
    if (colophon) {
      footerTl.fromTo(colophon, { opacity: 0 }, { opacity: 1, duration: 0.5 }, '-=0.25');
    }

    if (wordmark) {
      gsap.fromTo(
        wordmark,
        { y: 52, opacity: 0.02, letterSpacing: '-0.04em' },
        {
          y: 0,
          opacity: 0.07,
          letterSpacing: '-0.015em',
          ease: 'none',
          scrollTrigger: {
            trigger: footerRef.current,
            start: 'top 95%',
            end: 'bottom bottom',
            scrub: 0.8,
          },
        }
      );
    }
  }, [currentRoute]);

  const jumpToSection = (sectionId: string) => {
    if (currentRoute !== '/') {
      navigate('/');
      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 420);
    } else {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const openCity = (city: string) => {
    updateSearchParam('destination', city);
    setCatalogIntent('stays');
    navigate('/residences');
  };

  return (
    <footer
      ref={footerRef}
      className="w-full bg-[#F1EDE5] border-t border-[#DFD8CB] text-[#6B6259] mt-16 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-10 lg:px-20 pt-16 sm:pt-20 pb-10">
        {/* Band 1: Expressive Architectural Statement + Direct Contact */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 pb-14 border-b border-[#DFD8CB] items-end">
          <div className="footer-statement lg:col-span-7 space-y-6">
            <BrandLogo size="md" light={false} showSubtext={false} />
            <p
              className="font-serif text-[#1C1815] font-normal leading-[1.15] tracking-tight max-w-2xl"
              style={{ fontSize: 'clamp(1.75rem, 3.1vw, 2.75rem)', textWrap: 'balance' } as React.CSSProperties}
            >
              Quiet rooms, tested fiber, and straightforward leases across ten cities.
            </p>
          </div>

          <div className="footer-contacts lg:col-span-5 flex flex-col gap-3">
            <a
              href={getWhatsAppConciergeUrl('Hello Near Home team, I need assistance with a stay or rental viewing.')}
              target="_blank"
              rel="noreferrer"
              className="group flex items-center justify-between py-3.5 px-4 rounded-xl bg-white border border-[#E4DFD5] hover:border-[#1C1815] transition-colors"
            >
              <div className="flex items-center gap-3">
                <ChatCircleDots className="w-4 h-4 text-[#2D5A46]" />
                <div>
                  <span className="text-xs text-[#6B6259] block">WhatsApp desk</span>
                  <span className="text-sm font-medium text-[#1C1815] tabular-nums">+234 812 345 6789</span>
                </div>
              </div>
              <ArrowUpRight className="w-4 h-4 text-[#6B6259] group-hover:text-[#1C1815] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </a>

            <a
              href="mailto:hello@nearhome.com"
              className="group flex items-center justify-between py-3.5 px-4 rounded-xl bg-white border border-[#E4DFD5] hover:border-[#1C1815] transition-colors"
            >
              <div>
                <span className="text-xs text-[#6B6259] block">Email</span>
                <span className="text-sm font-medium text-[#1C1815]">hello@nearhome.com</span>
              </div>
              <ArrowUpRight className="w-4 h-4 text-[#6B6259] group-hover:text-[#1C1815] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </a>
          </div>
        </div>

        {/* Band 2: Interactive City Index + Refined Directory Links */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 py-12 border-b border-[#DFD8CB]">
          {/* Interactive City List */}
          <div className="lg:col-span-6">
            <span className="text-xs font-medium text-[#6B6259] block mb-4">Cities we operate in</span>
            <div className="flex flex-wrap gap-x-5 gap-y-2.5">
              {FOOTER_CITIES.map(city => (
                <button
                  key={city}
                  type="button"
                  onClick={() => openCity(city)}
                  className="footer-city-btn text-sm sm:text-base font-serif text-[#1C1815] hover:text-[#B56A45] transition-colors cursor-pointer"
                >
                  {city}
                </button>
              ))}
            </div>
          </div>

          {/* Clean Directory Columns */}
          <div className="lg:col-span-4 grid grid-cols-2 gap-8">
            <div className="footer-dir-col">
              <span className="text-xs font-medium text-[#6B6259] block mb-3">Homes</span>
              <ul className="space-y-2.5 text-sm text-[#1C1815]">
                <li>
                  <button
                    onClick={() => {
                      setCatalogIntent('stays');
                      updateSearchParam('destination', 'all');
                      navigate('/residences');
                    }}
                    className="hover:text-[#B56A45] transition-colors cursor-pointer inline-flex items-center gap-1 group"
                  >
                    <span>Short stays</span>
                    <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => {
                      setCatalogIntent('rent');
                      updateSearchParam('destination', 'all');
                      navigate('/residences');
                    }}
                    className="hover:text-[#B56A45] transition-colors cursor-pointer inline-flex items-center gap-1 group"
                  >
                    <span>Properties for rent</span>
                    <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => jumpToSection('standards')}
                    className="hover:text-[#B56A45] transition-colors cursor-pointer"
                  >
                    Our standards
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => jumpToSection('reviews')}
                    className="hover:text-[#B56A45] transition-colors cursor-pointer"
                  >
                    Guest notes
                  </button>
                </li>
              </ul>
            </div>

            <div className="footer-dir-col">
              <span className="text-xs font-medium text-[#6B6259] block mb-3">Support</span>
              <ul className="space-y-2.5 text-sm text-[#1C1815]">
                <li>
                  <button
                    onClick={() => navigate('/support')}
                    className="hover:text-[#B56A45] transition-colors cursor-pointer"
                  >
                    Help and FAQs
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => navigate('/support')}
                    className="hover:text-[#B56A45] transition-colors cursor-pointer"
                  >
                    Extended stays
                  </button>
                </li>
                <li>
                  <span className="text-[#6B6259] tabular-nums">+234 1 800 9900</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Currency Selector */}
          <div className="footer-dir-col lg:col-span-2 lg:text-right">
            <span className="text-xs font-medium text-[#6B6259] block mb-3">Currency</span>
            <div className="inline-flex flex-wrap lg:justify-end gap-1.5">
              {currencyList.map(c => (
                <button
                  key={c.code}
                  type="button"
                  onClick={() => setCurrency(c.code as Currency)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    currency === c.code
                      ? 'bg-[#1C1815] text-[#FAF8F5]'
                      : 'bg-white text-[#6B6259] hover:text-[#1C1815] border border-[#E4DFD5]'
                  }`}
                >
                  {c.code}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Band 3: Colophon & Subtle Oversized Wordmark */}
        <div className="footer-colophon pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#6B6259]">
          <p>© {new Date().getFullYear()} Near Home Residences Limited</p>
          <div className="flex items-center gap-6">
            <button onClick={() => jumpToSection('standards')} className="hover:text-[#1C1815] transition-colors cursor-pointer">
              Inspection checklist
            </button>
            <button onClick={() => navigate('/support')} className="hover:text-[#1C1815] transition-colors cursor-pointer">
              Privacy policy
            </button>
            <button onClick={() => navigate('/support')} className="hover:text-[#1C1815] transition-colors cursor-pointer">
              Booking and lease terms
            </button>
          </div>
        </div>
      </div>

      {/* Whisper-quiet bottom architectural baseline with scrubbed upward lift */}
      <div className="max-w-7xl mx-auto px-5 sm:px-10 lg:px-20 pb-2 select-none pointer-events-none" aria-hidden="true">
        <div
          className="footer-wordmark font-serif font-normal tracking-tight text-[#1C1815]/[0.06] leading-[0.82] text-center whitespace-nowrap overflow-hidden will-change-transform"
          style={{ fontSize: 'clamp(4rem, 15vw, 12.5rem)' }}
        >
          Near Home
        </div>
      </div>
    </footer>
  );
};
