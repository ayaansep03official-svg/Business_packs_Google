import { AnimatePresence, motion } from 'framer-motion';
import { Check, Info, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export default function ToastContainer() {
  const { toasts, dismissToast } = useStore();

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed right-5 bottom-5 z-[70] flex w-full max-w-xs flex-col gap-2.5"
    >
      <AnimatePresence mode="popLayout">
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            layout
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-auto nexora-glass flex items-start gap-3 rounded-xl border border-[#25282D] px-4 py-3 shadow-[0_12px_36px_rgba(0,0,0,0.62)]"
          >
            <div
              className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
                toast.tone === 'error'
                  ? 'bg-rose-500/15 text-rose-300'
                  : toast.tone === 'accent'
                    ? 'bg-[#B8C7D9]/15 text-[#B8C7D9]'
                    : 'bg-[#171A1F] text-[#F5F5F5]'
              }`}
            >
              {toast.tone === 'accent' ? (
                <Check className="h-3 w-3" />
              ) : (
                <Info className="h-3 w-3" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-[#F5F5F5] leading-snug">{toast.message}</p>
              {toast.detail && (
                <p className="mt-0.5 text-xs text-[#92969E] truncate">{toast.detail}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="text-[#64748B] transition-colors hover:text-[#F5F5F5] cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
