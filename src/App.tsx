import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
} from 'motion/react';
import { CinnavoltLogo } from './components/CinnavoltLogo';
import { BottleStaticCutout } from './components/BottleStaticCutout';
import { EarlyAccessForm } from './components/EarlyAccessForm';
import {
  ElectricThunderbolt,
  type ThunderStormTrigger,
} from './components/ElectricThunderbolt';

const CinnavoltBottleShowcase = lazy(
  () => import('./components/CinnavoltBottleShowcase')
);

const STORAGE_KEY = 'cinnavolt_early_access_email';

const KEY_SPECS = [
  { value: '200 mg', label: 'Caffeine per bottle' },
  { value: '75 mL', label: '2.5 fl oz pocket shot' },
  { value: 'Cinnamon', label: 'Signature sharp kick' },
  { value: 'USA', label: 'Upcoming first launch' },
];

const PRODUCT_IDEAS = [
  {
    index: '01.',
    title: 'Real Cinnamon Kick',
    description:
      'Engineered around a bold, warming cinnamon strike instead of syrupy artificial fruit blends.',
  },
  {
    index: '02.',
    title: '200 mg in 75 mL',
    description:
      'Full-strength focus and pre-session drive condensed into one fast 2.5 fl oz bottle with zero can bloat.',
  },
  {
    index: '03.',
    title: 'Built for the USA Drop',
    description:
      'Currently in pre-launch preparation for the United States. Early-access members receive first notice when batch one opens.',
  },
];

