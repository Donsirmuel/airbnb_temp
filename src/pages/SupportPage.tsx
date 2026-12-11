import React, { useState } from 'react';
import {
  ChatCircleDots as MessageSquare,
  EnvelopeSimple as Mail,
  Phone,
  CaretDown as ChevronDown,
  PaperPlaneRight as Send,
  CheckCircle as CheckCircle2,
  Buildings as Building,
} from '@phosphor-icons/react';
import { useBooking } from '../context/BookingContext';
import { useScrollAnimation, gsap } from '../hooks/useScrollAnimation';

export const SupportPage: React.FC = () => {
  const { getWhatsAppConciergeUrl } = useBooking();

  useScrollAnimation(() => {
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const cards = document.querySelectorAll('.support-reveal-item');
    if (cards.length > 0) {
      gsap.fromTo(
        cards,
        { opacity: 0, y: 18 },
        { opacity: 1, y: 0, duration: 0.55, stagger: 0.07, ease: 'power3.out', clearProps: 'transform' }
      );
    }
  }, []);

  const [expandedFaq, setExpandedFaq] = useState<number | null>(0);
  const [inquirySubmitted, setInquirySubmitted] = useState(false);
  const [inquiryForm, setInquiryForm] = useState({
    name: '',
    email: '',
    category: 'booking',
    message: '',
  });

  const faqs = [
    {
      q: 'What if my flight arrives late at night for a short stay?',
      a: 'All short-stay homes have digital keypad locks. We email and text your 6-digit door code 24 hours before check-in so you can walk in at midnight or 3:00 AM without waiting to meet anyone for keys.',
    },
    {
      q: 'How do property viewings and 6–24 month rentals work?',
      a: 'Click any property in the Rentals section to request an in-person tour or a live video walkthrough. Our local coordinator confirms your viewing time and shares clear lease terms and deposit requirements upfront.',
    },
    {
      q: 'How fast is the internet, and what happens if power goes out?',
      a: 'Every home has its own dedicated fiber line tested on site before listing. In cities with grid outages like Lagos, Abuja, and Cape Town, the router and essential outlets run on an automatic inverter and solar battery backup.',
    },
    {
      q: 'What is your cancellation policy on short stays?',
      a: 'You can cancel for a full refund up to 48 hours before check-in. For bookings of 14 nights or longer, we ask for 7 days notice.',
    },
    {
      q: 'Are pets allowed?',
      a: 'Well-behaved dogs are welcome in select short stays and leased homes in London, New York, Highlands, and Cape Town. Let us know when booking or requesting a lease.',
    },
    {
      q: 'What happens if something breaks during my stay or lease?',
      a: 'Send a quick message on WhatsApp or call our local maintenance line. We have technicians in each city who handle air conditioning, plumbing, and internet repairs directly.',
    },
  ];

  const handleInquirySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inquiryForm.name || !inquiryForm.email || !inquiryForm.message) return;

    setInquirySubmitted(true);
    setTimeout(() => {
      setInquirySubmitted(false);
      setInquiryForm({ name: '', email: '', category: 'booking', message: '' });
    }, 4000);
  };

  return (
    <div className="w-full pt-12 sm:pt-16 pb-24 px-6 sm:px-12 lg:px-20 max-w-7xl mx-auto">
      <div className="mb-12 max-w-2xl">
        <h1 className="font-serif text-3xl sm:text-5xl text-[#1C1815] font-normal">Questions and support</h1>
        <p className="text-sm sm:text-base text-[#6B6259] mt-3 leading-relaxed">
          Speak directly with our local teams about short stays, rental viewings, corporate leases, or maintenance.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-16">
        <div className="support-reveal-item p-6 rounded-xl bg-white border border-[#E4DFD5] flex flex-col justify-between">
          <div>
            <div className="w-10 h-10 rounded-lg bg-[#F1EDE5] border border-[#E4DFD5] flex items-center justify-center mb-4">
              <MessageSquare className="w-5 h-5 text-[#2D5A46]" />
            </div>
            <h4 className="text-base font-semibold text-[#1C1815]">WhatsApp desk</h4>
            <p className="text-sm text-[#6B6259] mt-2 leading-relaxed">
              Fastest way to check availability, get directions, or arrange a viewing.
            </p>
          </div>
          <div className="mt-5 pt-4 border-t border-[#E4DFD5]">
            <a
              href={getWhatsAppConciergeUrl('Hello Near Home team, I have a question about a home.')}
              target="_blank"
              rel="noreferrer"
              className="text-sm font-medium text-[#2D5A46] hover:underline tabular-nums"
            >
              +234 812 345 6789
            </a>
          </div>
        </div>

        <div className="support-reveal-item p-6 rounded-xl bg-white border border-[#E4DFD5] flex flex-col justify-between">
          <div>
            <div className="w-10 h-10 rounded-lg bg-[#F1EDE5] border border-[#E4DFD5] flex items-center justify-center mb-4">
              <Mail className="w-5 h-5 text-[#B56A45]" />
            </div>
            <h4 className="text-base font-semibold text-[#1C1815]">Email our team</h4>
            <p className="text-sm text-[#6B6259] mt-2 leading-relaxed">
              For corporate invoices, lease agreements, or tax receipts.
            </p>
          </div>
          <div className="mt-5 pt-4 border-t border-[#E4DFD5]">
            <a href="mailto:hello@nearhome.com" className="text-sm font-medium text-[#1C1815] hover:underline">
              hello@nearhome.com
            </a>
          </div>
        </div>

        <div className="support-reveal-item p-6 rounded-xl bg-white border border-[#E4DFD5] flex flex-col justify-between">
          <div>
            <div className="w-10 h-10 rounded-lg bg-[#F1EDE5] border border-[#E4DFD5] flex items-center justify-center mb-4">
              <Phone className="w-5 h-5 text-[#1C1815]" />
            </div>
            <h4 className="text-base font-semibold text-[#1C1815]">Local maintenance line</h4>
            <p className="text-sm text-[#6B6259] mt-2 leading-relaxed">
              Urgent support for current guests and residential tenants.
            </p>
          </div>
          <div className="mt-5 pt-4 border-t border-[#E4DFD5]">
            <span className="text-sm font-medium text-[#1C1815] tabular-nums">+234 1 800 9900</span>
          </div>
        </div>

        <div className="support-reveal-item p-6 rounded-xl bg-white border border-[#E4DFD5] flex flex-col justify-between">
          <div>
            <div className="w-10 h-10 rounded-lg bg-[#F1EDE5] border border-[#E4DFD5] flex items-center justify-center mb-4">
              <Building className="w-5 h-5 text-[#B56A45]" />
            </div>
            <h4 className="text-base font-semibold text-[#1C1815]">6–24 month leases</h4>
            <p className="text-sm text-[#6B6259] mt-2 leading-relaxed">
              Residential rentals across all ten cities with clear monthly terms.
            </p>
          </div>
          <div className="mt-5 pt-4 border-t border-[#E4DFD5]">
            <span className="text-sm font-medium text-[#B56A45]">In-person and video tours</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        <div className="support-reveal-item lg:col-span-6 p-6 sm:p-8 rounded-xl bg-white border border-[#E4DFD5]">
          <h3 className="font-serif text-2xl text-[#1C1815] font-normal mb-6">Send us a message</h3>

          {inquirySubmitted ? (
            <div className="p-6 rounded-xl bg-[#E9F2ED] border border-[#C6DFD1] text-center animate-fadeIn">
              <CheckCircle2 className="w-9 h-9 text-[#2D5A46] mx-auto mb-3" />
              <h4 className="text-lg font-semibold text-[#1C1815]">Message received</h4>
              <p className="text-sm text-[#6B6259] mt-2">
                Thank you for reaching out. A member of our team will respond shortly.
              </p>
            </div>
          ) : (
            <form onSubmit={handleInquirySubmit} className="space-y-4">
              <div>
                <label className="text-xs font-medium text-[#6B6259] block mb-1">
                  Topic
                </label>
                <select
                  value={inquiryForm.category}
                  onChange={e => setInquiryForm({ ...inquiryForm, category: e.target.value })}
                  className="w-full bg-[#FAF8F5] border border-[#E4DFD5] rounded-lg py-2.5 px-3.5 text-sm text-[#1C1815] focus:outline-none focus:border-[#1C1815] cursor-pointer"
                >
                  <option value="booking">Questions about a short stay</option>
                  <option value="lease">Property for rent / scheduling a tour</option>
                  <option value="extended">Corporate or 30+ night stay</option>
                  <option value="partner">Listing a property with Near Home</option>
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-medium text-[#6B6259] block mb-1">
                    Your name
                  </label>
                  <input
                    type="text"
                    required
                    value={inquiryForm.name}
                    onChange={e => setInquiryForm({ ...inquiryForm, name: e.target.value })}
                    placeholder="Marcus Chen"
                    className="w-full bg-[#FAF8F5] border border-[#E4DFD5] rounded-lg py-2.5 px-3.5 text-sm text-[#1C1815] focus:outline-none focus:border-[#1C1815]"
                  />
                </div>

                <div>
                  <label className="text-xs font-medium text-[#6B6259] block mb-1">
                    Email address
                  </label>
                  <input
                    type="email"
                    required
                    value={inquiryForm.email}
                    onChange={e => setInquiryForm({ ...inquiryForm, email: e.target.value })}
                    placeholder="marcus@domain.com"
                    className="w-full bg-[#FAF8F5] border border-[#E4DFD5] rounded-lg py-2.5 px-3.5 text-sm text-[#1C1815] focus:outline-none focus:border-[#1C1815]"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-medium text-[#6B6259] block mb-1">
                  Your message
                </label>
                <textarea
                  rows={4}
                  required
                  value={inquiryForm.message}
                  onChange={e => setInquiryForm({ ...inquiryForm, message: e.target.value })}
                  placeholder="Tell us which city, home, dates, or lease timeline you have in mind..."
                  className="w-full bg-[#FAF8F5] border border-[#E4DFD5] rounded-lg p-3.5 text-sm text-[#1C1815] focus:outline-none focus:border-[#1C1815]"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-lg bg-[#1C1815] hover:bg-[#332C26] text-[#FAF8F5] text-sm font-medium transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>Send message</span>
              </button>
            </form>
          )}
        </div>

        <div className="lg:col-span-6 flex flex-col gap-y-3">
          <div className="mb-2">
            <h3 className="font-serif text-2xl sm:text-3xl text-[#1C1815] font-normal">Frequently asked questions</h3>
          </div>

          {faqs.map((faq, idx) => {
            const isOpen = expandedFaq === idx;
            return (
              <div
                key={idx}
                className="support-reveal-item rounded-xl bg-white border border-[#E4DFD5] overflow-hidden transition-colors"
              >
                <button
                  type="button"
                  onClick={() => setExpandedFaq(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="w-full p-5 text-left flex items-center justify-between gap-4 text-sm sm:text-base font-medium text-[#1C1815] hover:text-[#B56A45] transition-colors cursor-pointer"
                >
                  <span className="leading-snug pr-2">{faq.q}</span>
                  <span className="p-1.5 rounded-lg bg-[#FAF8F5] text-[#6B6259] shrink-0 border border-[#E4DFD5]">
                    <ChevronDown className={`w-4 h-4 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
                  </span>
                </button>

                <div className="accordion-panel" data-open={isOpen}>
                  <div className="accordion-inner">
                    <div className="px-5 pb-5 pt-3 border-t border-[#E4DFD5] text-sm text-[#6B6259] leading-relaxed">
                      <p>{faq.a}</p>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
