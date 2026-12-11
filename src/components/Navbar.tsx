import React, { useState, useEffect, useRef } from 'react';
import { List, X, CaretDown, Globe, ArrowRight, ChatCircleDots } from '@phosphor-icons/react';
import { useBooking } from '../context/BookingContext';
import { Currency } from '../types';
import { BrandLogo } from './BrandLogo';
import gsap from 'gsap';

export const Navbar: React.FC = () => {
  const {
    currentRoute,
    navigate,
    currency,
    setCurrency,
    currencyList,
    catalogIntent,
    setCatalogIntent,
    getWhatsAppConciergeUrl,
  } = useBooking();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [currencyDropdownOpen, setCurrencyDropdownOpen] = useState(false);
  const currencyRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const mobileDrawerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (!prefersReduced && headerRef.current) {
      gsap.fromTo(
        headerRef.current,
        { y: -12, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.55, ease: 'power3.out', clearProps: 'transform' }
      );
    }
  }, []);

  useEffect(() => {
    if (mobileMenuOpen && mobileDrawerRef.current) {
      const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      if (!prefersReduced) {
        gsap.fromTo(
          mobileDrawerRef.current,
          { opacity: 0, y: -8 },
          { opacity: 1, y: 0, duration: 0.28, ease: 'power2.out', clearProps: 'transform' }
        );
      }
    }
  }, [mobileMenuOpen]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (currencyRef.current && !currencyRef.current.contains(e.target as Node)) {
        setCurrencyDropdownOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setCurrencyDropdownOpen(false);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const handleNavClick = (path: string, intent?: 'stays' | 'rent') => {
    setMobileMenuOpen(false);
    setCurrencyDropdownOpen(false);
    if (intent) {
      setCatalogIntent(intent);
    }

    if (path.startsWith('/#')) {
      const targetId = path.replace('/#', '');
      if (currentRoute !== '/') {
        navigate('/');
        setTimeout(() => {
          document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth' });
        }, 420);
      } else {
        document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth' });
      }
      return;
    }

    navigate(path);
  };

  const navLinks = [
    {
      id: 'stays',
      label: 'Short stays',
      path: '/residences',
      intent: 'stays' as const,
      active: currentRoute.startsWith('/residences') && catalogIntent === 'stays',
    },
    {
      id: 'rent',
      label: 'Properties for rent',
      path: '/residences',
      intent: 'rent' as const,
      active: currentRoute.startsWith('/residences') && catalogIntent === 'rent',
    },
    {
      id: 'standards',
      label: 'Our standards',
      path: '/#standards',
      active: false,
    },
    {
      id: 'support',
      label: 'Help',
      path: '/support',
      active: currentRoute === '/support',
    },
  ];

  return (
    <header
      ref={headerRef}
      className="sticky top-0 w-full z-40 border-b border-[#E4DFD5] bg-[#FAF8F5]/92 backdrop-blur-md"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-10 lg:px-20 h-16 sm:h-[72px] flex items-center justify-between gap-6">
        <button
          onClick={() => handleNavClick('/')}
          className="flex items-center text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B56A45] rounded-lg cursor-pointer group shrink-0"
          aria-label="Near Home"
        >
          <BrandLogo size="md" light={false} showSubtext={false} />
        </button>

        <nav className="hidden lg:flex items-center gap-1 bg-[#F1EDE5]/70 p-1 rounded-xl border border-[#E4DFD5]/80">
          {navLinks.map(link => (
            <button
              key={link.id}
              onClick={() => handleNavClick(link.path, link.intent)}
              className={`px-4 py-1.5 rounded-lg text-sm transition-all duration-200 cursor-pointer whitespace-nowrap shrink-0 ${
                link.active
                  ? 'bg-white text-[#1C1815] font-medium shadow-xs'
                  : 'text-[#6B6259] hover:text-[#1C1815]'
              }`}
            >
              {link.label}
            </button>
          ))}
        </nav>

        <nav className="hidden md:flex lg:hidden items-center gap-5 text-sm text-[#6B6259]">
          {navLinks.map(link => (
            <button
              key={link.id}
              onClick={() => handleNavClick(link.path, link.intent)}
              className={`whitespace-nowrap shrink-0 py-1.5 transition-colors cursor-pointer relative ${
                link.active ? 'text-[#1C1815] font-medium' : 'hover:text-[#1C1815]'
              }`}
            >
              {link.label}
              {link.active && <span className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-[#B56A45]" />}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
          <div className="relative hidden sm:block" ref={currencyRef}>
            <button
              type="button"
              onClick={() => setCurrencyDropdownOpen(prev => !prev)}
              aria-expanded={currencyDropdownOpen}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#E4DFD5] bg-white hover:border-[#C5BDB0] text-xs font-medium text-[#1C1815] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Globe className="w-3.5 h-3.5 text-[#6B6259]" />
              <span>{currency}</span>
              <CaretDown
                className={`w-3 h-3 text-[#6B6259] transition-transform duration-200 ${
                  currencyDropdownOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {currencyDropdownOpen && (
              <div className="absolute right-0 top-full mt-2 w-40 bg-white border border-[#E4DFD5] rounded-xl p-1.5 shadow-lg z-50 animate-fadeIn">
                {currencyList.map(c => (
                  <button
                    key={c.code}
                    onClick={() => {
                      setCurrency(c.code as Currency);
                      setCurrencyDropdownOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-lg text-xs flex items-center justify-between transition-colors cursor-pointer ${
                      currency === c.code
                        ? 'bg-[#1C1815] text-[#FAF8F5] font-medium'
                        : 'text-[#6B6259] hover:bg-[#F1EDE5] hover:text-[#1C1815]'
                    }`}
                  >
                    <span>{c.code}</span>
                    <span className="opacity-80">{c.symbol}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            onClick={() => handleNavClick('/residences', 'stays')}
            className="hidden sm:inline-flex items-center gap-1.5 bg-[#1C1815] text-[#FAF8F5] px-4 py-2 rounded-lg font-medium text-xs hover:bg-[#332C26] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Browse homes</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(prev => !prev)}
            aria-label="Toggle Navigation"
            aria-expanded={mobileMenuOpen}
            className="md:hidden w-10 h-10 rounded-lg border border-[#E4DFD5] bg-white flex items-center justify-center text-[#1C1815] hover:border-[#1C1815] transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <List className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div
          ref={mobileDrawerRef}
          className="md:hidden border-t border-[#E4DFD5] bg-[#FAF8F5] px-5 py-6 space-y-6 shadow-lg"
        >
          <div className="flex flex-col divide-y divide-[#E4DFD5]">
            {navLinks.map(link => (
              <button
                key={link.id}
                onClick={() => handleNavClick(link.path, link.intent)}
                className={`text-left py-3.5 flex items-center justify-between text-base transition-colors cursor-pointer ${
                  link.active ? 'text-[#B56A45] font-medium' : 'text-[#1C1815]'
                }`}
              >
                <span>{link.label}</span>
                <ArrowRight className="w-4 h-4 text-[#6B6259]" />
              </button>
            ))}
          </div>

          <div className="pt-2">
            <span className="text-xs font-medium text-[#6B6259] block mb-2">Currency</span>
            <div className="grid grid-cols-4 gap-2">
              {currencyList.map(c => (
                <button
                  key={c.code}
                  type="button"
                  onClick={() => setCurrency(c.code as Currency)}
                  className={`py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                    currency === c.code
                      ? 'bg-[#1C1815] text-[#FAF8F5] border-[#1C1815]'
                      : 'bg-white text-[#6B6259] border-[#E4DFD5]'
                  }`}
                >
                  {c.code}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2">
            <button
              onClick={() => handleNavClick('/residences', 'stays')}
              className="bg-[#1C1815] text-[#FAF8F5] py-3 rounded-lg font-medium text-sm text-center cursor-pointer"
            >
              Browse homes
            </button>
            <a
              href={getWhatsAppConciergeUrl('Hello Near Home team, I need help finding a home.')}
              target="_blank"
              rel="noreferrer"
              className="bg-white border border-[#E4DFD5] text-[#1C1815] py-3 rounded-lg font-medium text-sm flex items-center justify-center gap-1.5"
            >
              <ChatCircleDots className="w-4 h-4 text-[#2D5A46]" />
              <span>WhatsApp</span>
            </a>
          </div>
        </div>
      )}
    </header>
  );
};
