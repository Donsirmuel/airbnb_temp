import React, { useState, useRef, useMemo, useEffect } from 'react';
import {
  MagnifyingGlass as Search,
  CalendarBlank as CalendarIcon,
  Users,
  ArrowRight,
  CaretRight as ChevronRight,
  CaretLeft as ChevronLeft,
  CaretDown as ChevronDown,
  Buildings,
  CheckCircle,
} from '@phosphor-icons/react';
import { useBooking } from '../context/BookingContext';
import { PROPERTIES } from '../data/properties';
import { RENTALS } from '../data/rentals';
import { DatePickerModal } from '../components/DatePickerModal';
import { RentalInquiryModal } from '../components/RentalInquiryModal';
import { CuratedImage } from '../components/CuratedImage';
import { ListingIntent, Property, RentalProperty } from '../types';
import { useScrollAnimation, gsap } from '../hooks/useScrollAnimation';
import { CustomEase } from 'gsap/CustomEase';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(CustomEase);
  CustomEase.create('motionWhip', 'M0,0 C0.12,0.92 0.24,1 1,1');
  CustomEase.create(
    'motionBob',
    'M0,0 C0.14,0.96 0.25,1.12 0.45,1.035 0.64,0.96 0.78,1.016 0.9,1 0.96,0.996 1,1 1,1'
  );
}

type StandardTab = 'acoustics' | 'connectivity' | 'sleep' | 'climate' | 'culinary';

const INSPECTION_AUDITS: Record<
  StandardTab,
  { label: string; title: string; desc: string; checks: string[] }
> = {
  acoustics: {
    label: 'Sound & quiet',
    title: 'Sound and quietness',
    desc: "We check every room with the windows open and shut so you aren't kept awake at night or interrupted during calls.",
    checks: [
      'Double-glazed windows that latch firmly to block street traffic',
      'Solid wood bedroom doors with bottom seals',
      'Quiet air conditioners that do not rattle or hum loudly',
      'Bedrooms positioned away from lift shafts and shared stairwells',
    ],
  },
  connectivity: {
    label: 'Fiber & Wi-Fi',
    title: 'Fiber internet and Wi-Fi',
    desc: 'Each home has its own dedicated fiber line. We test upload and download speeds and verify Wi-Fi coverage in every room.',
    checks: [
      'Tested internet speed that handles multiple simultaneous video calls',
      'Fast upload speeds for screen sharing and transferring large files',
      'Wi-Fi routers placed to avoid dead spots in the bedroom and desk area',
      'Router connected to battery backup in cities with power cuts',
    ],
  },
  sleep: {
    label: 'Beds & curtains',
    title: 'Beds and blackout curtains',
    desc: 'We check mattress support, pillows, and whether curtains actually block morning sunlight.',
    checks: [
      'Supportive hybrid or pocket-coil mattresses in every bedroom',
      'Washed cotton sheets and fresh duvet covers',
      'Both firm and soft pillows in every bedroom',
      'Blackout curtains or fitted blinds on bedroom windows',
    ],
  },
  climate: {
    label: 'Showers & cooling',
    title: 'Water pressure and air conditioning',
    desc: 'We run every shower, check hot water recovery, and service air conditioning units before listing.',
    checks: [
      'Steady water pressure with reliable hot water',
      'Separate air conditioning units in each bedroom and living area',
      'Clean air filters checked before every stay',
      'Backup water tanks where municipal supply fluctuates',
    ],
  },
  culinary: {
    label: 'Kitchen & cooking',
    title: 'Kitchen equipment and coffee',
    desc: 'Practical cooking tools so you can cook proper meals when staying for days or months.',
    checks: [
      'Sharp kitchen knives, cutting boards, and steel or cast-iron pans',
      'Coffee maker, electric kettle, and mugs',
      'Full-size refrigerator and freezer',
      'Dishwasher or drying rack with dish soap and fresh sponges',
    ],
  },
};

