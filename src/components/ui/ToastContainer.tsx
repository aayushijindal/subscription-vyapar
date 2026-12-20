import React from 'react';
import { useToasts } from '@/hooks/useToasts';
import type { ToastMessage } from '@/hooks/useToasts';
import { CheckCircle2, XCircle, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const ToastContainer: React.FC = () => {
  const activeToasts = useToasts();

  return (
    <div className="fixed bottom-4 inset-x-4 sm:bottom-5 sm:inset-x-auto sm:right-5 z-50 flex flex-col gap-3 sm:w-96 pointer-events-none">
      <AnimatePresence>
        {activeToasts.map((toast: ToastMessage) => {
          const icons: Record<'success' | 'error' | 'info', React.ReactNode> = {
            success: <CheckCircle2 className="h-5 w-5 text-success" />,
            error: <XCircle className="h-5 w-5 text-danger" />,
            info: <Info className="h-5 w-5 text-primary" />
          };

          const accents: Record<'success' | 'error' | 'info', string> = {
            success: 'border-l-success',
            error: 'border-l-danger',
            info: 'border-l-primary'
          };

          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 15, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className={`p-4 rounded-xl bg-surface border border-border border-l-4 shadow-xl shadow-black/30 flex items-start gap-3 pointer-events-auto ${accents[toast.type]}`}
            >
              <div className="mt-0.5 shrink-0">{icons[toast.type]}</div>
              <div className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                <h4 className="text-sm font-semibold text-text-primary">{toast.title}</h4>
                {toast.message && <p className="text-sm leading-5 text-text-secondary mt-1">{toast.message}</p>}
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
};
