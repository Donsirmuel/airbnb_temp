import React, { useState, useEffect, useRef } from 'react';
import { X, CaretLeft, CaretRight, CalendarBlank as CalendarIcon } from '@phosphor-icons/react';
import gsap from 'gsap';
import { useBooking } from '../context/BookingContext';

interface DatePickerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DatePickerModal: React.FC<DatePickerModalProps> = ({ isOpen, onClose }) => {
  const { searchParams, updateSearchParam } = useBooking();
  const dialogRef = useRef<HTMLDivElement>(null);

  const [currentMonthDate, setCurrentMonthDate] = useState<Date>(() => {
    return searchParams.checkIn ? new Date(searchParams.checkIn) : new Date();
  });

  const [tempCheckIn, setTempCheckIn] = useState<string>(searchParams.checkIn);
  const [tempCheckOut, setTempCheckOut] = useState<string>(searchParams.checkOut);

  useEffect(() => {
    if (isOpen && dialogRef.current) {
      const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      if (!prefersReduced) {
        gsap.fromTo(
          dialogRef.current,
          { opacity: 0, scale: 0.96, y: 12 },
          { opacity: 1, scale: 1, y: 0, duration: 0.3, ease: 'power3.out', clearProps: 'transform' }
        );
      }
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const year = currentMonthDate.getFullYear();
  const month = currentMonthDate.getMonth();
  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const handlePrevMonth = () => setCurrentMonthDate(new Date(year, month - 1, 1));
  const handleNextMonth = () => setCurrentMonthDate(new Date(year, month + 1, 1));

  const formatYMD = (d: Date) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };

  const handleSelectDay = (day: number) => {
    const selectedDate = new Date(year, month, day);
    const dateStr = formatYMD(selectedDate);

    if (!tempCheckIn || (tempCheckIn && tempCheckOut)) {
      setTempCheckIn(dateStr);
      setTempCheckOut('');
    } else if (tempCheckIn && !tempCheckOut) {
      if (new Date(dateStr) < new Date(tempCheckIn)) {
        setTempCheckIn(dateStr);
      } else {
        setTempCheckOut(dateStr);
      }
    }
  };

  const applyPreset = (nights: number) => {
    const now = new Date();
    const inDate = new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000);
    const outDate = new Date(inDate.getTime() + nights * 24 * 60 * 60 * 1000);
    setTempCheckIn(formatYMD(inDate));
    setTempCheckOut(formatYMD(outDate));
    setCurrentMonthDate(inDate);
  };

  const handleApply = () => {
    if (tempCheckIn) updateSearchParam('checkIn', tempCheckIn);
    if (tempCheckOut) updateSearchParam('checkOut', tempCheckOut);
    onClose();
  };

  const daysArray = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const emptyPrefix = Array.from({ length: firstDay }, (_, i) => i);

  const isSelected = (day: number) => {
    const dStr = formatYMD(new Date(year, month, day));
    return dStr === tempCheckIn || dStr === tempCheckOut;
  };

  const isInRange = (day: number) => {
    if (!tempCheckIn || !tempCheckOut) return false;
    const dTime = new Date(year, month, day).getTime();
    return dTime > new Date(tempCheckIn).getTime() && dTime < new Date(tempCheckOut).getTime();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1C1815]/45 backdrop-blur-sm animate-fadeIn"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        className="relative w-full max-w-lg bg-white border border-[#E4DFD5] rounded-2xl p-6 sm:p-8 shadow-2xl text-left"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-4 border-b border-[#E4DFD5]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#F1EDE5] flex items-center justify-center text-[#1C1815]">
              <CalendarIcon className="w-4 h-4 text-[#B56A45]" />
            </div>
            <div>
              <h3 className="font-serif text-xl sm:text-2xl text-[#1C1815] font-normal">Select stay dates</h3>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close calendar"
            className="w-8 h-8 rounded-lg bg-[#F1EDE5] border border-[#E4DFD5] flex items-center justify-center text-[#1C1815] hover:bg-[#1C1815] hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          {[7, 14, 30].map(nights => (
            <button
              key={nights}
              type="button"
              onClick={() => applyPreset(nights)}
              className="px-3 py-1.5 rounded-lg bg-[#F1EDE5] hover:bg-[#E4DFD5] text-[#1C1815] text-xs font-medium border border-[#E4DFD5] transition-colors cursor-pointer whitespace-nowrap"
            >
              {nights} nights
            </button>
          ))}
        </div>

        <div className="mt-6 flex items-center justify-between px-2">
          <button
            type="button"
            onClick={handlePrevMonth}
            className="w-8 h-8 rounded-lg bg-[#FAF8F5] border border-[#E4DFD5] flex items-center justify-center text-[#1C1815] hover:border-[#1C1815] transition-colors cursor-pointer"
            aria-label="Previous Month"
          >
            <CaretLeft className="w-4 h-4" />
          </button>
          <div className="font-serif text-base text-[#1C1815] font-medium">
            {monthNames[month]} {year}
          </div>
          <button
            type="button"
            onClick={handleNextMonth}
            className="w-8 h-8 rounded-lg bg-[#FAF8F5] border border-[#E4DFD5] flex items-center justify-center text-[#1C1815] hover:border-[#1C1815] transition-colors cursor-pointer"
            aria-label="Next Month"
          >
            <CaretRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-7 gap-1 text-center text-xs font-medium text-[#6B6259] mt-4 mb-2">
          <span>Su</span>
          <span>Mo</span>
          <span>Tu</span>
          <span>We</span>
          <span>Th</span>
          <span>Fr</span>
          <span>Sa</span>
        </div>

        <div className="grid grid-cols-7 gap-1">
          {emptyPrefix.map(idx => (
            <div key={`empty-${idx}`} className="h-9" />
          ))}
          {daysArray.map(day => {
            const selected = isSelected(day);
            const inRange = isInRange(day);

            let dayClasses = 'h-9 w-full rounded-lg text-xs flex items-center justify-center transition-all cursor-pointer font-medium tabular-nums ';
            if (selected) {
              dayClasses += 'bg-[#1C1815] text-[#FAF8F5] font-semibold ';
            } else if (inRange) {
              dayClasses += 'bg-[#F1EDE5] text-[#1C1815] ';
            } else {
              dayClasses += 'text-[#1C1815]/80 hover:bg-[#F1EDE5] ';
            }

            return (
              <button key={day} type="button" onClick={() => handleSelectDay(day)} className={dayClasses}>
                {day}
              </button>
            );
          })}
        </div>

        <div className="mt-6 pt-4 border-t border-[#E4DFD5] flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <span className="text-xs text-[#6B6259] block">Selected dates</span>
            <div className="text-sm font-medium text-[#1C1815] mt-0.5 tabular-nums">
              {tempCheckIn ? tempCheckIn : 'Select check-in'} to {tempCheckOut ? tempCheckOut : 'Select check-out'}
            </div>
          </div>
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={() => {
                setTempCheckIn('');
                setTempCheckOut('');
              }}
              className="px-4 py-2.5 rounded-lg border border-[#E4DFD5] hover:border-[#1C1815] text-[#6B6259] hover:text-[#1C1815] text-xs font-medium transition-colors cursor-pointer"
            >
              Reset
            </button>
            <button
              type="button"
              onClick={handleApply}
              disabled={!tempCheckIn || !tempCheckOut}
              className="flex-1 sm:flex-none px-6 py-2.5 rounded-lg bg-[#1C1815] text-[#FAF8F5] disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#332C26] font-semibold text-xs transition-colors cursor-pointer"
            >
              Apply dates
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
