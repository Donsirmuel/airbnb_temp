import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  MapPin,
  CheckCircle,
  CalendarBlank,
  VideoCamera,
  Buildings,
  ChatCircleDots,
  ShieldCheck,
  WifiHigh,
} from '@phosphor-icons/react';
import gsap from 'gsap';
import { RentalProperty } from '../types';
import { useBooking } from '../context/BookingContext';
import { CuratedImage } from './CuratedImage';

interface RentalInquiryModalProps {
  rental: RentalProperty | null;
  onClose: () => void;
}

type InquiryType = 'in-person' | 'video' | 'terms';

export const RentalInquiryModal: React.FC<RentalInquiryModalProps> = ({ rental, onClose }) => {
  const { formatPrice, getWhatsAppConciergeUrl, showToast } = useBooking();
  const drawerRef = useRef<HTMLDivElement>(null);

  const [inquiryType, setInquiryType] = useState<InquiryType>('in-person');
  const [leaseLength, setLeaseLength] = useState<'6 months' | '12 months' | '24 months'>('12 months');
  const [preferredDate, setPreferredDate] = useState<string>(() => {
    const d = new Date(Date.now() + 4 * 24 * 60 * 60 * 1000);
    return d.toISOString().split('T')[0];
  });
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [errors, setErrors] = useState<{ fullName?: string; email?: string; phone?: string }>({});

  useEffect(() => {
    if (rental) {
      setSubmittedRef(null);
      setErrors({});
      const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      if (!prefersReduced && drawerRef.current) {
        gsap.fromTo(
          drawerRef.current,
          { x: 48, opacity: 0 },
          { x: 0, opacity: 1, duration: 0.35, ease: 'power3.out', clearProps: 'transform' }
        );
      }
    }
  }, [rental]);

  if (!rental) return null;

  const inquiryLabelMap: Record<InquiryType, string> = {
    'in-person': 'In-person viewing',
    video: 'Live video walkthrough',
    terms: 'Request lease terms',
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: { fullName?: string; email?: string; phone?: string } = {};
    if (!fullName.trim()) nextErrors.fullName = 'Please enter your name.';
    if (!email.trim() || !email.includes('@')) nextErrors.email = 'Please enter a valid email address.';
    if (!phone.trim()) nextErrors.phone = 'Please enter a phone or WhatsApp number.';

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const ref = `NH-LEASE-${Math.floor(1000 + Math.random() * 9000)}`;
    setSubmittedRef(ref);
    showToast({
      title: 'Viewing request sent',
      message: `Reference ${ref} logged for ${rental.title} in ${rental.city}.`,
      type: 'success',
    });
  };

  const whatsappText = `Hello Near Home team, I would like to schedule a ${inquiryLabelMap[inquiryType].toLowerCase()} for ${rental.title} (${rental.neighborhoodArea}) for a ${leaseLength} lease starting around ${preferredDate}.`;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#1C1815]/50 backdrop-blur-sm animate-fadeIn"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="rental-modal-title"
    >
      <div
        ref={drawerRef}
        className="relative w-full max-w-xl h-full bg-[#FAF8F5] border-l border-[#E4DFD5] shadow-2xl overflow-y-auto flex flex-col justify-between"
        onClick={e => e.stopPropagation()}
      >
        <div>
          <div className="sticky top-0 z-20 bg-[#FAF8F5]/95 backdrop-blur-md px-6 sm:px-8 py-5 border-b border-[#E4DFD5] flex items-center justify-between gap-4">
            <div className="min-w-0">
              <span className="text-xs font-medium text-[#B56A45] block">
                {rental.city} leasing
              </span>
              <h2 id="rental-modal-title" className="font-serif text-xl sm:text-2xl text-[#1C1815] truncate">
                {rental.title}
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close drawer"
              className="w-9 h-9 rounded-lg bg-white border border-[#E4DFD5] flex items-center justify-center text-[#1C1815] hover:bg-[#1C1815] hover:text-white transition-colors shrink-0 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-6 sm:p-8 space-y-6">
            <div className="bg-white border border-[#E4DFD5] rounded-xl overflow-hidden">
              <div className="grid grid-cols-3 gap-1 h-36 bg-[#EAE5DC]">
                {rental.galleryImages.slice(0, 3).map((img, i) => (
                  <CuratedImage
                    key={i}
                    src={img}
                    alt={`${rental.title} view ${i + 1}`}
                    containerClassName="w-full h-full"
                    priority={i === 0}
                  />
                ))}
              </div>
              <div className="p-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 border-b border-[#E4DFD5]">
                  <div className="flex items-center gap-1.5 text-sm text-[#6B6259]">
                    <MapPin className="w-4 h-4 text-[#B56A45]" />
                    <span>{rental.neighborhoodArea}, {rental.country}</span>
                  </div>
                  <div className="text-right tabular-nums">
                    <span className="text-xl font-semibold text-[#1C1815]">
                      {formatPrice(rental.monthlyRentUSD)}
                    </span>
                    <span className="text-xs text-[#6B6259] ml-1">/ month</span>
                  </div>
                </div>

                <div className="pt-3 grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs text-[#6B6259]">
                  <div>
                    <span className="block mb-0.5">Size and layout</span>
                    <span className="text-sm text-[#1C1815] font-medium tabular-nums">
                      {rental.scaleSqFt.toLocaleString()} sq ft, {rental.bedrooms} bed
                    </span>
                  </div>
                  <div>
                    <span className="block mb-0.5">Furnishing</span>
                    <span className="text-sm text-[#1C1815] font-medium">{rental.furnishedStatus}</span>
                  </div>
                  <div className="col-span-2 sm:col-span-1">
                    <span className="block mb-0.5">Availability</span>
                    <span className="text-sm text-[#2D5A46] font-medium">{rental.availableFrom}</span>
                  </div>
                </div>

                <div className="mt-3 pt-3 border-t border-[#E4DFD5] text-xs text-[#6B6259] space-y-1.5">
                  <div className="flex items-center gap-2">
                    <WifiHigh className="w-4 h-4 text-[#2D5A46] shrink-0" />
                    <span>{rental.fiberSpeedMbps} Mbps fiber, {rental.powerBackup}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-[#B56A45] shrink-0" />
                    <span>{rental.depositTerms}. {rental.utilitiesIncluded}</span>
                  </div>
                </div>
              </div>
            </div>

            {submittedRef ? (
              <div className="bg-white border border-[#C6DFD1] rounded-xl p-6 sm:p-8 text-center space-y-4 animate-fadeIn">
                <div className="w-12 h-12 rounded-full bg-[#E9F2ED] text-[#2D5A46] flex items-center justify-center mx-auto">
                  <CheckCircle className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-xs font-medium text-[#2D5A46]">
                    Request logged ({submittedRef})
                  </span>
                  <h3 className="font-serif text-2xl text-[#1C1815] mt-1">
                    {inquiryLabelMap[inquiryType]} requested
                  </h3>
                  <p className="text-sm text-[#6B6259] mt-2 leading-relaxed max-w-md mx-auto">
                    Our local leasing coordinator in {rental.city} will email <strong>{email}</strong> with viewing slots around <strong>{preferredDate}</strong> and the {leaseLength} lease agreement draft.
                  </p>
                </div>

                <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
                  <a
                    href={getWhatsAppConciergeUrl(whatsappText)}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full sm:w-auto px-5 py-2.5 rounded-lg bg-[#2D5A46] text-white text-sm font-medium inline-flex items-center justify-center gap-2 hover:bg-[#234737] transition-colors"
                  >
                    <ChatCircleDots className="w-4 h-4" />
                    <span>Message on WhatsApp</span>
                  </a>
                  <button
                    type="button"
                    onClick={onClose}
                    className="w-full sm:w-auto px-5 py-2.5 rounded-lg border border-[#E4DFD5] bg-[#FAF8F5] text-sm text-[#1C1815] font-medium hover:border-[#1C1815] transition-colors cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="bg-white border border-[#E4DFD5] rounded-xl p-6 space-y-5">
                <div>
                  <span className="text-xs font-medium text-[#6B6259] block mb-2">
                    What would you like to schedule?
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => setInquiryType('in-person')}
                      className={`px-3 py-2.5 rounded-lg border text-xs font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                        inquiryType === 'in-person'
                          ? 'bg-[#1C1815] text-[#FAF8F5] border-[#1C1815]'
                          : 'bg-[#FAF8F5] text-[#6B6259] border-[#E4DFD5] hover:text-[#1C1815]'
                      }`}
                    >
                      <Buildings className="w-4 h-4" />
                      <span>In-person tour</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setInquiryType('video')}
                      className={`px-3 py-2.5 rounded-lg border text-xs font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                        inquiryType === 'video'
                          ? 'bg-[#1C1815] text-[#FAF8F5] border-[#1C1815]'
                          : 'bg-[#FAF8F5] text-[#6B6259] border-[#E4DFD5] hover:text-[#1C1815]'
                      }`}
                    >
                      <VideoCamera className="w-4 h-4" />
                      <span>Video tour</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setInquiryType('terms')}
                      className={`px-3 py-2.5 rounded-lg border text-xs font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                        inquiryType === 'terms'
                          ? 'bg-[#1C1815] text-[#FAF8F5] border-[#1C1815]'
                          : 'bg-[#FAF8F5] text-[#6B6259] border-[#E4DFD5] hover:text-[#1C1815]'
                      }`}
                    >
                      <CalendarBlank className="w-4 h-4" />
                      <span>Lease terms</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-medium text-[#6B6259] block mb-1">
                      Lease length
                    </label>
                    <select
                      value={leaseLength}
                      onChange={e => setLeaseLength(e.target.value as '6 months' | '12 months' | '24 months')}
                      className="w-full bg-[#FAF8F5] border border-[#E4DFD5] rounded-lg px-3 py-2.5 text-sm text-[#1C1815] focus:outline-none focus:border-[#1C1815] cursor-pointer"
                    >
                      <option value="6 months">6 months</option>
                      <option value="12 months">12 months</option>
                      <option value="24 months">24 months</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-[#6B6259] block mb-1">
                      {inquiryType === 'terms' ? 'Target move-in date' : 'Preferred viewing date'}
                    </label>
                    <input
                      type="date"
                      value={preferredDate}
                      onChange={e => setPreferredDate(e.target.value)}
                      className="w-full bg-[#FAF8F5] border border-[#E4DFD5] rounded-lg px-3 py-2.5 text-sm text-[#1C1815] focus:outline-none focus:border-[#1C1815]"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-medium text-[#6B6259] block mb-1">
                    Full name
                  </label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={e => setFullName(e.target.value)}
                    placeholder="Your full name"
                    className="w-full bg-[#FAF8F5] border border-[#E4DFD5] rounded-lg px-3 py-2.5 text-sm text-[#1C1815] focus:outline-none focus:border-[#1C1815]"
                  />
                  {errors.fullName && <p className="text-xs text-red-700 mt-1">{errors.fullName}</p>}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-medium text-[#6B6259] block mb-1">
                      Email address
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      placeholder="name@company.com"
                      className="w-full bg-[#FAF8F5] border border-[#E4DFD5] rounded-lg px-3 py-2.5 text-sm text-[#1C1815] focus:outline-none focus:border-[#1C1815]"
                    />
                    {errors.email && <p className="text-xs text-red-700 mt-1">{errors.email}</p>}
                  </div>
                  <div>
                    <label className="text-xs font-medium text-[#6B6259] block mb-1">
                      Phone or WhatsApp
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={e => setPhone(e.target.value)}
                      placeholder="+234 800 000 0000"
                      className="w-full bg-[#FAF8F5] border border-[#E4DFD5] rounded-lg px-3 py-2.5 text-sm text-[#1C1815] focus:outline-none focus:border-[#1C1815]"
                    />
                    {errors.phone && <p className="text-xs text-red-700 mt-1">{errors.phone}</p>}
                  </div>
                </div>

                <div>
                  <label className="text-xs font-medium text-[#6B6259] block mb-1">
                    Notes or questions (optional)
                  </label>
                  <textarea
                    rows={2}
                    value={notes}
                    onChange={e => setNotes(e.target.value)}
                    placeholder="Ask about parking, pets, corporate billing, or preferred viewing hours..."
                    className="w-full bg-[#FAF8F5] border border-[#E4DFD5] rounded-lg p-3 text-sm text-[#1C1815] focus:outline-none focus:border-[#1C1815]"
                  />
                </div>

                <div className="pt-1 flex flex-col sm:flex-row gap-3">
                  <button
                    type="submit"
                    className="flex-1 py-3 px-5 rounded-lg bg-[#1C1815] hover:bg-[#332C26] text-[#FAF8F5] text-sm font-medium transition-colors cursor-pointer"
                  >
                    Send viewing request
                  </button>
                  <a
                    href={getWhatsAppConciergeUrl(whatsappText)}
                    target="_blank"
                    rel="noreferrer"
                    className="py-3 px-4 rounded-lg border border-[#E4DFD5] bg-[#FAF8F5] hover:border-[#1C1815] text-sm font-medium text-[#1C1815] inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
                  >
                    <ChatCircleDots className="w-4 h-4 text-[#2D5A46]" />
                    <span>WhatsApp</span>
                  </a>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