export default function App() {
  const [submittedEmail, setSubmittedEmail] = useState<string | null>(null);
  const [heroScrollValue, setHeroScrollValue] = useState(0);
  const [thunderStorms, setThunderStorms] = useState<ThunderStormTrigger[]>([]);
  const [logoEnergized, setLogoEnergized] = useState(false);

  const heroInputRef = useRef<HTMLInputElement | null>(null);
  const footerInputRef = useRef<HTMLInputElement | null>(null);
  const heroStageRef = useRef<HTMLElement | null>(null);
  const headerLogoRef = useRef<HTMLAnchorElement | null>(null);
  const focusTimerRef = useRef<number | null>(null);
  const surgeTimerRef = useRef<number | null>(null);
  const stormCounterRef = useRef(0);
  const lastScrollRef = useRef(0);

  const shouldReduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: heroStageRef,
    offset: ['start start', 'end start'],
  });
  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 85,
    damping: 24,
    restDelta: 0.001,
  });

  useMotionValueEvent(smoothScroll, 'change', (latest) => {
    if (Math.abs(latest - lastScrollRef.current) >= 0.003) {
      lastScrollRef.current = latest;
      setHeroScrollValue(latest);
    }
  });

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) setSubmittedEmail(saved);
    } catch {
      // Ignore storage errors in restricted contexts
    }

    return () => {
      if (focusTimerRef.current !== null) {
        window.clearTimeout(focusTimerRef.current);
      }
      if (surgeTimerRef.current !== null) {
        window.clearTimeout(surgeTimerRef.current);
      }
    };
  }, []);

  const handleEarlyAccessSuccess = (email: string) => {
    setSubmittedEmail(email);
    try {
      window.localStorage.setItem(STORAGE_KEY, email);
    } catch {
      // Ignore storage errors
    }
  };

  const handleEarlyAccessReset = () => {
    setSubmittedEmail(null);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  const scrollToEarlyAccess = () => {
    const el = document.getElementById('early-access');
    if (el) {
      el.scrollIntoView({ behavior: shouldReduceMotion ? 'auto' : 'smooth' });
      if (focusTimerRef.current !== null) {
        window.clearTimeout(focusTimerRef.current);
      }
      focusTimerRef.current = window.setTimeout(() => {
        footerInputRef.current?.focus();
        focusTimerRef.current = null;
      }, 360);
    } else {
      heroInputRef.current?.focus();
    }
  };

  const triggerLogoPulse = () => {
    setLogoEnergized(true);
    if (surgeTimerRef.current !== null) {
      window.clearTimeout(surgeTimerRef.current);
    }
    surgeTimerRef.current = window.setTimeout(() => {
      setLogoEnergized(false);
      surgeTimerRef.current = null;
    }, 260);
  };

  const handleLogoClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();

    if (window.scrollY > 8) {
      window.scrollTo({
        top: 0,
        behavior: shouldReduceMotion ? 'auto' : 'smooth',
      });
    }

    const rect = headerLogoRef.current?.getBoundingClientRect();
    const originX = rect ? rect.left + rect.width * 0.52 : 96;
    const originY = rect ? rect.top + rect.height * 0.52 : 34;

    stormCounterRef.current += 1;
    const nextStorm: ThunderStormTrigger = {
      id: stormCounterRef.current,
      originX,
      originY,
    };

    setThunderStorms((prev) => [...prev.slice(-3), nextStorm]);
    triggerLogoPulse();
  };

  return (
    <div
      id="top"
      className="min-h-screen bg-[#06060A] text-[#F8FAFC] flex flex-col overflow-x-clip"
    >
      <ElectricThunderbolt
        storms={thunderStorms}
        onWavePulse={triggerLogoPulse}
      />

      {/* Top Bar: 3-zone contract, zero divider lines */}
      <header className="sticky top-0 z-40 bg-[#06060A]/95">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 sm:gap-8 px-5 sm:px-6">
          {/* Zone 1: Brand Wordmark */}
          <a
            ref={headerLogoRef}
            href="#top"
            onClick={handleLogoClick}
            className="whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD000] rounded"
            aria-label="Cinnavolt home — trigger electric volt"
          >
            <CinnavoltLogo
              size="sm"
              className={`transition-[filter,transform] duration-150 ${
                logoEnergized
                  ? 'brightness-125 drop-shadow-[0_0_18px_rgba(255,42,24,0.88)] scale-[1.03]'
                  : 'brightness-100 hover:brightness-110'
              }`}
            />
          </a>

          {/* Zone 2: Clean single-line nav links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#A1A1AA]"
          >
            <a
              href="#product"
              className="hover:text-[#F8FAFC] transition-colors whitespace-nowrap shrink-0"
            >
              Product
            </a>
            <a
              href="#idea"
              className="hover:text-[#F8FAFC] transition-colors whitespace-nowrap shrink-0"
            >
              The Idea
            </a>
            <a
              href="#early-access"
              className="hover:text-[#F8FAFC] transition-colors whitespace-nowrap shrink-0"
            >
              USA Launch
            </a>
          </nav>

          {/* Zone 3: Single primary electric CTA */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={scrollToEarlyAccess}
              className="rounded-lg bg-gradient-to-r from-[#FFD000] to-[#FF8A00] px-4 py-2 text-xs font-bold text-[#06060A] shadow-[0_0_18px_rgba(255,190,0,0.22)] transition-all hover:brightness-110 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD000]"
            >
              Join Waitlist
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Presentation */}
        <section id="product" ref={heroStageRef} className="relative overflow-hidden">
          {/* Low-key dark studio atmospheric radials */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_55%_52%_at_76%_42%,rgba(255,107,0,0.045),transparent_70%),radial-gradient(ellipse_40%_45%_at_18%_18%,rgba(56,189,248,0.025),transparent_65%)]"
          />

          <div className="relative mx-auto max-w-6xl px-6 pt-10 pb-20 sm:pt-14 sm:pb-24 lg:py-16">
            <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-10 lg:gap-8">
              {/* Left Column: Launch Proposition + Inline Early Access */}
              <div className="lg:col-span-7 flex flex-col items-center text-center sm:items-start sm:text-left">
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 text-xs font-medium tracking-wide text-[#A1A1AA]">
                  <span className="text-[#FFD000] font-semibold">Upcoming USA Launch</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">75 mL (2.5 fl oz)</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">200 mg Caffeine</span>
                </div>

                <h1 className="mt-5 font-display text-[clamp(2.55rem,5.2vw,4.35rem)] sm:text-[clamp(2.75rem,5.2vw,4.35rem)] font-extrabold uppercase leading-[0.96] tracking-tight text-[#F8FAFC]">
                  The Kick of Cinnamon.{' '}
                  <span className="bg-gradient-to-r from-[#FFE135] via-[#FFAE00] to-[#FF4500] bg-clip-text text-transparent">
                    Pure Electric Drive.
                  </span>
                </h1>

                <p className="mt-5 max-w-xl mx-auto sm:mx-0 text-base sm:text-lg leading-relaxed text-[#B4B4BE]">
                  Cinnavolt is a pocket-sized 75 mL energy shot built around a sharp cinnamon kick and 200 mg of clean caffeine. No oversized cans, no filler—arriving soon in the USA.
                </p>

                <div className="mt-8 w-full flex justify-center sm:justify-start">
                  <EarlyAccessForm
                    id="hero-signup"
                    inputRef={heroInputRef}
                    submittedEmail={submittedEmail}
                    onSuccess={handleEarlyAccessSuccess}
                    onReset={handleEarlyAccessReset}
                  />
                </div>
              </div>

              {/* Right Column: Real Uploaded Bottle Image Showcase (instant cutout fallback + lazy 3D tilt) */}
              <div className="lg:col-span-5 flex flex-col items-center">
                <Suspense
                  fallback={
                    <div className="relative flex items-center justify-center w-full">
                      <div className="relative w-full max-w-[310px] h-[320px] sm:h-[380px] flex items-center justify-center">
                        <BottleStaticCutout />
                      </div>
                    </div>
                  }
                >
                  <CinnavoltBottleShowcase scrollProgress={heroScrollValue} />
                </Suspense>
              </div>
            </div>

            {/* Full-Width 4-Column Bottle Specs Strip (no divider lines) */}
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="mt-16 sm:mt-20 grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6"
            >
              {KEY_SPECS.map((spec) => (
                <div
                  key={spec.label}
                  className="flex flex-col items-center text-center sm:items-start sm:text-left rounded-xl bg-[#0E0E15] px-5 py-5 transition-colors hover:bg-[#14131E]"
                >
                  <span className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#F8FAFC] tabular-nums">
                    {spec.value}
                  </span>
                  <span className="mt-1 text-xs sm:text-sm text-[#A1A1AA]">
                    {spec.label}
                  </span>
                </div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* Section 2: The Basic Idea (Clean Tonal Separation, No Divider Lines) */}
        <section id="idea" className="bg-[#0A0A10] py-20 sm:py-24">
          <div className="mx-auto max-w-6xl px-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
              <motion.div
                initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.35 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                className="lg:col-span-5 text-center sm:text-left"
              >
                <p className="text-xs font-semibold tracking-wide text-[#FFD000]">
                  The Basic Idea
                </p>
                <h2 className="mt-3 font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight text-[#F8FAFC]">
                  Fast energy without the 16 oz can.
                </h2>
                <p className="mt-4 max-w-lg mx-auto sm:max-w-none sm:mx-0 text-sm sm:text-base leading-relaxed text-[#A1A1AA]">
                  Designed for athletes, builders, and late-night drivers who want immediate warmth, clarity, and caffeine in a single 2.5 fl oz pour.
                </p>
              </motion.div>

              <div className="lg:col-span-7 flex flex-col gap-4">
                {PRODUCT_IDEAS.map((item, idx) => (
                  <motion.div
                    key={item.index}
                    initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.4 }}
                    transition={{
                      duration: 0.38,
                      delay: idx * 0.06,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className="rounded-xl bg-[#11101A] p-6 grid grid-cols-1 sm:grid-cols-12 gap-2.5 sm:gap-6 items-center sm:items-baseline text-center sm:text-left transition-colors hover:bg-[#161522]"
                  >
                    <div className="sm:col-span-5 flex items-baseline justify-center sm:justify-start gap-2.5 sm:gap-3">
                      <span className="font-mono text-xs text-[#FFD000] tabular-nums">
                        {item.index}
                      </span>
                      <h3 className="text-base sm:text-lg font-semibold text-[#F8FAFC]">
                        {item.title}
                      </h3>
                    </div>
                    <p className="sm:col-span-7 text-sm leading-relaxed text-[#A1A1AA]">
                      {item.description}
                    </p>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Section 3: Dedicated Early Access Conversion Band */}
        <section id="early-access" className="py-20 sm:py-24">
          <div className="mx-auto max-w-6xl px-6">
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.35 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="relative overflow-hidden rounded-2xl bg-[#0F0E17] p-7 sm:p-12 lg:p-14 flex flex-col lg:flex-row items-center sm:items-start lg:items-center justify-between gap-8 lg:gap-12 text-center sm:text-left"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-24 -top-24 w-72 h-72 rounded-full bg-[radial-gradient(circle,rgba(255,140,0,0.08),transparent_70%)] blur-2xl"
              />

              <div className="relative max-w-lg mx-auto sm:mx-0">
                <p className="text-xs font-semibold tracking-wide text-[#FFD000]">
                  Pre-Launch Waitlist · United States
                </p>
                <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight text-[#F8FAFC]">
                  Be first when Cinnavolt drops.
                </h2>
                <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#A1A1AA]">
                  Leave your email for early-access launch pricing and first-shipment availability across the USA.
                </p>
              </div>

              <div className="relative w-full lg:w-auto lg:min-w-[420px] flex justify-center sm:justify-start lg:justify-end">
                <EarlyAccessForm
                  id="waitlist-signup"
                  inputRef={footerInputRef}
                  submittedEmail={submittedEmail}
                  onSuccess={handleEarlyAccessSuccess}
                  onReset={handleEarlyAccessReset}
                  compact
                />
              </div>
            </motion.div>
          </div>
        </section>
      </main>

      {/* Footer: Strictly the Cinnavolt logo and nothing else */}
      <footer className="py-12">
        <div className="mx-auto max-w-6xl px-6 flex items-center justify-center">
          <a
            href="#top"
            className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD000] rounded"
            aria-label="Back to top"
          >
            <CinnavoltLogo size="md" />
          </a>
        </div>
      </footer>
    </div>
  );
}
