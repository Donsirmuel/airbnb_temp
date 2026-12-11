import React, { useState } from 'react';
import {
  CaretRight as ChevronRight,
  ShieldCheck,
  CheckCircle as CheckCircle2,
  CreditCard,
  Buildings as Building,
  Coins,
  Clock,
  User,
  EnvelopeSimple as Mail,
  Phone,
  CalendarBlank as CalendarIcon,
  Users,
  Check,
  Printer,
} from '@phosphor-icons/react';
import { useBooking, ADDON_PRICING_USD } from '../context/BookingContext';
import { PROPERTIES } from '../data/properties';
import { Property, BookingAddOns, BookingConfirmation } from '../types';
import { CuratedImage } from '../components/CuratedImage';
import { useScrollAnimation, gsap } from '../hooks/useScrollAnimation';

interface CheckoutPageProps {
  slug?: string;
}

export const CheckoutPage: React.FC<CheckoutPageProps> = ({ slug: propSlug }) => {
  const {
    currentRoute,
    navigate,
    searchParams,
    guestInfo,
    updateGuestInfo,
    bookingAddOns,
    toggleAddOn,
    formatPrice,
    getPricingBreakdown,
    confirmedBooking,
    setConfirmedBooking,
    showToast,
  } = useBooking();

  const [isProcessing, setIsProcessing] = useState(false);
  const [formErrors, setFormErrors] = useState<{ fullName?: string; email?: string; phone?: string }>({});

  const activeSlug = propSlug || currentRoute.replace('/book/', '').split('/')[0] || 'the-oakwood-loft-lagos';
  const property: Property = PROPERTIES.find(p => p.slug === activeSlug || p.id === activeSlug) || PROPERTIES[0];

  const pricing = getPricingBreakdown(property);

  useScrollAnimation(() => {
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const cards = document.querySelectorAll('.checkout-reveal-card');
    if (cards.length > 0) {
      gsap.fromTo(
        cards,
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.55, stagger: 0.08, ease: 'power3.out', clearProps: 'transform' }
      );
    }
  }, [activeSlug, confirmedBooking]);

  const validateForm = () => {
    const errors: { fullName?: string; email?: string; phone?: string } = {};
    if (!guestInfo.fullName.trim()) errors.fullName = 'Please enter your full name.';
    if (!guestInfo.email.trim() || !guestInfo.email.includes('@')) errors.email = 'Please enter a valid email address.';
    if (!guestInfo.phone.trim()) errors.phone = 'Please enter a phone number so we can send your arrival directions and door code.';
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleConfirmReservation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) {
      document.getElementById('guest-form-section')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }

    setIsProcessing(true);
    setTimeout(() => {
      const ref = `NH-${Math.floor(1000 + Math.random() * 9000)}-${property.city.substring(0, 3).toUpperCase()}`;
      const confirmation: BookingConfirmation = {
        bookingRef: ref,
        property,
        checkIn: searchParams.checkIn,
        checkOut: searchParams.checkOut,
        nights: pricing.nights,
        guests: searchParams.guests,
        guestInfo: { ...guestInfo },
        addOns: { ...bookingAddOns },
        pricingBreakdown: { ...pricing },
        createdAt: new Date().toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        }),
      };
      setConfirmedBooking(confirmation);
      setIsProcessing(false);
      showToast({
        title: 'Booking confirmed',
        message: `Reference ${ref}. Confirmation details sent to ${guestInfo.email}.`,
        type: 'success',
        duration: 6500,
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 900);
  };

  const handleToggleAddOn = (key: keyof BookingAddOns) => {
    const willEnable = !bookingAddOns[key];
    toggleAddOn(key);
    showToast({
      title: willEnable ? 'Extra added' : 'Extra removed',
      message: `${ADDON_PRICING_USD[key].title} ${willEnable ? 'added to' : 'removed from'} your booking.`,
      type: 'info',
      duration: 3200,
    });
  };

  if (confirmedBooking && confirmedBooking.property.id === property.id) {
    return (
      <div className="w-full pt-12 sm:pt-16 pb-24 px-6 sm:px-12 lg:px-20 max-w-4xl mx-auto">
        <div className="bg-white border border-[#E4DFD5] rounded-xl p-8 sm:p-12 shadow-sm">
          <div className="w-12 h-12 rounded-full bg-[#E9F2ED] border border-[#C6DFD1] flex items-center justify-center text-[#2D5A46] mb-6 mx-auto">
            <CheckCircle2 className="w-6 h-6" />
          </div>

          <div className="text-center mb-8">
            <span className="text-xs font-medium text-[#2D5A46] block mb-2">
              Booking confirmed
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl text-[#1C1815] font-normal">
              You are booked for {confirmedBooking.property.title}
            </h1>
            <p className="text-sm text-[#6B6259] mt-2">
              Booking reference: <strong className="text-[#1C1815]">{confirmedBooking.bookingRef}</strong>
            </p>
          </div>

          <div className="bg-[#FAF8F5] border border-[#E4DFD5] rounded-xl p-6 mb-8 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-4 border-b border-[#E4DFD5] text-sm">
              <div>
                <span className="text-xs text-[#6B6259] block">Lead guest</span>
                <span className="font-medium text-[#1C1815]">{confirmedBooking.guestInfo.fullName}</span>
                <span className="text-xs text-[#6B6259] block">{confirmedBooking.guestInfo.email}</span>
              </div>
              <div>
                <span className="text-xs text-[#6B6259] block">Dates</span>
                <span className="font-medium text-[#1C1815] tabular-nums">
                  {confirmedBooking.checkIn} to {confirmedBooking.checkOut} ({confirmedBooking.nights} nights)
                </span>
                <span className="text-xs text-[#6B6259] block">
                  {confirmedBooking.guests} {confirmedBooking.guests === 1 ? 'guest' : 'guests'}
                </span>
              </div>
            </div>

            <div className="flex items-baseline justify-between pt-2 tabular-nums">
              <div>
                <span className="text-sm text-[#6B6259]">Total paid ({confirmedBooking.pricingBreakdown.currency})</span>
                <span className="text-xs text-[#2D5A46] block">
                  Paid via {guestInfo.paymentMethod.toUpperCase()}
                </span>
              </div>
              <span className="text-2xl sm:text-3xl text-[#1C1815] font-semibold">
                {formatPrice(confirmedBooking.pricingBreakdown.grandTotal)}
              </span>
            </div>
          </div>

          <div className="p-6 rounded-xl bg-[#F1EDE5] border border-[#E4DFD5] mb-8 space-y-2.5">
            <h4 className="text-sm font-semibold text-[#1C1815] flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#B56A45]" />
              <span>What happens next</span>
            </h4>
            <p className="text-sm text-[#6B6259] leading-relaxed">
              1. We sent a copy of your confirmation and tax invoice to <strong>{confirmedBooking.guestInfo.email}</strong>.
            </p>
            <p className="text-sm text-[#6B6259] leading-relaxed">
              2. Your 6-digit door code and house directions will arrive 24 hours before check-in ({property.checkInTime}).
            </p>
            <p className="text-sm text-[#6B6259] leading-relaxed">
              3. Message our local WhatsApp desk anytime at <strong>+234 812 345 6789</strong> if your plans change.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={() => window.print()}
              className="w-full sm:w-auto px-6 py-3 rounded-lg bg-[#FAF8F5] hover:bg-[#F1EDE5] border border-[#E4DFD5] text-sm text-[#1C1815] font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Print receipt</span>
            </button>
            <button
              onClick={() => {
                setConfirmedBooking(null);
                navigate('/residences');
              }}
              className="w-full sm:w-auto px-6 py-3 rounded-lg bg-[#1C1815] hover:bg-[#332C26] text-[#FAF8F5] text-sm font-medium transition-colors cursor-pointer"
            >
              Browse other homes
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full pt-12 sm:pt-16 pb-20 px-6 sm:px-12 lg:px-20 max-w-7xl mx-auto">
      <div className="flex items-center gap-2 text-xs text-[#6B6259] mb-6">
        <button onClick={() => navigate('/residences')} className="hover:text-[#1C1815] transition-colors cursor-pointer">
          Short stays
        </button>
        <ChevronRight className="w-3 h-3 text-[#6B6259]/60" />
        <button onClick={() => navigate(`/residences/${property.slug}`)} className="hover:text-[#1C1815] transition-colors cursor-pointer">
          {property.title}
        </button>
        <ChevronRight className="w-3 h-3 text-[#6B6259]/60" />
        <span className="text-[#1C1815] font-medium">Checkout</span>
      </div>

      <div className="mb-8">
        <h1 className="font-serif text-3xl sm:text-5xl text-[#1C1815] font-normal">Confirm your reservation</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        <div className="lg:col-span-7 space-y-8">
          <div id="guest-form-section" className="checkout-reveal-card p-6 sm:p-8 rounded-xl bg-white border border-[#E4DFD5]">
            <div className="flex items-center gap-3 pb-5 border-b border-[#E4DFD5] mb-6">
              <span className="w-7 h-7 rounded-lg bg-[#F1EDE5] border border-[#E4DFD5] flex items-center justify-center text-xs font-semibold text-[#1C1815]">
                1
              </span>
              <h3 className="text-lg font-semibold text-[#1C1815]">Your details</h3>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-xs font-medium text-[#6B6259] block mb-1">
                  Full name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-[#6B6259] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={guestInfo.fullName}
                    onChange={e => updateGuestInfo('fullName', e.target.value)}
                    placeholder="Amara Okafor"
                    className="w-full bg-[#FAF8F5] border border-[#E4DFD5] rounded-lg py-2.5 pl-10 pr-4 text-sm text-[#1C1815] focus:outline-none focus:border-[#1C1815]"
                  />
                </div>
                {formErrors.fullName && <p className="text-xs text-red-700 mt-1">{formErrors.fullName}</p>}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-medium text-[#6B6259] block mb-1">
                    Email address
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[#6B6259] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      value={guestInfo.email}
                      onChange={e => updateGuestInfo('email', e.target.value)}
                      placeholder="name@company.com"
                      className="w-full bg-[#FAF8F5] border border-[#E4DFD5] rounded-lg py-2.5 pl-10 pr-4 text-sm text-[#1C1815] focus:outline-none focus:border-[#1C1815]"
                    />
                  </div>
                  {formErrors.email && <p className="text-xs text-red-700 mt-1">{formErrors.email}</p>}
                </div>

                <div>
                  <label className="text-xs font-medium text-[#6B6259] block mb-1">
                    Phone number (for door code)
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-[#6B6259] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="tel"
                      value={guestInfo.phone}
                      onChange={e => updateGuestInfo('phone', e.target.value)}
                      placeholder="+234 800 000 0000"
                      className="w-full bg-[#FAF8F5] border border-[#E4DFD5] rounded-lg py-2.5 pl-10 pr-4 text-sm text-[#1C1815] focus:outline-none focus:border-[#1C1815]"
                    />
                  </div>
                  {formErrors.phone && <p className="text-xs text-red-700 mt-1">{formErrors.phone}</p>}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-medium text-[#6B6259] block mb-1">
                    Estimated arrival time
                  </label>
                  <select
                    value={guestInfo.arrivalTime}
                    onChange={e => updateGuestInfo('arrivalTime', e.target.value)}
                    className="w-full bg-[#FAF8F5] border border-[#E4DFD5] rounded-lg py-2.5 px-3 text-sm text-[#1C1815] focus:outline-none focus:border-[#1C1815] cursor-pointer"
                  >
                    <option value="15:00">3:00 PM (Standard check-in)</option>
                    <option value="16:00">4:00 PM to 6:00 PM</option>
                    <option value="19:00">7:00 PM to 9:00 PM</option>
                    <option value="22:00">10:00 PM or later</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-medium text-[#6B6259] block mb-1">
                    Flight or train number (optional)
                  </label>
                  <input
                    type="text"
                    value={guestInfo.flightNumber}
                    onChange={e => updateGuestInfo('flightNumber', e.target.value)}
                    placeholder="BA 075"
                    className="w-full bg-[#FAF8F5] border border-[#E4DFD5] rounded-lg py-2.5 px-3 text-sm text-[#1C1815] focus:outline-none focus:border-[#1C1815]"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-medium text-[#6B6259] block mb-1">
                  Special requests or notes (optional)
                </label>
                <textarea
                  rows={2}
                  value={guestInfo.specialRequests}
                  onChange={e => updateGuestInfo('specialRequests', e.target.value)}
                  placeholder="Bed preferences, arrival notes, or questions..."
                  className="w-full bg-[#FAF8F5] border border-[#E4DFD5] rounded-lg p-3 text-sm text-[#1C1815] focus:outline-none focus:border-[#1C1815]"
                />
              </div>
            </div>
          </div>

          <div className="checkout-reveal-card p-6 sm:p-8 rounded-xl bg-white border border-[#E4DFD5]">
            <div className="flex items-center gap-3 pb-5 border-b border-[#E4DFD5] mb-6">
              <span className="w-7 h-7 rounded-lg bg-[#F1EDE5] border border-[#E4DFD5] flex items-center justify-center text-xs font-semibold text-[#1C1815]">
                2
              </span>
              <div>
                <h3 className="text-lg font-semibold text-[#1C1815]">Optional extras</h3>
                <p className="text-xs text-[#6B6259]">Services you can add to your stay</p>
              </div>
            </div>

            <div className="space-y-3">
              {(Object.keys(ADDON_PRICING_USD) as Array<keyof BookingAddOns>).map(key => {
                const item = ADDON_PRICING_USD[key];
                const active = bookingAddOns[key];
                return (
                  <div
                    key={key}
                    onClick={() => handleToggleAddOn(key)}
                    className={`p-4 rounded-lg border cursor-pointer transition-colors flex items-start justify-between gap-4 ${
                      active
                        ? 'bg-[#F1EDE5] border-[#1C1815]'
                        : 'bg-[#FAF8F5] border-[#E4DFD5] hover:border-[#C5BDB0]'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className={`w-5 h-5 rounded border mt-0.5 flex items-center justify-center transition-colors ${
                          active ? 'bg-[#1C1815] border-[#1C1815]' : 'border-[#C5BDB0] bg-white'
                        }`}
                      >
                        {active && <Check className="w-3.5 h-3.5 text-white" />}
                      </div>
                      <div>
                        <h4 className="text-sm font-semibold text-[#1C1815]">{item.title}</h4>
                        <p className="text-xs text-[#6B6259] mt-0.5 leading-relaxed">{item.desc}</p>
                      </div>
                    </div>

                    <div className="text-right shrink-0 tabular-nums">
                      <span className="text-sm font-semibold text-[#1C1815]">
                        +{formatPrice(item.price)}
                      </span>
                      <span className="text-xs text-[#6B6259] block">
                        {item.type === 'per_night' ? '/ night' : '/ stay'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="checkout-reveal-card p-6 sm:p-8 rounded-xl bg-white border border-[#E4DFD5]">
            <div className="flex items-center gap-3 pb-5 border-b border-[#E4DFD5] mb-6">
              <span className="w-7 h-7 rounded-lg bg-[#F1EDE5] border border-[#E4DFD5] flex items-center justify-center text-xs font-semibold text-[#1C1815]">
                3
              </span>
              <h3 className="text-lg font-semibold text-[#1C1815]">Payment method</h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
              <button
                type="button"
                onClick={() => updateGuestInfo('paymentMethod', 'card')}
                className={`p-4 rounded-lg border text-left transition-colors cursor-pointer ${
                  guestInfo.paymentMethod === 'card'
                    ? 'bg-[#F1EDE5] border-[#1C1815] text-[#1C1815]'
                    : 'bg-[#FAF8F5] border-[#E4DFD5] text-[#6B6259] hover:text-[#1C1815]'
                }`}
              >
                <CreditCard className="w-5 h-5 mb-2 text-[#1C1815]" />
                <span className="text-sm font-medium block">Card</span>
                <span className="text-xs opacity-80">Visa, Mastercard, Verve</span>
              </button>

              <button
                type="button"
                onClick={() => updateGuestInfo('paymentMethod', 'transfer')}
                className={`p-4 rounded-lg border text-left transition-colors cursor-pointer ${
                  guestInfo.paymentMethod === 'transfer'
                    ? 'bg-[#F1EDE5] border-[#1C1815] text-[#1C1815]'
                    : 'bg-[#FAF8F5] border-[#E4DFD5] text-[#6B6259] hover:text-[#1C1815]'
                }`}
              >
                <Building className="w-5 h-5 mb-2 text-[#1C1815]" />
                <span className="text-sm font-medium block">Bank transfer</span>
                <span className="text-xs opacity-80">USD, EUR, GBP, NGN</span>
              </button>

              <button
                type="button"
                onClick={() => updateGuestInfo('paymentMethod', 'crypto')}
                className={`p-4 rounded-lg border text-left transition-colors cursor-pointer ${
                  guestInfo.paymentMethod === 'crypto'
                    ? 'bg-[#F1EDE5] border-[#1C1815] text-[#1C1815]'
                    : 'bg-[#FAF8F5] border-[#E4DFD5] text-[#6B6259] hover:text-[#1C1815]'
                }`}
              >
                <Coins className="w-5 h-5 mb-2 text-[#1C1815]" />
                <span className="text-sm font-medium block">Crypto</span>
                <span className="text-xs opacity-80">USDC / USDT</span>
              </button>
            </div>

            <div className="p-4 rounded-lg bg-[#FAF8F5] border border-[#E4DFD5] text-xs text-[#6B6259] flex items-center gap-3">
              <ShieldCheck className="w-5 h-5 text-[#2D5A46] shrink-0" />
              <span>
                Payments are processed over an encrypted connection. Free cancellation up to 48 hours before check-in.
              </span>
            </div>
          </div>
        </div>

        {/* Right 5-Col Summary */}
        <div className="checkout-reveal-card lg:col-span-5 sticky top-24">
          <div className="bg-white border border-[#E4DFD5] rounded-xl p-6 sm:p-8 shadow-sm">
            <h3 className="text-sm font-semibold text-[#1C1815] mb-4">Booking summary</h3>

            <div className="flex items-start gap-4 pb-6 border-b border-[#E4DFD5]">
              <CuratedImage
                src={property.heroImage}
                alt={property.title}
                containerClassName="w-20 h-20 rounded-lg shrink-0 border border-[#E4DFD5]"
              />
              <div>
                <span className="text-xs font-medium text-[#2D5A46]">
                  {property.city}, {property.country}
                </span>
                <h4 className="text-base font-semibold text-[#1C1815] leading-snug">{property.title}</h4>
                <p className="text-xs text-[#6B6259] mt-0.5 tabular-nums">
                  {property.scaleSqFt} sq ft · {property.bedrooms} {property.bedrooms === 1 ? 'bed' : 'beds'} · Tested fiber
                </p>
              </div>
            </div>

            <div className="py-4 border-b border-[#E4DFD5] space-y-2 text-sm tabular-nums">
              <div className="flex items-center justify-between text-[#6B6259]">
                <span className="flex items-center gap-1.5">
                  <CalendarIcon className="w-4 h-4" />
                  <span>Dates</span>
                </span>
                <span className="text-[#1C1815]">
                  {searchParams.checkIn} to {searchParams.checkOut}
                </span>
              </div>

              <div className="flex items-center justify-between text-[#6B6259]">
                <span className="flex items-center gap-1.5">
                  <Clock className="w-4 h-4" />
                  <span>Duration</span>
                </span>
                <span className="text-[#1C1815]">{pricing.nights} nights</span>
              </div>

              <div className="flex items-center justify-between text-[#6B6259]">
                <span className="flex items-center gap-1.5">
                  <Users className="w-4 h-4" />
                  <span>Guests</span>
                </span>
                <span className="text-[#1C1815]">
                  {searchParams.guests} {searchParams.guests === 1 ? 'guest' : 'guests'}
                </span>
              </div>
            </div>

            <div className="py-4 border-b border-[#E4DFD5] space-y-2.5 text-sm tabular-nums">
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

              {pricing.addOnsTotal > 0 && (
                <div className="flex items-center justify-between text-[#2D5A46]">
                  <span>Selected extras</span>
                  <span>+{formatPrice(pricing.addOnsTotal)}</span>
                </div>
              )}

              <div className="flex items-center justify-between text-[#6B6259]">
                <span>Taxes and local fees</span>
                <span className="text-[#1C1815]">{formatPrice(pricing.taxes)}</span>
              </div>
            </div>

            <div className="pt-4 flex items-baseline justify-between mb-6 tabular-nums">
              <div>
                <span className="text-sm text-[#6B6259] block">Total to pay</span>
                <span className="text-xs text-[#6B6259]">Currency: {pricing.currency}</span>
              </div>
              <span className="text-2xl sm:text-3xl text-[#1C1815] font-semibold">
                {formatPrice(pricing.grandTotal)}
              </span>
            </div>

            <button
              type="button"
              onClick={handleConfirmReservation}
              disabled={isProcessing}
              className="w-full py-3.5 rounded-lg bg-[#1C1815] hover:bg-[#332C26] text-[#FAF8F5] text-sm font-medium transition-colors disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2"
            >
              {isProcessing ? (
                <span>Confirming...</span>
              ) : (
                <>
                  <span>Confirm reservation</span>
                  <ChevronRight className="w-4 h-4" />
                </>
              )}
            </button>

            <p className="text-xs text-[#6B6259] text-center mt-3">
              Free cancellation up to 48 hours before check-in.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
