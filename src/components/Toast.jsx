import { createContext, useCallback, useContext, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { EASE, copyText } from '../lib/utils';

const ToastContext = createContext(() => {});

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const idRef = useRef(0);

  const push = useCallback((message) => {
    idRef.current += 1;
    const id = idRef.current;
    setToasts((list) => [...list.slice(-2), { id, message }]);
    window.setTimeout(() => setToasts((list) => list.filter((t) => t.id !== id)), 2600);
  }, []);

  return (
    <ToastContext.Provider value={push}>
      {children}
      <div
        aria-live="polite"
        role="status"
        className="pointer-events-none fixed inset-x-0 bottom-6 z-[95] flex flex-col items-center gap-2 px-4"
      >
        <AnimatePresence initial={false}>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              layout
              initial={{ opacity: 0, y: 18, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.98 }}
              transition={{ duration: 0.55, ease: EASE }}
              className="pill-glass px-4 py-3 text-alabaster shadow-[0_20px_50px_-20px_rgba(0,0,0,0.9)]"
            >
              <span className="grid h-4 w-4 place-items-center rounded-full bg-iris">
                <Check size={10} strokeWidth={3} className="text-white" />
              </span>
              {t.message}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);

// Copy a value and announce it with a toast.
export function useCopy() {
  const toast = useToast();
  return useCallback(
    async (text, message) => {
      const ok = await copyText(text);
      toast(ok ? message : `COPY BLOCKED — ${text}`);
      return ok;
    },
    [toast]
  );
}
