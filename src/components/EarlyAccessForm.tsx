import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface EarlyAccessFormProps {
  id?: string;
  inputRef?: React.RefObject<HTMLInputElement | null>;
  submittedEmail: string | null;
  onSuccess: (email: string) => void;
  onReset: () => void;
  compact?: boolean;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const EarlyAccessForm: React.FC<EarlyAccessFormProps> = ({
  id,
  inputRef,
  submittedEmail,
  onSuccess,
  onReset,
  compact = false,
}) => {
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim().toLowerCase();

    if (!trimmed) {
      setError('Please enter your email address.');
      return;
    }

    if (!EMAIL_REGEX.test(trimmed)) {
      setError('Enter a valid email address (for example, alex@domain.com).');
      return;
    }

    setError(null);
    onSuccess(trimmed);
    setEmail('');
  };

  return (
    <div id={id} className="w-full max-w-md mx-auto sm:mx-0">
      <AnimatePresence mode="wait" initial={false}>
        {submittedEmail ? (
          <motion.div
            key="confirmed"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col sm:flex-row items-center justify-between gap-3 rounded-xl border border-[#FFD000]/35 bg-[#12111B] px-4 py-3.5 text-center sm:text-left shadow-[0_0_24px_rgba(255,208,0,0.08)]"
            role="status"
            aria-live="polite"
          >
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-2.5 sm:gap-3">
              <CheckCircle2 className="w-5 h-5 text-[#FFD000] shrink-0 sm:mt-0.5" aria-hidden="true" />
              <div className="text-sm">
                <p className="font-semibold text-[#F8FAFC]">You are on the USA early-access list.</p>
                <p className="text-xs text-[#A1A1AA] mt-0.5">
                  Confirmation saved for <span className="text-[#F8FAFC] font-medium">{submittedEmail}</span>
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onReset}
              className="self-center text-xs font-medium text-[#FFD000] hover:text-[#FFE55C] underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD000] rounded"
            >
              Add another
            </button>
          </motion.div>
        ) : (
          <motion.form
            key="form"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            onSubmit={handleSubmit}
            noValidate
            className="w-full"
          >
            <div className="flex flex-col sm:flex-row gap-2.5">
              <label htmlFor={`${id || 'hero'}-email`} className="sr-only">
                Email address for USA early access
              </label>
              <input
                ref={inputRef}
                id={`${id || 'hero'}-email`}
                type="email"
                inputMode="email"
                autoComplete="email"
                placeholder="Enter your email for early access"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError(null);
                }}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? `${id || 'hero'}-error` : undefined}
                className="flex-1 min-h-[46px] rounded-lg border border-white/15 bg-[#101018] px-4 py-2.5 text-center sm:text-left text-sm text-[#F8FAFC] placeholder:text-[#71717A] transition-colors focus:border-[#FFD000] focus:outline-none focus:ring-2 focus:ring-[#FFD000]/25"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 min-h-[46px] rounded-lg bg-gradient-to-r from-[#FFD000] via-[#FFAE00] to-[#FF6B00] px-5 py-2.5 text-sm font-bold text-[#06060A] shadow-[0_0_20px_rgba(255,180,0,0.22)] transition-all duration-150 hover:brightness-110 active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD000] focus-visible:ring-offset-2 focus-visible:ring-offset-[#06060A]"
              >
                <span>Get Early Access</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {error ? (
              <p
                id={`${id || 'hero'}-error`}
                role="alert"
                className="mt-2 flex items-center justify-center sm:justify-start gap-1.5 text-xs text-[#FF5757]"
              >
                <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{error}</span>
              </p>
            ) : (
              !compact && (
                <p className="mt-2.5 text-xs text-[#8E8E98] text-center sm:text-left">
                  First-batch USA release updates only. Zero spam.
                </p>
              )
            )}
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
};
