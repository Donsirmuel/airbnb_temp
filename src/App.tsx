import React, { useRef, useLayoutEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { BookingProvider, useBooking } from './context/BookingContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { ToastContainer } from './components/ToastContainer';
import { HomePage } from './pages/HomePage';
import { ResidencesPage } from './pages/ResidencesPage';
import { PropertyDetailsPage } from './pages/PropertyDetailsPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { SupportPage } from './pages/SupportPage';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

const AppRouter: React.FC = () => {
  const { currentRoute } = useBooking();
  const pageContainerRef = useRef<HTMLDivElement>(null);
  const isInitialMountRef = useRef(true);

  // Route Entrance Transition Lifecycle with instant top-of-page reset
  useLayoutEffect(() => {
    if (typeof window !== 'undefined' && currentRoute !== '/experience') {
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
      window.scrollTo(0, 0);
    }

    const container = pageContainerRef.current;
    if (!container) return;

    // On initial load/reload, keep wrapper at opacity 1 so hero motion design plays unobscured from frame 0
    if (isInitialMountRef.current) {
      isInitialMountRef.current = false;
      gsap.set(container, { clearProps: 'all' });
      ScrollTrigger.refresh();
      return;
    }

    // Kill any active in-flight tweens on the container before starting route transition
    gsap.killTweensOf(container);

    // Pure fade entrance on subsequent route transitions
    const entranceTween = gsap.fromTo(
      container,
      { opacity: 0 },
      {
        opacity: 1,
        duration: 0.32,
        ease: 'power2.out',
        clearProps: 'all',
        onComplete: () => {
          if (currentRoute !== '/experience') {
            window.scrollTo(0, 0);
          }
          ScrollTrigger.refresh();
        },
      }
    );

    return () => {
      entranceTween.kill();
      gsap.killTweensOf(container);
    };
  }, [currentRoute]);

  const renderCurrentPage = () => {
    if (currentRoute === '/' || currentRoute === '' || currentRoute === '/experience') {
      return <HomePage />;
    }
    if (currentRoute === '/residences') {
      return <ResidencesPage />;
    }
    if (currentRoute.startsWith('/residences/')) {
      const slug = currentRoute.replace('/residences/', '').split('/')[0];
      return <PropertyDetailsPage slug={slug} />;
    }
    if (currentRoute.startsWith('/property/')) {
      const slug = currentRoute.replace('/property/', '').split('/')[0];
      return <PropertyDetailsPage slug={slug} />;
    }
    if (currentRoute.startsWith('/book/')) {
      const slug = currentRoute.replace('/book/', '').split('/')[0];
      return <CheckoutPage slug={slug} />;
    }
    if (currentRoute === '/checkout' || currentRoute.startsWith('/checkout/')) {
      return <CheckoutPage />;
    }
    if (currentRoute === '/support') {
      return <SupportPage />;
    }
    return <HomePage />;
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5] text-[#1C1815]">
      {/* Editorial Non-Sticky Navbar */}
      <Navbar />

      {/* Main Page Stage with Exact ID: #page-content-wrapper */}
      <main
        id="page-content-wrapper"
        ref={pageContainerRef}
        className="flex-1 w-full"
      >
        {renderCurrentPage()}
      </main>

      {/* Persistent Global Footer */}
      <Footer />

      {/* Global Notification Toast Container */}
      <ToastContainer />
    </div>
  );
};

export default function App() {
  return (
    <BookingProvider>
      <AppRouter />
    </BookingProvider>
  );
}
