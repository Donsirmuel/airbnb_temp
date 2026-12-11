import React from 'react';
import { CheckCircle, Info, X, Buildings } from '@phosphor-icons/react';
import { useBooking, Toast } from '../context/BookingContext';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useBooking();

  if (!toasts || toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      aria-label="Notifications"
      className="fixed bottom-6 left-6 z-50 flex flex-col gap-3 max-w-md w-[calc(100vw-3rem)] sm:w-auto pointer-events-none"
    >
      {toasts.map((toast: Toast) => {
        const isBooking = toast.type === 'booking';
        const isSuccess = toast.type === 'success';

        return (
          <div
            key={toast.id}
            className="pointer-events-auto flex items-start gap-3 p-4 rounded-xl bg-white border border-[#E4DFD5] shadow-xl text-[#1C1815] animate-fadeIn transition-all duration-300"
          >
            <div className="shrink-0 mt-0.5">
              {isBooking ? (
                <div className="w-8 h-8 rounded-lg bg-[#F1EDE5] border border-[#E4DFD5] flex items-center justify-center text-[#B56A45]">
                  <Buildings className="w-4 h-4" />
                </div>
              ) : isSuccess ? (
                <div className="w-8 h-8 rounded-lg bg-[#E9F2ED] border border-[#C6DFD1] flex items-center justify-center text-[#2D5A46]">
                  <CheckCircle className="w-4 h-4" />
                </div>
              ) : (
                <div className="w-8 h-8 rounded-lg bg-[#F1EDE5] border border-[#E4DFD5] flex items-center justify-center text-[#1C1815]">
                  <Info className="w-4 h-4" />
                </div>
              )}
            </div>

            <div className="flex-1 min-w-0 pr-2">
              <h4 className="text-xs font-semibold font-mono tracking-wider uppercase text-[#1C1815]">
                {toast.title}
              </h4>
              <p className="text-xs text-[#6B6259] mt-1 leading-relaxed line-clamp-3">
                {toast.message}
              </p>
            </div>

            <button
              onClick={() => dismissToast(toast.id)}
              className="text-[#6B6259] hover:text-[#1C1815] p-1 rounded-lg hover:bg-[#F1EDE5] transition-colors cursor-pointer"
              aria-label="Dismiss notification"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