export const HomePage: React.FC = () => {
  const { navigate, searchParams, updateSearchParam, formatPrice, showToast, setCatalogIntent, currentRoute } =
    useBooking();
  const [datePickerOpen, setDatePickerOpen] = useState(false);
  const [heroIntent, setHeroIntent] = useState<ListingIntent>('stays');
  const [rentalLeaseLength, setRentalLeaseLength] = useState<string>('12 months');
  const [rentalBedroomsFilter, setRentalBedroomsFilter] = useState<string>('all');
  const [selectedRentalCity, setSelectedRentalCity] = useState<string>('all');
  const [activeRentalDrawer, setActiveRentalDrawer] = useState<RentalProperty | null>(null);
  const [rentalPhotoIdx, setRentalPhotoIdx] = useState<Record<string, number>>({});
  const [rentalPage, setRentalPage] = useState<number>(0);
  const [showAllRentals, setShowAllRentals] = useState<boolean>(false);

  // Featured Stays Interactive Index + Gallery Stage
  const flagshipStays = useMemo(() => PROPERTIES.slice(0, 4), []);
  const [selectedStayIdx, setSelectedStayIdx] = useState<number>(0);
  const [stagePhotoIdx, setStagePhotoIdx] = useState<number>(0);

  // Standards Interactive Tab
  const [activeStandardTab, setActiveStandardTab] = useState<StandardTab>('acoustics');

  const [expandedFaq, setExpandedFaq] = useState<number | null>(0);
  const homeRef = useRef<HTMLDivElement>(null);
  const stageCardRef = useRef<HTMLDivElement>(null);
  const standardsPanelRef = useRef<HTMLDivElement>(null);
  const rentalsGridRef = useRef<HTMLDivElement>(null);
  const rentalsSectionFirstRender = useRef<boolean>(true);

  const activeStay: Property = flagshipStays[selectedStayIdx] || flagshipStays[0];
  const activeStayImages = activeStay.galleryImages.length > 0 ? activeStay.galleryImages : [activeStay.heroImage];
  const currentStageImage = activeStayImages[stagePhotoIdx % activeStayImages.length];

  // Auto-scroll to #standards if landing directly on /experience
  useEffect(() => {
    if (currentRoute === '/experience') {
      const timer = setTimeout(() => {
        document.getElementById('standards')?.scrollIntoView({ behavior: 'smooth' });
      }, 220);
      return () => clearTimeout(timer);
    }
  }, [currentRoute]);

  const rentalCities = useMemo(() => {
    return ['all', ...Array.from(new Set(RENTALS.map(r => r.city)))];
  }, []);

  const filteredRentals = useMemo(() => {
    return RENTALS.filter(r => {
      if (selectedRentalCity !== 'all' && r.city.toLowerCase() !== selectedRentalCity.toLowerCase()) {
        return false;
      }
      if (rentalBedroomsFilter === '1+' && r.bedrooms < 1) return false;
      if (rentalBedroomsFilter === '2+' && r.bedrooms < 2) return false;
      if (rentalBedroomsFilter === '3+' && r.bedrooms < 3) return false;
      return true;
    });
  }, [selectedRentalCity, rentalBedroomsFilter]);

  const RENTALS_PER_PAGE = 3;
  const totalRentalPages = Math.max(1, Math.ceil(filteredRentals.length / RENTALS_PER_PAGE));
  const safeRentalPage = Math.min(rentalPage, totalRentalPages - 1);

  const displayedRentals = useMemo(() => {
    if (showAllRentals) return filteredRentals;
    const start = safeRentalPage * RENTALS_PER_PAGE;
    return filteredRentals.slice(start, start + RENTALS_PER_PAGE);
  }, [filteredRentals, showAllRentals, safeRentalPage]);

  useEffect(() => {
    setRentalPage(0);
  }, [selectedRentalCity, rentalBedroomsFilter]);

  // Comprehensive Website-Wide Scroll & Hero Animations
  useScrollAnimation(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) return;

    // 1. Hero Entrance + Motion-Designer 4-Axis Convergence + Cursor Depth + Scroll Spread
    const heroLines = document.querySelectorAll('.hero-title-line');
    const heroSubtext = document.querySelector('.hero-subtext');
    const heroSearchBar = document.querySelector('.hero-search-bar');
    const heroVisualMobile = document.querySelector('.hero-visual-mobile');

    const tl = gsap.timeline({ defaults: { ease: 'motionWhip' }, delay: 0.02 });

    if (heroLines.length > 0) {
      tl.fromTo(
        heroLines,
        { yPercent: 108, opacity: 0 },
        { yPercent: 0, opacity: 1, duration: 0.72, stagger: 0.08, ease: 'motionWhip' }
      );
    }
    if (heroSubtext) {
      tl.fromTo(heroSubtext, { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.55 }, '-=0.45');
    }
    if (heroVisualMobile) {
      tl.fromTo(heroVisualMobile, { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6 }, '-=0.4');
    }
    if (heroSearchBar) {
      tl.fromTo(heroSearchBar, { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6 }, 0.24);
    }

    const mm = gsap.matchMedia();

    // Tablet (640px - 1023px): Dual-layer 3D CustomEase Directional Convergence (Bottom, Top, Right)
    mm.add('(min-width: 640px) and (max-width: 1023px)', () => {
      const tLeft = document.querySelector('.hero-tablet-left');
      const tShutterLeft = document.querySelector('.hero-tablet-shutter-left');
      const tZoomLeft = document.querySelector('.hero-tablet-zoom-left');

      const tTopRight = document.querySelector('.hero-tablet-top-right');
      const tShutterTopRight = document.querySelector('.hero-tablet-shutter-top-right');
      const tZoomTopRight = document.querySelector('.hero-tablet-zoom-top-right');

      const tBottomRight = document.querySelector('.hero-tablet-bottom-right');
      const tShutterBottomRight = document.querySelector('.hero-tablet-shutter-bottom-right');
      const tZoomBottomRight = document.querySelector('.hero-tablet-zoom-bottom-right');

      const tabletTl = gsap.timeline({ delay: 0.04 });

      // 1. Left tall frame: surges from bottom + upward aperture wipe
      if (tLeft) {
        tabletTl.fromTo(
          tLeft,
          { opacity: 0, y: 170, rotationX: 16, rotationZ: -2, scale: 0.88, transformPerspective: 1200 },
          {
            opacity: 1,
            y: 0,
            rotationX: 0,
            rotationZ: 0,
            scale: 1,
            duration: 1.05,
            ease: 'motionBob',
            clearProps: 'transform',
          },
          0
        );
      }
      if (tShutterLeft) {
        tabletTl.fromTo(
          tShutterLeft,
          { clipPath: 'inset(100% 0% 0% 0% round 8px)' },
          { clipPath: 'inset(0% 0% 0% 0% round 8px)', duration: 0.85, ease: 'motionWhip', clearProps: 'clipPath' },
          0.02
        );
      }
      if (tZoomLeft) {
        tabletTl.fromTo(
          tZoomLeft,
          { scale: 1.24, yPercent: 6 },
          { scale: 1, yPercent: 0, duration: 1.05, ease: 'motionWhip', clearProps: 'transform' },
          0.02
        );
      }

      // 2. Top-Right coastal frame: drops from top + downward aperture wipe
      if (tTopRight) {
        tabletTl.fromTo(
          tTopRight,
          { opacity: 0, y: -175, x: 18, rotationX: -18, rotationZ: -3.5, scale: 0.88, transformPerspective: 1200 },
          {
            opacity: 1,
            y: 0,
            x: 0,
            rotationX: 0,
            rotationZ: 0,
            scale: 1,
            duration: 1.0,
            ease: 'motionBob',
            clearProps: 'transform',
          },
          0.11
        );
      }
      if (tShutterTopRight) {
        tabletTl.fromTo(
          tShutterTopRight,
          { clipPath: 'inset(0% 0% 100% 0% round 8px)' },
          { clipPath: 'inset(0% 0% 0% 0% round 8px)', duration: 0.8, ease: 'motionWhip', clearProps: 'clipPath' },
          0.13
        );
      }
      if (tZoomTopRight) {
        tabletTl.fromTo(
          tZoomTopRight,
          { scale: 1.22, yPercent: -6 },
          { scale: 1, yPercent: 0, duration: 1.0, ease: 'motionWhip', clearProps: 'transform' },
          0.13
        );
      }

      // 3. Bottom-Right townhouse frame: sweeps in from right + horizontal aperture wipe
      if (tBottomRight) {
        tabletTl.fromTo(
          tBottomRight,
          { opacity: 0, x: 195, y: 18, rotationY: -20, rotationZ: 3, scale: 0.88, transformPerspective: 1200 },
          {
            opacity: 1,
            x: 0,
            y: 0,
            rotationY: 0,
            rotationZ: 0,
            scale: 1,
            duration: 1.0,
            ease: 'motionBob',
            clearProps: 'transform',
          },
          0.22
        );
      }
      if (tShutterBottomRight) {
        tabletTl.fromTo(
          tShutterBottomRight,
          { clipPath: 'inset(0% 0% 0% 100% round 8px)' },
          { clipPath: 'inset(0% 0% 0% 0% round 8px)', duration: 0.8, ease: 'motionWhip', clearProps: 'clipPath' },
          0.24
        );
      }
      if (tZoomBottomRight) {
        tabletTl.fromTo(
          tZoomBottomRight,
          { scale: 1.22, xPercent: 10 },
          { scale: 1, xPercent: 0, duration: 1.0, ease: 'motionWhip', clearProps: 'transform' },
          0.24
        );
      }
    });

    // Desktop (1024px+): True Motion-Designer 4-Axis Dual-Layer 3D Convergence + Pointer Rig + Scroll Fan-Out
    mm.add('(min-width: 1024px)', () => {
      const heroSec = document.getElementById('hero-section');
      const heroStage = document.querySelector('.hero-desktop-stage');

      const heroFrameMain = document.querySelector('.hero-frame-main');
      const heroShutterMain = document.querySelector('.hero-shutter-main');
      const heroZoomMain = document.querySelector('.hero-zoom-main');

      const heroFrameTopRight = document.querySelector('.hero-frame-top-right');
      const heroShutterTopRight = document.querySelector('.hero-shutter-top-right');
      const heroZoomTopRight = document.querySelector('.hero-zoom-top-right');

      const heroFrameBottomRight = document.querySelector('.hero-frame-bottom-right');
      const heroShutterBottomRight = document.querySelector('.hero-shutter-bottom-right');
      const heroZoomBottomRight = document.querySelector('.hero-zoom-bottom-right');

      const heroFrameInset = document.querySelector('.hero-frame-inset');
      const heroShutterInset = document.querySelector('.hero-shutter-inset');
      const heroZoomInset = document.querySelector('.hero-zoom-inset');

      const desktopTl = gsap.timeline({ delay: 0.03 });

      // 1. Primary Living Room (Bottom -> Up): surging physical mass + shutter roll + counter-zoom
      if (heroFrameMain) {
        desktopTl.fromTo(
          heroFrameMain,
          {
            opacity: 0,
            y: 230,
            x: -26,
            rotationX: 20,
            rotationZ: -2,
            scale: 0.85,
            transformPerspective: 1400,
          },
          {
            opacity: 1,
            y: 0,
            x: 0,
            rotationX: 0,
            rotationZ: 0,
            scale: 1,
            duration: 1.12,
            ease: 'motionBob',
            clearProps: 'transform',
          },
          0
        );
      }
      if (heroShutterMain) {
        desktopTl.fromTo(
          heroShutterMain,
          { clipPath: 'inset(100% 0% 0% 0% round 8px)' },
          { clipPath: 'inset(0% 0% 0% 0% round 8px)', duration: 0.9, ease: 'motionWhip', clearProps: 'clipPath' },
          0.02
        );
      }
      if (heroZoomMain) {
        desktopTl.fromTo(
          heroZoomMain,
          { scale: 1.28, yPercent: 7 },
          { scale: 1, yPercent: 0, duration: 1.15, ease: 'motionWhip', clearProps: 'transform' },
          0.02
        );
      }

      // 2. Coastal Apartment (Top -> Down): rapid overhead drop + shutter reveal + counter-pan
      if (heroFrameTopRight) {
        desktopTl.fromTo(
          heroFrameTopRight,
          {
            opacity: 0,
            y: -240,
            x: 24,
            rotationX: -22,
            rotationZ: -4.5,
            scale: 0.86,
            transformPerspective: 1400,
          },
          {
            opacity: 1,
            y: 0,
            x: 0,
            rotationX: 0,
            rotationZ: 0,
            scale: 1,
            duration: 1.05,
            ease: 'motionBob',
            clearProps: 'transform',
          },
          0.11
        );
      }
      if (heroShutterTopRight) {
        desktopTl.fromTo(
          heroShutterTopRight,
          { clipPath: 'inset(0% 0% 100% 0% round 8px)' },
          { clipPath: 'inset(0% 0% 0% 0% round 8px)', duration: 0.84, ease: 'motionWhip', clearProps: 'clipPath' },
          0.13
        );
      }
      if (heroZoomTopRight) {
        desktopTl.fromTo(
          heroZoomTopRight,
          { scale: 1.24, xPercent: -8, yPercent: -6 },
          { scale: 1, xPercent: 0, yPercent: 0, duration: 1.05, ease: 'motionWhip', clearProps: 'transform' },
          0.13
        );
      }

      // 3. Kensington Room (Right -> Left): crisp lateral whip + horizontal shutter + photo glide
      if (heroFrameBottomRight) {
        desktopTl.fromTo(
          heroFrameBottomRight,
          {
            opacity: 0,
            x: 280,
            y: 26,
            rotationY: -26,
            rotationZ: 3.5,
            scale: 0.86,
            transformPerspective: 1400,
          },
          {
            opacity: 1,
            x: 0,
            y: 0,
            rotationY: 0,
            rotationZ: 0,
            scale: 1,
            duration: 1.05,
            ease: 'motionBob',
            clearProps: 'transform',
          },
          0.22
        );
      }
      if (heroShutterBottomRight) {
        desktopTl.fromTo(
          heroShutterBottomRight,
          { clipPath: 'inset(0% 0% 0% 100% round 8px)' },
          { clipPath: 'inset(0% 0% 0% 0% round 8px)', duration: 0.84, ease: 'motionWhip', clearProps: 'clipPath' },
          0.24
        );
      }
      if (heroZoomBottomRight) {
        desktopTl.fromTo(
          heroZoomBottomRight,
          { scale: 1.22, xPercent: 12 },
          { scale: 1, xPercent: 0, duration: 1.05, ease: 'motionWhip', clearProps: 'transform' },
          0.24
        );
      }

      // 4. Foreground Exterior Bridge (Deep Page Center -> Forward Z-Pop): emerges cleanly from Z-depth
      if (heroFrameInset) {
        desktopTl.fromTo(
          heroFrameInset,
          {
            opacity: 0,
            z: -420,
            scale: 0.14,
            y: 34,
            rotationX: 24,
            rotationY: -14,
            filter: 'blur(12px)',
            boxShadow: '0 2px 6px rgba(28, 24, 21, 0.04)',
            transformPerspective: 1400,
            transformOrigin: 'center center',
          },
          {
            opacity: 1,
            z: 0,
            scale: 1,
            y: 0,
            rotationX: 0,
            rotationY: 0,
            filter: 'blur(0px)',
            boxShadow: '0 22px 44px -14px rgba(28, 24, 21, 0.24)',
            duration: 1.18,
            ease: 'motionBob',
            clearProps: 'transform,filter,boxShadow',
          },
          0.33
        );
      }
      if (heroShutterInset) {
        desktopTl.fromTo(
          heroShutterInset,
          { clipPath: 'inset(18% 18% 18% 18% round 10px)' },
          { clipPath: 'inset(0% 0% 0% 0% round 8px)', duration: 0.9, ease: 'motionWhip', clearProps: 'clipPath' },
          0.35
        );
      }
      if (heroZoomInset) {
        desktopTl.fromTo(
          heroZoomInset,
          { scale: 1.32 },
          { scale: 1, duration: 1.15, ease: 'motionWhip', clearProps: 'transform' },
          0.35
        );
      }

      // Interactive Pointer Parallax Depth Rig (isolated onto .hero-desktop-stage + .hero-cursor-* layers)
      const cursor1 = document.querySelector('.hero-cursor-1');
      const cursor2 = document.querySelector('.hero-cursor-2');
      const cursor3 = document.querySelector('.hero-cursor-3');
      const cursor4 = document.querySelector('.hero-cursor-4');

      const stageRotX = heroStage
        ? gsap.quickTo(heroStage, 'rotationX', { duration: 0.75, ease: 'power3.out' })
        : null;
      const stageRotY = heroStage
        ? gsap.quickTo(heroStage, 'rotationY', { duration: 0.75, ease: 'power3.out' })
        : null;

      const c1X = cursor1 ? gsap.quickTo(cursor1, 'x', { duration: 0.65, ease: 'power3.out' }) : null;
      const c1Y = cursor1 ? gsap.quickTo(cursor1, 'y', { duration: 0.65, ease: 'power3.out' }) : null;
      const c2X = cursor2 ? gsap.quickTo(cursor2, 'x', { duration: 0.65, ease: 'power3.out' }) : null;
      const c2Y = cursor2 ? gsap.quickTo(cursor2, 'y', { duration: 0.65, ease: 'power3.out' }) : null;
      const c3X = cursor3 ? gsap.quickTo(cursor3, 'x', { duration: 0.65, ease: 'power3.out' }) : null;
      const c3Y = cursor3 ? gsap.quickTo(cursor3, 'y', { duration: 0.65, ease: 'power3.out' }) : null;
      const c4X = cursor4 ? gsap.quickTo(cursor4, 'x', { duration: 0.55, ease: 'power3.out' }) : null;
      const c4Y = cursor4 ? gsap.quickTo(cursor4, 'y', { duration: 0.55, ease: 'power3.out' }) : null;

      const handleHeroPointerMove = (e: MouseEvent) => {
        if (!heroSec) return;
        const rect = heroSec.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;

        stageRotY?.(nx * 6.4);
        stageRotX?.(-ny * 5.2);

        c1X?.(nx * 16);
        c1Y?.(ny * 14);
        c2X?.(nx * -26);
        c2Y?.(ny * 20);
        c3X?.(nx * 28);
        c3Y?.(ny * -18);
        c4X?.(nx * 52);
        c4Y?.(ny * 38);
      };

      const handleHeroPointerLeave = () => {
        stageRotX?.(0);
        stageRotY?.(0);
        c1X?.(0);
        c1Y?.(0);
        c2X?.(0);
        c2Y?.(0);
        c3X?.(0);
        c3Y?.(0);
        c4X?.(0);
        c4Y?.(0);
      };

      if (heroSec) {
        heroSec.addEventListener('mousemove', handleHeroPointerMove);
        heroSec.addEventListener('mouseleave', handleHeroPointerLeave);
      }

      // Continuous Scroll-Driven 3D Fan-Out across outer .hero-parallax-* layers
      const parallaxMain = document.querySelector('.hero-parallax-main');
      const parallaxTopRight = document.querySelector('.hero-parallax-top-right');
      const parallaxBottomRight = document.querySelector('.hero-parallax-bottom-right');
      const parallaxInset = document.querySelector('.hero-parallax-inset');
      const heroCopy = document.querySelector('.hero-headline-col');

      if (heroSec && parallaxMain) {
        gsap.to(parallaxMain, {
          y: -48,
          x: -24,
          rotation: -1.8,
          ease: 'none',
          scrollTrigger: {
            trigger: heroSec,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.75,
          },
        });
      }
      if (heroSec && parallaxTopRight) {
        gsap.to(parallaxTopRight, {
          y: -84,
          x: 26,
          rotation: 2.4,
          ease: 'none',
          scrollTrigger: {
            trigger: heroSec,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.75,
          },
        });
      }
      if (heroSec && parallaxBottomRight) {
        gsap.to(parallaxBottomRight, {
          y: -26,
          x: 34,
          rotation: 1.8,
          ease: 'none',
          scrollTrigger: {
            trigger: heroSec,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.75,
          },
        });
      }
      if (heroSec && parallaxInset) {
        gsap.to(parallaxInset, {
          y: -115,
          x: -10,
          scale: 1.07,
          rotation: -2.2,
          ease: 'none',
          scrollTrigger: {
            trigger: heroSec,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.75,
          },
        });
      }
      if (heroSec && heroCopy) {
        gsap.to(heroCopy, {
          y: 20,
          ease: 'none',
          scrollTrigger: {
            trigger: heroSec,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.75,
          },
        });
      }

      return () => {
        if (heroSec) {
          heroSec.removeEventListener('mousemove', handleHeroPointerMove);
          heroSec.removeEventListener('mouseleave', handleHeroPointerLeave);
        }
      };
    });

    // 2. FEATURED SHORT STAYS: Horizontal Split + Architectural Photo Curtain Wipe
    const featuredSection = document.getElementById('featured-stays');
    if (featuredSection) {
      const fHeader = featuredSection.querySelector('.featured-header');
      const fRows = featuredSection.querySelectorAll('.featured-row-item');
      const fStageCard = featuredSection.querySelector('.featured-stage-card');
      const fStagePhoto = featuredSection.querySelector('.featured-stage-photo');

      const featuredTl = gsap.timeline({
        scrollTrigger: {
          trigger: featuredSection,
          start: 'top 80%',
          once: true,
        },
      });

      if (fHeader) {
        featuredTl.fromTo(fHeader, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.65, ease: 'power3.out' });
      }
      if (fRows.length > 0) {
        featuredTl.fromTo(
          fRows,
          { opacity: 0, x: -28 },
          { opacity: 1, x: 0, duration: 0.6, stagger: 0.08, ease: 'power3.out', clearProps: 'transform' },
          '-=0.35'
        );
      }
      if (fStageCard) {
        featuredTl.fromTo(
          fStageCard,
          { opacity: 0, x: 30 },
          { opacity: 1, x: 0, duration: 0.7, ease: 'power3.out', clearProps: 'transform' },
          '<'
        );
      }
      if (fStagePhoto) {
        featuredTl.fromTo(
          fStagePhoto,
          { clipPath: 'inset(0 100% 0 0)', scale: 1.07 },
          { clipPath: 'inset(0 0% 0 0)', scale: 1, duration: 0.9, ease: 'power3.inOut', clearProps: 'clipPath,transform' },
          '-=0.55'
        );
      }
    }

    // 3. PROPERTIES FOR RENT: Hairline Sweep + Filter Ripple + 3D Perspective Card Unfold
    const rentalsSection = document.getElementById('rentals');
    if (rentalsSection) {
      const rHeader = rentalsSection.querySelector('.rentals-header');
      const rRule = rentalsSection.querySelector('.rentals-rule-draw');
      const rPills = rentalsSection.querySelectorAll('.rentals-city-pill');
      const rCards = rentalsSection.querySelectorAll('.rental-home-card');

      const rentalsTl = gsap.timeline({
        scrollTrigger: {
          trigger: rentalsSection,
          start: 'top 80%',
          once: true,
        },
      });

      if (rHeader) {
        rentalsTl.fromTo(rHeader, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out' });
      }
      if (rRule) {
        rentalsTl.fromTo(
          rRule,
          { scaleX: 0, transformOrigin: 'left center' },
          { scaleX: 1, duration: 0.75, ease: 'power3.inOut', clearProps: 'transform' },
          '-=0.3'
        );
      }
      if (rPills.length > 0) {
        rentalsTl.fromTo(
          rPills,
          { opacity: 0, y: 10 },
          { opacity: 1, y: 0, duration: 0.35, stagger: 0.03, ease: 'power2.out', clearProps: 'transform' },
          '-=0.45'
        );
      }
      if (rCards.length > 0) {
        rentalsTl.fromTo(
          rCards,
          { opacity: 0, y: 38, rotationX: 7, scale: 0.95, transformPerspective: 1000 },
          {
            opacity: 1,
            y: 0,
            rotationX: 0,
            scale: 1,
            duration: 0.75,
            stagger: 0.12,
            ease: 'power3.out',
            clearProps: 'transform',
          },
          '-=0.25'
        );
      }
    }

    // 4. OUR STANDARDS: Numbered Ordinal Pop + Horizontal Ledger + Stone Dossier Zoom
    const standardsSection = document.getElementById('standards');
    if (standardsSection) {
      const sHeader = standardsSection.querySelector('.standards-header');
      const sNums = standardsSection.querySelectorAll('.standards-num');
      const sTexts = standardsSection.querySelectorAll('.standards-row-copy');
      const sDossier = standardsSection.querySelector('.standards-dossier');
      const sChecks = standardsSection.querySelectorAll('.standards-check-row');

      const standardsTl = gsap.timeline({
        scrollTrigger: {
          trigger: standardsSection,
          start: 'top 78%',
          once: true,
        },
      });

      if (sHeader) {
        standardsTl.fromTo(sHeader, { opacity: 0, x: -20 }, { opacity: 1, x: 0, duration: 0.6, ease: 'power3.out' });
      }
      if (sNums.length > 0) {
        standardsTl.fromTo(
          sNums,
          { opacity: 0, scale: 0.6 },
          { opacity: 1, scale: 1, duration: 0.45, stagger: 0.09, ease: 'back.out(1.7)', clearProps: 'transform' },
          '-=0.35'
        );
      }
      if (sTexts.length > 0) {
        standardsTl.fromTo(
          sTexts,
          { opacity: 0, x: -16 },
          { opacity: 1, x: 0, duration: 0.5, stagger: 0.09, ease: 'power2.out', clearProps: 'transform' },
          '<'
        );
      }
      if (sDossier) {
        standardsTl.fromTo(
          sDossier,
          { opacity: 0, scale: 0.94, y: 24 },
          { opacity: 1, scale: 1, y: 0, duration: 0.7, ease: 'power3.out', clearProps: 'transform' },
          0.18
        );
      }
      if (sChecks.length > 0) {
        standardsTl.fromTo(
          sChecks,
          { opacity: 0, x: -12 },
          { opacity: 1, x: 0, duration: 0.4, stagger: 0.06, ease: 'power2.out', clearProps: 'transform' },
          '-=0.35'
        );
      }
    }

    // 5. FEEDBACK SECTION: Header Line Sweep + Bottom-Clipped Serif Pull-Quote Reveal
    const reviewsSection = document.getElementById('reviews');
    if (reviewsSection) {
      const revHeader = reviewsSection.querySelector('.reviews-header');
      const revRule = reviewsSection.querySelector('.reviews-rule-draw');
      const revQuotes = reviewsSection.querySelectorAll('.review-quote-text');
      const revAuthors = reviewsSection.querySelectorAll('.review-quote-author');

      const reviewsTl = gsap.timeline({
        scrollTrigger: {
          trigger: reviewsSection,
          start: 'top 80%',
          once: true,
        },
      });

      if (revHeader) {
        reviewsTl.fromTo(revHeader, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out' });
      }
      if (revRule) {
        reviewsTl.fromTo(
          revRule,
          { scaleX: 0, transformOrigin: 'left center' },
          { scaleX: 1, duration: 0.85, ease: 'power3.inOut', clearProps: 'transform' },
          '-=0.35'
        );
      }
      if (revQuotes.length > 0) {
        reviewsTl.fromTo(
          revQuotes,
          { opacity: 0, y: 24, clipPath: 'inset(0 0 100% 0)' },
          {
            opacity: 1,
            y: 0,
            clipPath: 'inset(0 0 0% 0)',
            duration: 0.85,
            stagger: 0.14,
            ease: 'power3.out',
            clearProps: 'clipPath,transform',
          },
          '-=0.45'
        );
      }
      if (revAuthors.length > 0) {
        reviewsTl.fromTo(
          revAuthors,
          { opacity: 0, y: 10 },
          { opacity: 1, y: 0, duration: 0.5, stagger: 0.14, ease: 'power2.out', clearProps: 'transform' },
          '-=0.45'
        );
      }
    }

    // 6. COMMON QUESTIONS: Opposing Side Intro + Sequential Accordion Hairline Cascade
    const faqSection = document.getElementById('faq');
    if (faqSection) {
      const fIntro = faqSection.querySelector('.faq-intro-col');
      const fItems = faqSection.querySelectorAll('.faq-row-item');

      const faqTl = gsap.timeline({
        scrollTrigger: {
          trigger: faqSection,
          start: 'top 80%',
          once: true,
        },
      });

      if (fIntro) {
        faqTl.fromTo(fIntro, { opacity: 0, x: -24 }, { opacity: 1, x: 0, duration: 0.65, ease: 'power3.out' });
      }
      if (fItems.length > 0) {
        faqTl.fromTo(
          fItems,
          { opacity: 0, x: 24 },
          { opacity: 1, x: 0, duration: 0.55, stagger: 0.09, ease: 'power3.out', clearProps: 'transform' },
          '-=0.4'
        );
      }
    }

    return () => {
      mm.revert();
    };
  }, []);

  // Animate Featured Stay stage when switching stay or photo
  useEffect(() => {
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !stageCardRef.current) return;
    gsap.fromTo(
      stageCardRef.current,
      { opacity: 0.65, scale: 0.99 },
      { opacity: 1, scale: 1, duration: 0.35, ease: 'power2.out', clearProps: 'transform' }
    );
  }, [selectedStayIdx, stagePhotoIdx]);

  // Animate Inspection tab content switch
  useEffect(() => {
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !standardsPanelRef.current) return;
    gsap.fromTo(
      standardsPanelRef.current,
      { opacity: 0, y: 8 },
      { opacity: 1, y: 0, duration: 0.3, ease: 'power2.out', clearProps: 'transform' }
    );
  }, [activeStandardTab]);

  // Subtle card settle when filtering, paging, or expanding rentals
  useEffect(() => {
    if (rentalsSectionFirstRender.current) {
      rentalsSectionFirstRender.current = false;
      return;
    }
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !rentalsGridRef.current) return;
    const cards = rentalsGridRef.current.querySelectorAll('.rental-home-card');
    if (cards.length > 0) {
      gsap.fromTo(
        cards,
        { opacity: 0, y: 14 },
        { opacity: 1, y: 0, duration: 0.38, stagger: 0.05, ease: 'power2.out', clearProps: 'transform' }
      );
    }
  }, [selectedRentalCity, rentalBedroomsFilter, safeRentalPage, showAllRentals]);

  const handleSelectStay = (index: number) => {
    setSelectedStayIdx(index);
    setStagePhotoIdx(0);
  };

  const handleHeroSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (heroIntent === 'stays') {
      setCatalogIntent('stays');
      showToast({
        title: 'Searching short stays',
        message: `Showing homes in ${searchParams.destination === 'all' ? 'all destinations' : searchParams.destination} for ${searchParams.guests} guests.`,
        type: 'info',
      });
      navigate('/residences');
    } else {
      const targetCity = searchParams.destination === 'all' ? 'all' : searchParams.destination;
      setSelectedRentalCity(targetCity);
      const rentalsEl = document.getElementById('rentals');
      if (rentalsEl) {
        rentalsEl.scrollIntoView({ behavior: 'smooth' });
      }
      showToast({
        title: 'Filtered rentals',
        message: `Showing ${rentalLeaseLength} rental homes${targetCity === 'all' ? ' across all cities' : ` in ${targetCity}`}.`,
        type: 'info',
      });
    }
  };

  const handleBrowseAllRentals = () => {
    setCatalogIntent('rent');
    updateSearchParam('destination', selectedRentalCity);
    navigate('/residences');
  };

  const handleBrowseAllStays = () => {
    setCatalogIntent('stays');
    navigate('/residences');
  };

  const handleCycleRentalPhoto = (e: React.MouseEvent, rental: RentalProperty, dir: 1 | -1) => {
    e.stopPropagation();
    const total = rental.galleryImages.length;
    if (total <= 1) return;
    setRentalPhotoIdx(prev => ({
      ...prev,
      [rental.id]: ((prev[rental.id] || 0) + dir + total) % total,
    }));
  };

  const testimonials = [
    {
      quote:
        'I expected street traffic around Ikoyi to carry inside, but with the doors shut it stayed quiet enough for client calls all week. Having inverter power wired directly to the desk made a real difference.',
      author: 'Adewale O.',
      role: '11-night short stay',
      stay: 'Ikoyi Courtyard Apartment, Lagos',
    },
    {
      quote:
        'Needed a six-month lease in London without going through three different letting agents. We toured the house by live video on Tuesday and had clear deposit and lease paperwork by Thursday.',
      author: 'Eleanor S.',
      role: '6-month lease',
      stay: 'Two-Bedroom House in Kensington, London',
    },
    {
      quote:
        'Low tatami rooms, quiet side lane, and a real wooden desk overlooking the garden. Walked around Higashiyama early in the mornings and worked comfortably in the afternoons.',
      author: 'Kenji T.',
      role: '8-night short stay',
      stay: 'Higashiyama Tatami Residence, Kyoto',
    },
  ];

  const homeFaqs = [
    {
      q: 'What is the difference between Near Home short stays and properties for rent?',
      a: 'Short stays are booked by the night or week with instant confirmation and keypad entry. Properties for rent are six- to twenty-four-month residential leases in the same neighborhoods, with monthly pricing and a scheduled in-person or video viewing before you sign.',
    },
    {
      q: 'How do you check that bedrooms are actually quiet?',
      a: 'Our local team visits every apartment and house before listing it. We close the windows and test street noise, check door seals, listen to the air conditioning, and note whether bedrooms face busy roads or lift shafts.',
    },
    {
      q: 'What happens to internet and electricity in cities with grid cuts?',
      a: 'Every home has its own dedicated fiber line instead of shared building Wi-Fi. In Lagos, Abuja, and Cape Town, the router and main workspace outlets connect to automatic solar and inverter backup so calls keep running if power drops.',
    },
    {
      q: 'How do rental viewings and security deposits work?',
      a: 'Select any rental property to book an in-person tour or a live video walkthrough. Security deposits are stated on the listing upfront, usually equal to one month of rent, with no hidden agency markups.',
    },
  ];

  const activeAudit = INSPECTION_AUDITS[activeStandardTab];

  const formatCompactDate = (isoDate: string) => {
    if (!isoDate) return '';
    const [year, month, day] = isoDate.split('-').map(Number);
    if (!year || !month || !day) return isoDate;
    return new Date(year, month - 1, day).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <div ref={homeRef} className="w-full bg-[#FAF8F5] text-[#1C1815] overflow-x-clip">
      <DatePickerModal isOpen={datePickerOpen} onClose={() => setDatePickerOpen(false)} />
      <RentalInquiryModal rental={activeRentalDrawer} onClose={() => setActiveRentalDrawer(null)} />

      {/* ================================================================== */}
      {/* HERO: RESPONSIVE MOBILE, TABLET & 4-FRAME DESKTOP COMPOSITION      */}
      {/* ================================================================== */}
      <section
        id="hero-section"
        className="w-full max-w-7xl mx-auto px-5 sm:px-10 lg:px-14 xl:px-20 pt-6 sm:pt-10 lg:pt-12 pb-12 sm:pb-16 lg:pb-20"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-y-7 sm:gap-y-9 lg:gap-x-10 xl:gap-x-14 lg:gap-y-8 items-center">
          {/* 1. Headline + Intro */}
          <div className="hero-headline-col lg:col-span-6 lg:col-start-1 lg:row-start-1 flex flex-col gap-y-4 sm:gap-y-5">
            <h1
              className="font-serif text-[#1C1815] font-normal tracking-tight leading-[1.07] max-w-xl"
              style={{ fontSize: 'clamp(2.05rem, 3.05vw, 3.05rem)', textWrap: 'balance' } as React.CSSProperties}
            >
              <span className="block overflow-hidden py-0.5">
                <span className="hero-title-line block">Furnished homes for</span>
              </span>
              <span className="block overflow-hidden py-0.5">
                <span className="hero-title-line block">short trips and full leases.</span>
              </span>
            </h1>

            <p className="hero-subtext text-sm sm:text-base text-[#6B6259] max-w-md leading-relaxed">
              Apartments and townhouses across ten cities, checked in person for quiet bedrooms, tested fiber internet, and steady power.
            </p>
          </div>

          {/* 2. Responsive Multi-Frame Photo Showcase */}
          <div className="lg:col-span-6 lg:col-start-7 lg:row-start-1">
            {/* Mobile (< 640px) */}
            <div className="sm:hidden hero-visual-mobile relative pb-6 pr-3">
              <div className="rounded-xl overflow-hidden border border-[#E4DFD5] bg-white p-1.5 shadow-xs">
                <CuratedImage
                  src="/hero-image.avif"
                  alt="Furnished living room in a Near Home apartment"
                  aspectRatio="video"
                  containerClassName="w-full rounded-lg"
                  priority={true}
                />
              </div>
              <div className="absolute bottom-0 right-0 w-32 h-24 rounded-xl overflow-hidden border border-[#E4DFD5] bg-white p-1 shadow-md">
                <div className="relative w-full h-full rounded-lg overflow-hidden">
                  <CuratedImage
                    src="/london/london2.jfif"
                    alt="Quiet Kensington townhouse exterior"
                    containerClassName="absolute inset-0 w-full h-full"
                    priority={true}
                  />
                </div>
              </div>
            </div>

            {/* Tablet (640px - 1023px): Balanced 3-Frame Choreographed Gallery */}
            <div className="hidden sm:grid lg:hidden hero-visual-tablet grid-cols-12 gap-3.5 h-[300px] md:h-[340px] min-h-0 [perspective:1200px]">
              <button
                type="button"
                onClick={() => navigate('/residences/the-oakwood-loft-lagos')}
                className="hero-tablet-left col-span-7 h-full min-h-0 rounded-xl border border-[#E4DFD5] bg-white p-1.5 shadow-xs will-change-transform group cursor-pointer text-left"
              >
                <div className="hero-tablet-shutter-left relative w-full h-full rounded-lg overflow-hidden">
                  <div className="hero-tablet-zoom-left relative w-full h-full will-change-transform">
                    <CuratedImage
                      src="/hero-image.avif"
                      alt="Furnished living room in a Near Home apartment"
                      containerClassName="absolute inset-0 w-full h-full"
                      className="group-hover:scale-105 transition-transform duration-500 ease-out"
                      priority={true}
                      instant={true}
                    />
                  </div>
                  <span className="pointer-events-none absolute left-2.5 bottom-2.5 px-2.5 py-1 rounded-md bg-[#1C1815]/80 backdrop-blur-xs text-[11px] font-medium text-white opacity-0 translate-y-1.5 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
                    Ikoyi, Lagos
                  </span>
                </div>
              </button>
              <div className="col-span-5 grid grid-rows-2 gap-3.5 h-full min-h-0">
                <button
                  type="button"
                  onClick={() => navigate('/residences/the-atlantic-horizon-villa-capetown')}
                  className="hero-tablet-top-right h-full min-h-0 rounded-xl border border-[#E4DFD5] bg-white p-1.5 shadow-xs will-change-transform group cursor-pointer text-left"
                >
                  <div className="hero-tablet-shutter-top-right relative w-full h-full rounded-lg overflow-hidden">
                    <div className="hero-tablet-zoom-top-right relative w-full h-full will-change-transform">
                      <CuratedImage
                        src="/cape%20town/cape1.jfif"
                        alt="Light-wood living room overlooking Camps Bay"
                        containerClassName="absolute inset-0 w-full h-full"
                        className="group-hover:scale-105 transition-transform duration-500 ease-out"
                        priority={true}
                        instant={true}
                      />
                    </div>
                    <span className="pointer-events-none absolute left-2 bottom-2 px-2 py-0.5 rounded-md bg-[#1C1815]/80 backdrop-blur-xs text-[11px] font-medium text-white opacity-0 translate-y-1.5 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
                      Camps Bay, Cape Town
                    </span>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/residences/the-mews-library-london')}
                  className="hero-tablet-bottom-right h-full min-h-0 rounded-xl border border-[#E4DFD5] bg-white p-1.5 shadow-xs will-change-transform group cursor-pointer text-left"
                >
                  <div className="hero-tablet-shutter-bottom-right relative w-full h-full rounded-lg overflow-hidden">
                    <div className="hero-tablet-zoom-bottom-right relative w-full h-full will-change-transform">
                      <CuratedImage
                        src="/london/london2.jfif"
                        alt="Brick Kensington townhouse residence"
                        containerClassName="absolute inset-0 w-full h-full"
                        className="group-hover:scale-105 transition-transform duration-500 ease-out"
                        priority={true}
                        instant={true}
                      />
                    </div>
                    <span className="pointer-events-none absolute left-2 bottom-2 px-2 py-0.5 rounded-md bg-[#1C1815]/80 backdrop-blur-xs text-[11px] font-medium text-white opacity-0 translate-y-1.5 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
                      Kensington, London
                    </span>
                  </div>
                </button>
              </div>
            </div>

            {/* Desktop (1024px+): 4-Frame Choreographed 3D Stage */}
            <div className="hidden lg:block hero-desktop-stage relative h-[410px] xl:h-[445px] w-full [perspective:1400px] [transform-style:preserve-3d]">
              {/* Frame 1: Left Primary Interior (Surges from Bottom) */}
              <div className="hero-parallax-main absolute top-3 left-0 w-[58%] h-[78%] z-10 will-change-transform">
                <div className="hero-cursor-1 w-full h-full will-change-transform">
                  <button
                    type="button"
                    onClick={() => navigate('/residences/the-oakwood-loft-lagos')}
                    className="hero-frame-main w-full h-full rounded-xl overflow-hidden border border-[#E4DFD5] bg-white p-1.5 shadow-sm will-change-transform group cursor-pointer text-left"
                  >
                    <div className="hero-shutter-main relative w-full h-full rounded-lg overflow-hidden">
                      <div className="hero-zoom-main relative w-full h-full will-change-transform">
                        <CuratedImage
                          src="/hero-image.avif"
                          alt="Sunlit living room in a Near Home apartment"
                          containerClassName="absolute inset-0 w-full h-full"
                          className="group-hover:scale-105 transition-transform duration-500 ease-out"
                          priority={true}
                          instant={true}
                        />
                      </div>
                      <span className="pointer-events-none absolute left-3 bottom-3 px-2.5 py-1 rounded-md bg-[#1C1815]/80 backdrop-blur-xs text-[11px] font-medium text-white opacity-0 translate-y-1.5 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
                        Ikoyi, Lagos
                      </span>
                    </div>
                  </button>
                </div>
              </div>

              {/* Frame 2: Top-Right Coastal Apartment (Drops from Top) */}
              <div className="hero-parallax-top-right absolute top-0 right-0 w-[39%] h-[47%] z-10 will-change-transform">
                <div className="hero-cursor-2 w-full h-full will-change-transform">
                  <button
                    type="button"
                    onClick={() => navigate('/residences/the-atlantic-horizon-villa-capetown')}
                    className="hero-frame-top-right w-full h-full rounded-xl overflow-hidden border border-[#E4DFD5] bg-white p-1.5 shadow-xs will-change-transform group cursor-pointer text-left"
                  >
                    <div className="hero-shutter-top-right relative w-full h-full rounded-lg overflow-hidden">
                      <div className="hero-zoom-top-right relative w-full h-full will-change-transform">
                        <CuratedImage
                          src="/cape%20town/cape1.jfif"
                          alt="Light-wood oceanfront room in Cape Town"
                          containerClassName="absolute inset-0 w-full h-full"
                          className="group-hover:scale-105 transition-transform duration-500 ease-out"
                          priority={true}
                          instant={true}
                        />
                      </div>
                      <span className="pointer-events-none absolute left-2.5 bottom-2.5 px-2.5 py-1 rounded-md bg-[#1C1815]/80 backdrop-blur-xs text-[11px] font-medium text-white opacity-0 translate-y-1.5 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
                        Camps Bay, Cape Town
                      </span>
                    </div>
                  </button>
                </div>
              </div>

              {/* Frame 3: Bottom-Right Townhouse Room (Sweeps from Right) */}
              <div className="hero-parallax-bottom-right absolute bottom-4 right-0 w-[39%] h-[44%] z-10 will-change-transform">
                <div className="hero-cursor-3 w-full h-full will-change-transform">
                  <button
                    type="button"
                    onClick={() => navigate('/residences/the-mews-library-london')}
                    className="hero-frame-bottom-right w-full h-full rounded-xl overflow-hidden border border-[#E4DFD5] bg-white p-1.5 shadow-xs will-change-transform group cursor-pointer text-left"
                  >
                    <div className="hero-shutter-bottom-right relative w-full h-full rounded-lg overflow-hidden">
                      <div className="hero-zoom-bottom-right relative w-full h-full will-change-transform">
                        <CuratedImage
                          src="/london/london1.jfif"
                          alt="Oak-floored Kensington townhouse room"
                          containerClassName="absolute inset-0 w-full h-full"
                          className="group-hover:scale-105 transition-transform duration-500 ease-out"
                          priority={true}
                          instant={true}
                        />
                      </div>
                      <span className="pointer-events-none absolute left-2.5 bottom-2.5 px-2.5 py-1 rounded-md bg-[#1C1815]/80 backdrop-blur-xs text-[11px] font-medium text-white opacity-0 translate-y-1.5 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
                        Kensington, London
                      </span>
                    </div>
                  </button>
                </div>
              </div>

              {/* Frame 4: Foreground Exterior Bridge (Emerges from Deep Center) */}
              <div className="hero-parallax-inset absolute bottom-0 left-[21%] w-[44%] h-[33%] z-20 will-change-transform">
                <div className="hero-cursor-4 w-full h-full will-change-transform">
                  <button
                    type="button"
                    onClick={() => navigate('/residences/the-mews-library-london')}
                    className="hero-frame-inset w-full h-full rounded-xl overflow-hidden border border-[#E4DFD5] bg-white p-1.5 shadow-lg will-change-transform group cursor-pointer text-left"
                  >
                    <div className="hero-shutter-inset relative w-full h-full rounded-lg overflow-hidden">
                      <div className="hero-zoom-inset relative w-full h-full will-change-transform">
                        <CuratedImage
                          src="/london/london2.jfif"
                          alt="Quiet Kensington townhouse exterior"
                          containerClassName="absolute inset-0 w-full h-full"
                          className="group-hover:scale-105 transition-transform duration-500 ease-out"
                          priority={true}
                          instant={true}
                        />
                      </div>
                      <span className="pointer-events-none absolute left-2.5 bottom-2.5 px-2.5 py-1 rounded-md bg-[#1C1815]/80 backdrop-blur-xs text-[11px] font-medium text-white opacity-0 translate-y-1.5 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
                        Kensington, London
                      </span>
                    </div>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* 3. Spacious Full-Width Dual-Intent Search Module */}
          <div className="lg:col-span-12 lg:row-start-2 hero-search-bar w-full">
            <div className="inline-flex items-center p-1 rounded-lg bg-[#F1EDE5] border border-[#E4DFD5] mb-3">
              <button
                type="button"
                onClick={() => setHeroIntent('stays')}
                className={`px-4 py-2 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  heroIntent === 'stays'
                    ? 'bg-white text-[#1C1815] shadow-xs'
                    : 'text-[#6B6259] hover:text-[#1C1815]'
                }`}
              >
                Short stays
              </button>
              <button
                type="button"
                onClick={() => setHeroIntent('rent')}
                className={`px-4 py-2 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  heroIntent === 'rent'
                    ? 'bg-white text-[#1C1815] shadow-xs'
                    : 'text-[#6B6259] hover:text-[#1C1815]'
                }`}
              >
                Properties for rent
              </button>
            </div>

            <form
              onSubmit={handleHeroSearchSubmit}
              className="bg-white border border-[#E4DFD5] rounded-xl p-3 sm:p-2.5 grid grid-cols-2 md:grid-cols-12 gap-2.5 md:gap-0 items-center shadow-sm"
            >
              <div className="col-span-2 md:col-span-3 px-3.5 py-2 border-b md:border-b-0 md:border-r border-[#E4DFD5]">
                <label className="text-xs font-medium text-[#6B6259] block">
                  {heroIntent === 'stays' ? 'Destination' : 'City'}
                </label>
                <div className="relative mt-0.5">
                  <select
                    value={searchParams.destination}
                    onChange={e => updateSearchParam('destination', e.target.value)}
                    className="w-full appearance-none bg-transparent pr-6 text-sm text-[#1C1815] font-medium focus:outline-none cursor-pointer"
                  >
                    <option value="all">All 10 cities</option>
                    <option value="Lagos">Lagos</option>
                    <option value="Abuja">Abuja</option>
                    <option value="London">London</option>
                    <option value="New York">New York</option>
                    <option value="Cape Town">Cape Town</option>
                    <option value="Dubai">Dubai</option>
                    <option value="Kyoto">Kyoto</option>
                    <option value="Cairo">Cairo</option>
                    <option value="Brisbane">Brisbane</option>
                    <option value="Highlands">Highlands</option>
                  </select>
                  <ChevronDown className="w-4 h-4 text-[#6B6259] pointer-events-none absolute right-0 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              {heroIntent === 'stays' ? (
                <div
                  onClick={() => setDatePickerOpen(true)}
                  className="col-span-2 sm:col-span-1 md:col-span-4 px-3.5 py-2 border-b sm:border-b-0 sm:border-r border-[#E4DFD5] cursor-pointer hover:bg-[#FAF8F5] rounded-lg md:rounded-none transition-colors"
                >
                  <label className="text-xs font-medium text-[#6B6259] block">Dates</label>
                  <div className="flex items-center justify-between mt-0.5 text-sm text-[#1C1815] font-medium tabular-nums gap-2">
                    <span className="whitespace-nowrap">
                      {formatCompactDate(searchParams.checkIn)} – {formatCompactDate(searchParams.checkOut)}
                    </span>
                    <CalendarIcon className="w-4 h-4 text-[#6B6259] shrink-0" />
                  </div>
                </div>
              ) : (
                <div className="col-span-2 sm:col-span-1 md:col-span-4 px-3.5 py-2 border-b sm:border-b-0 sm:border-r border-[#E4DFD5]">
                  <label className="text-xs font-medium text-[#6B6259] block">Lease length</label>
                  <div className="relative mt-0.5">
                    <select
                      value={rentalLeaseLength}
                      onChange={e => setRentalLeaseLength(e.target.value)}
                      className="w-full appearance-none bg-transparent pr-6 text-sm text-[#1C1815] font-medium focus:outline-none cursor-pointer"
                    >
                      <option value="6 months">6 months</option>
                      <option value="12 months">12 months</option>
                      <option value="24 months">24 months</option>
                    </select>
                    <ChevronDown className="w-4 h-4 text-[#6B6259] pointer-events-none absolute right-0 top-1/2 -translate-y-1/2" />
                  </div>
                </div>
              )}

              {heroIntent === 'stays' ? (
                <div className="col-span-2 sm:col-span-1 md:col-span-3 px-3.5 py-2">
                  <label className="text-xs font-medium text-[#6B6259] block">Guests</label>
                  <div className="relative mt-0.5">
                    <select
                      value={searchParams.guests}
                      onChange={e => updateSearchParam('guests', Number(e.target.value))}
                      className="w-full appearance-none bg-transparent pr-7 text-sm text-[#1C1815] font-medium focus:outline-none cursor-pointer"
                    >
                      <option value={1}>1 guest</option>
                      <option value={2}>2 guests</option>
                      <option value={3}>3 guests</option>
                      <option value={4}>4 guests</option>
                      <option value={6}>6 guests</option>
                    </select>
                    <Users className="w-4 h-4 text-[#6B6259] pointer-events-none absolute right-0 top-1/2 -translate-y-1/2" />
                  </div>
                </div>
              ) : (
                <div className="col-span-2 sm:col-span-1 md:col-span-3 px-3.5 py-2">
                  <label className="text-xs font-medium text-[#6B6259] block">Bedrooms</label>
                  <div className="relative mt-0.5">
                    <select
                      value={rentalBedroomsFilter}
                      onChange={e => setRentalBedroomsFilter(e.target.value)}
                      className="w-full appearance-none bg-transparent pr-6 text-sm text-[#1C1815] font-medium focus:outline-none cursor-pointer"
                    >
                      <option value="all">Any bedroom count</option>
                      <option value="1+">1+ bedrooms</option>
                      <option value="2+">2+ bedrooms</option>
                      <option value="3+">3+ bedrooms</option>
                    </select>
                    <ChevronDown className="w-4 h-4 text-[#6B6259] pointer-events-none absolute right-0 top-1/2 -translate-y-1/2" />
                  </div>
                </div>
              )}

              <div className="col-span-2 md:col-span-2 md:pl-2">
                <button
                  type="submit"
                  className="w-full min-h-[48px] bg-[#1C1815] hover:bg-[#332C26] text-[#FAF8F5] font-medium text-sm px-5 rounded-lg flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Search className="w-4 h-4 shrink-0" />
                  <span>{heroIntent === 'stays' ? 'Search' : 'Find homes'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* ================================================================== */}
      {/* FEATURED SHORT STAYS: CRISP WHITE GALLERY BAND                     */}
      {/* ================================================================== */}
      <section
        id="featured-stays"
        className="w-full bg-white border-t border-[#E4DFD5] py-16 sm:py-24 px-5 sm:px-10 lg:px-20 overflow-x-clip"
      >
        <div className="max-w-7xl mx-auto">
          <div className="featured-header flex flex-col sm:flex-row sm:items-end justify-between mb-10 sm:mb-12 gap-4">
            <div>
              <h2 className="font-serif text-3xl sm:text-4xl text-[#1C1815] font-normal tracking-tight">
                Featured short stays
              </h2>
              <p className="text-sm sm:text-base text-[#6B6259] mt-2">
                Select a home on the left to view photos and details before booking.
              </p>
            </div>
            <button
              type="button"
              onClick={handleBrowseAllStays}
              className="inline-flex items-center gap-2 text-sm font-medium text-[#1C1815] hover:text-[#B56A45] transition-colors group cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>See all 10 short-stay homes</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* Left 5 Cols: Clean Directory Rows */}
            <div className="lg:col-span-5 border-t border-[#E4DFD5]">
              {flagshipStays.map((stay, idx) => {
                const isSelected = idx === selectedStayIdx;
                return (
                  <button
                    key={stay.id}
                    type="button"
                    onClick={() => handleSelectStay(idx)}
                    onMouseEnter={() => handleSelectStay(idx)}
                    className={`featured-row-item w-full text-left py-5 px-4 border-b border-[#E4DFD5] transition-colors duration-200 cursor-pointer flex items-center justify-between gap-4 ${
                      isSelected
                        ? 'bg-[#FAF8F5] border-l-2 border-l-[#B56A45]'
                        : 'bg-transparent hover:bg-[#FAF8F5]/60'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-base font-medium text-[#1C1815] truncate">
                        {stay.title}
                      </div>
                      <div className="text-sm text-[#6B6259] mt-0.5 truncate">
                        {stay.neighborhoodArea}, {stay.country}
                      </div>
                    </div>

                    <div className="text-right shrink-0 tabular-nums">
                      <span className="text-base font-medium text-[#1C1815]">
                        {formatPrice(stay.pricePerNightUSD)}
                      </span>
                      <span className="text-xs text-[#6B6259] block">per night</span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Right 7 Cols: Focused Animated Gallery Stage */}
            <div
              ref={stageCardRef}
              className="featured-stage-card lg:col-span-7 bg-[#FAF8F5] border border-[#E4DFD5] rounded-xl p-4 sm:p-6"
            >
              <div className="featured-stage-photo relative rounded-lg overflow-hidden bg-[#EAE5DC] aspect-[16/10]">
                <CuratedImage
                  key={currentStageImage}
                  src={currentStageImage}
                  alt={activeStay.title}
                  containerClassName="w-full h-full"
                  priority={true}
                />

                {activeStayImages.length > 1 && (
                  <div className="absolute bottom-3 right-3 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setStagePhotoIdx(prev => (prev - 1 + activeStayImages.length) % activeStayImages.length)
                      }
                      aria-label="Previous photo"
                      className="w-9 h-9 rounded-lg bg-white/95 hover:bg-white text-[#1C1815] border border-[#E4DFD5] flex items-center justify-center transition-colors shadow-xs cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setStagePhotoIdx(prev => (prev + 1) % activeStayImages.length)}
                      aria-label="Next photo"
                      className="w-9 h-9 rounded-lg bg-white/95 hover:bg-white text-[#1C1815] border border-[#E4DFD5] flex items-center justify-center transition-colors shadow-xs cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>

              <div className="mt-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-serif text-2xl sm:text-3xl text-[#1C1815] font-normal">
                    {activeStay.title}
                  </h3>
                  <span className="text-sm text-[#2D5A46] font-medium">
                    {activeStay.city}, {activeStay.country}
                  </span>
                </div>
                <p className="text-sm text-[#6B6259] mt-2 leading-relaxed">
                  {activeStay.desc}
                </p>
              </div>

              <div className="mt-5 pt-5 border-t border-[#E4DFD5] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="text-sm text-[#6B6259] tabular-nums">
                  {activeStay.bedrooms} {activeStay.bedrooms === 1 ? 'bedroom' : 'bedrooms'},{' '}
                  {activeStay.scaleSqFt.toLocaleString()} sq ft, {activeStay.fiberSpeedMbps} Mbps fiber
                </div>

                <button
                  type="button"
                  onClick={() => navigate(`/residences/${activeStay.slug}`)}
                  className="px-5 py-2.5 rounded-lg bg-[#1C1815] hover:bg-[#332C26] text-[#FAF8F5] text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span>View home</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================== */}
      {/* PROPERTIES FOR RENT IN EXISTING LOCATIONS                          */}
      {/* ================================================================== */}
      <section
        id="rentals"
        className="w-full bg-[#F1EDE5] border-y border-[#E4DFD5] py-16 sm:py-24 px-5 sm:px-10 lg:px-20 overflow-x-clip"
      >
        <div className="max-w-7xl mx-auto">
          <div className="rentals-header flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6">
            <div className="max-w-2xl">
              <h2 className="font-serif text-3xl sm:text-4xl text-[#1C1815] font-normal tracking-tight">
                Properties for rent
              </h2>
              <p className="text-sm sm:text-base text-[#6B6259] mt-2 leading-relaxed">
                Six- to twenty-four-month residential leases in the same neighborhoods, with monthly rates and clear deposits.
              </p>
            </div>

            <button
              type="button"
              onClick={handleBrowseAllRentals}
              className="inline-flex items-center gap-2 text-sm font-medium text-[#1C1815] hover:text-[#B56A45] transition-colors group cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>See all {RENTALS.length} rental properties</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
          <div className="rentals-rule-draw h-px w-full bg-[#DFD8CB]" />

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-6">
            {rentalCities.map(city => {
              const active = selectedRentalCity.toLowerCase() === city.toLowerCase();
              return (
                <button
                  key={city}
                  type="button"
                  onClick={() => setSelectedRentalCity(city)}
                  className={`rentals-city-pill px-3.5 py-2 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#1C1815] text-[#FAF8F5]'
                      : 'bg-white text-[#6B6259] border border-[#E4DFD5] hover:text-[#1C1815]'
                  }`}
                >
                  {city === 'all' ? 'All cities' : city}
                </button>
              );
            })}
          </div>

          {displayedRentals.length === 0 ? (
            <div className="bg-white border border-[#E4DFD5] rounded-xl p-10 text-center my-4">
              <Buildings className="w-7 h-7 text-[#6B6259] mx-auto mb-2" />
              <h3 className="text-lg font-semibold text-[#1C1815]">
                No rental properties match those filters
              </h3>
              <p className="text-sm text-[#6B6259] mt-1">
                Switch back to all cities or clear the bedroom filter to see available homes.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedRentalCity('all');
                  setRentalBedroomsFilter('all');
                }}
                className="mt-4 px-5 py-2.5 rounded-lg bg-[#1C1815] text-[#FAF8F5] text-sm font-medium cursor-pointer"
              >
                Show available rentals
              </button>
            </div>
          ) : (
            <>
              <div ref={rentalsGridRef} className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {displayedRentals.map(rental => {
                  const imgs = rental.galleryImages.length > 0 ? rental.galleryImages : [rental.heroImage];
                  const activeIdx = rentalPhotoIdx[rental.id] || 0;
                  const currentPhoto = imgs[activeIdx % imgs.length];

                  return (
                    <article
                      key={rental.id}
                      className="section-stagger-item rental-home-card bg-white border border-[#E4DFD5] hover:border-[#C5BDB0] rounded-xl overflow-hidden flex flex-col justify-between transition-colors"
                    >
                      <div>
                        <div className="relative aspect-[4/3] bg-[#EAE5DC] overflow-hidden group">
                          <CuratedImage
                            src={currentPhoto}
                            alt={rental.title}
                            containerClassName="w-full h-full"
                            className="group-hover:scale-105 transition-transform duration-500 ease-out"
                          />

                          {imgs.length > 1 && (
                            <div className="absolute inset-x-3 top-1/2 -translate-y-1/2 flex items-center justify-between opacity-0 group-hover:opacity-100 transition-opacity">
                              <button
                                type="button"
                                onClick={e => handleCycleRentalPhoto(e, rental, -1)}
                                aria-label="Previous rental photo"
                                className="w-8 h-8 rounded-lg bg-white/95 text-[#1C1815] border border-[#E4DFD5] flex items-center justify-center shadow-xs hover:bg-white cursor-pointer"
                              >
                                <ChevronLeft className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={e => handleCycleRentalPhoto(e, rental, 1)}
                                aria-label="Next rental photo"
                                className="w-8 h-8 rounded-lg bg-white/95 text-[#1C1815] border border-[#E4DFD5] flex items-center justify-center shadow-xs hover:bg-white cursor-pointer"
                              >
                                <ChevronRight className="w-4 h-4" />
                              </button>
                            </div>
                          )}
                        </div>

                        <div className="p-5 sm:p-6">
                          <div className="text-sm font-medium text-[#B56A45]">
                            {rental.neighborhoodArea}
                          </div>

                          <h3 className="text-lg font-semibold text-[#1C1815] mt-1">
                            {rental.title}
                          </h3>

                          <p className="text-sm text-[#6B6259] mt-2 leading-relaxed line-clamp-2">
                            {rental.summary}
                          </p>
                        </div>
                      </div>

                      <div className="px-5 sm:px-6 py-4 border-t border-[#E4DFD5] bg-[#FAF8F5]/60 flex items-center justify-between gap-3">
                        <div className="tabular-nums">
                          <span className="text-lg font-semibold text-[#1C1815]">
                            {formatPrice(rental.monthlyRentUSD)}
                          </span>
                          <span className="text-xs text-[#6B6259] ml-1">/ month</span>
                        </div>

                        <button
                          type="button"
                          onClick={() => setActiveRentalDrawer(rental)}
                          className="px-4 py-2 rounded-lg bg-[#1C1815] hover:bg-[#332C26] text-[#FAF8F5] text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
                        >
                          Book viewing
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>

              {filteredRentals.length > RENTALS_PER_PAGE && (
                <div className="mt-8 pt-6 border-t border-[#DFD8CB] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="text-sm text-[#6B6259] tabular-nums">
                    {showAllRentals
                      ? `Showing all ${filteredRentals.length} rental properties`
                      : `Showing ${safeRentalPage * RENTALS_PER_PAGE + 1}–${Math.min(
                          (safeRentalPage + 1) * RENTALS_PER_PAGE,
                          filteredRentals.length
                        )} of ${filteredRentals.length} rental properties`}
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    {!showAllRentals && (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setRentalPage(p => Math.max(0, p - 1))}
                          disabled={safeRentalPage === 0}
                          aria-label="Previous rental homes"
                          className="w-9 h-9 rounded-lg bg-white border border-[#E4DFD5] text-[#1C1815] flex items-center justify-center hover:border-[#1C1815] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                        >
                          <ChevronLeft className="w-4 h-4" />
                        </button>
                        <span className="px-2.5 text-xs font-medium text-[#6B6259] tabular-nums">
                          {safeRentalPage + 1} / {totalRentalPages}
                        </span>
                        <button
                          type="button"
                          onClick={() => setRentalPage(p => Math.min(totalRentalPages - 1, p + 1))}
                          disabled={safeRentalPage >= totalRentalPages - 1}
                          aria-label="Next rental homes"
                          className="w-9 h-9 rounded-lg bg-white border border-[#E4DFD5] text-[#1C1815] flex items-center justify-center hover:border-[#1C1815] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                        >
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => setShowAllRentals(prev => !prev)}
                      className="px-4 py-2 rounded-lg bg-white border border-[#E4DFD5] hover:border-[#1C1815] text-xs font-medium text-[#1C1815] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      {showAllRentals
                        ? 'Show 3 per row'
                        : `Expand all ${filteredRentals.length} homes`}
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {/* ================================================================== */}
      {/* OUR STANDARDS SUBSECTION: WARM LIMESTONE + STONE CHECKLIST DOSSIER */}
      {/* ================================================================== */}
      <section
        id="standards"
        className="w-full bg-[#FAF8F5] py-16 sm:py-24 px-5 sm:px-10 lg:px-20 overflow-x-clip"
      >
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Left 5 Cols: Numbered Operational Baselines */}
          <div className="lg:col-span-5 space-y-6">
            <div className="standards-header">
              <h2 className="font-serif text-3xl sm:text-4xl text-[#1C1815] font-normal">
                Our standards
              </h2>
              <p className="text-sm sm:text-base text-[#6B6259] mt-2 leading-relaxed">
                Before any short stay or rental home goes live, our local team visits in person and verifies four practical essentials.
              </p>
            </div>

            <div className="divide-y divide-[#E4DFD5] border-y border-[#E4DFD5]">
              <div className="py-4.5 flex items-baseline gap-4">
                <span className="standards-num font-serif text-xl text-[#B56A45] tabular-nums shrink-0">01</span>
                <div className="standards-row-copy">
                  <h3 className="text-base font-semibold text-[#1C1815]">Quiet bedrooms</h3>
                  <p className="text-sm text-[#6B6259] mt-0.5 leading-relaxed">
                    Sealed double-glazed windows, solid bedroom doors, and quiet air conditioning.
                  </p>
                </div>
              </div>

              <div className="py-4.5 flex items-baseline gap-4">
                <span className="standards-num font-serif text-xl text-[#B56A45] tabular-nums shrink-0">02</span>
                <div className="standards-row-copy">
                  <h3 className="text-base font-semibold text-[#1C1815]">Dedicated fiber and solar backup</h3>
                  <p className="text-sm text-[#6B6259] mt-0.5 leading-relaxed">
                    Private fiber broadband wired to automatic inverters where grid power cuts out.
                  </p>
                </div>
              </div>

              <div className="py-4.5 flex items-baseline gap-4">
                <span className="standards-num font-serif text-xl text-[#B56A45] tabular-nums shrink-0">03</span>
                <div className="standards-row-copy">
                  <h3 className="text-base font-semibold text-[#1C1815]">Keypad arrival and direct leases</h3>
                  <p className="text-sm text-[#6B6259] mt-0.5 leading-relaxed">
                    Self check-in codes sent 24 hours ahead on short stays, and direct leases with zero broker markups.
                  </p>
                </div>
              </div>

              <div className="py-4.5 flex items-baseline gap-4">
                <span className="standards-num font-serif text-xl text-[#B56A45] tabular-nums shrink-0">04</span>
                <div className="standards-row-copy">
                  <h3 className="text-base font-semibold text-[#1C1815]">On-call maintenance</h3>
                  <p className="text-sm text-[#6B6259] mt-0.5 leading-relaxed">
                    Local technicians handle plumbing, cooling, and internet repairs directly.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right 7 Cols: Stone-Toned Inspection Dossier */}
          <div className="standards-dossier lg:col-span-7 bg-[#F1EDE5] border border-[#DFD8CB] rounded-xl p-5 sm:p-8">
            <div className="mb-6">
              <h3 className="font-serif text-2xl text-[#1C1815] font-normal">
                In-person inspection checklist
              </h3>
              <p className="text-sm text-[#6B6259] mt-1">
                Select a category to see what our coordinators test inside each unit.
              </p>
            </div>

            <div className="flex flex-wrap gap-2 pb-6 border-b border-[#DFD8CB]">
              {(Object.keys(INSPECTION_AUDITS) as StandardTab[]).map(tabKey => {
                const active = activeStandardTab === tabKey;
                return (
                  <button
                    key={tabKey}
                    type="button"
                    onClick={() => setActiveStandardTab(tabKey)}
                    className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[#1C1815] text-[#FAF8F5]'
                        : 'bg-white/90 text-[#6B6259] border border-[#DFD8CB] hover:text-[#1C1815] hover:bg-white'
                    }`}
                  >
                    {INSPECTION_AUDITS[tabKey].label}
                  </button>
                );
              })}
            </div>

            <div ref={standardsPanelRef} className="pt-6">
              <h4 className="text-lg font-semibold text-[#1C1815]">{activeAudit.title}</h4>
              <p className="text-sm text-[#6B6259] mt-1.5 mb-5 leading-relaxed">{activeAudit.desc}</p>

              <div className="grid grid-cols-1 gap-2.5">
                {activeAudit.checks.map(check => (
                  <div
                    key={check}
                    className="standards-check-row flex items-start gap-3 text-sm text-[#1C1815] bg-white/80 border border-[#E4DFD5] rounded-lg px-4 py-3"
                  >
                    <CheckCircle className="w-4 h-4 text-[#2D5A46] shrink-0 mt-0.5" />
                    <span>{check}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================== */}
      {/* GUEST & RESIDENT FEEDBACK: UNBOXED CRISP WHITE EDITORIAL COLUMNS   */}
      {/* ================================================================== */}
      <section
        id="reviews"
        className="w-full bg-white border-y border-[#E4DFD5] py-16 sm:py-24 px-5 sm:px-10 lg:px-20 overflow-x-clip"
      >
        <div className="max-w-7xl mx-auto">
          <div className="reviews-header flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8">
            <h2 className="font-serif text-3xl sm:text-4xl text-[#1C1815] font-normal max-w-xl">
              Feedback from guests and tenants
            </h2>
            <p className="text-sm text-[#6B6259] max-w-sm">
              Notes shared after week-long work trips and multi-month residential leases.
            </p>
          </div>
          <div className="reviews-rule-draw h-px w-full bg-[#E4DFD5]" />

          <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#E4DFD5]">
            {testimonials.map((t, idx) => (
              <blockquote
                key={idx}
                className="py-8 md:py-10 md:px-8 first:md:pl-0 last:md:pr-0 flex flex-col justify-between gap-8"
              >
                <p className="review-quote-text font-serif text-lg sm:text-xl text-[#1C1815] leading-relaxed font-normal">
                  “{t.quote}”
                </p>

                <footer className="review-quote-author">
                  <div className="text-sm font-semibold text-[#1C1815]">{t.author}</div>
                  <div className="text-xs text-[#6B6259] mt-0.5">
                    {t.role} · {t.stay}
                  </div>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================== */}
      {/* COMMON QUESTIONS: ASYMMETRIC SPLIT + BORDERLESS HAIRLINE ACCORDION */}
      {/* ================================================================== */}
      <section
        id="faq"
        className="w-full bg-[#FAF8F5] py-16 sm:py-24 px-5 sm:px-10 lg:px-20 overflow-x-clip"
      >
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          <div className="faq-intro-col lg:col-span-4 lg:sticky lg:top-28 space-y-4">
            <h2 className="font-serif text-3xl sm:text-4xl text-[#1C1815] font-normal">
              Common questions
            </h2>
            <p className="text-sm sm:text-base text-[#6B6259] leading-relaxed">
              Practical answers on short stays, long-term viewings, deposits, and backup power.
            </p>
            <button
              type="button"
              onClick={() => navigate('/support')}
              className="inline-flex items-center gap-2 text-sm font-medium text-[#1C1815] hover:text-[#B56A45] transition-colors group cursor-pointer pt-1"
            >
              <span>Visit guest support</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>

          <div className="lg:col-span-8 border-t border-[#E4DFD5] divide-y divide-[#E4DFD5]">
            {homeFaqs.map((faq, idx) => {
              const isOpen = expandedFaq === idx;
              return (
                <div key={idx} className="faq-row-item">
                  <button
                    type="button"
                    onClick={() => setExpandedFaq(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="w-full py-6 text-left flex items-center justify-between gap-4 text-base sm:text-lg font-medium text-[#1C1815] hover:text-[#B56A45] transition-colors cursor-pointer"
                  >
                    <span className="leading-snug pr-3">{faq.q}</span>
                    <span className="w-8 h-8 rounded-full bg-[#F1EDE5] text-[#6B6259] shrink-0 flex items-center justify-center transition-colors">
                      <ChevronDown
                        className={`w-4 h-4 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}
                      />
                    </span>
                  </button>

                  <div className="accordion-panel" data-open={isOpen}>
                    <div className="accordion-inner">
                      <div className="pb-6 pr-8 text-sm sm:text-base text-[#6B6259] leading-relaxed max-w-2xl">
                        <p>{faq.a}</p>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};
