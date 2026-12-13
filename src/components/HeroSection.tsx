import React, { Suspense, lazy, useRef } from 'react';
import { KEY_SPECS } from '../constants/launch';
import { useHeroScrollProgress } from '../hooks/useHeroScrollProgress';
import { useInViewOnce } from '../hooks/useInViewOnce';
import { BottleStaticCutout } from './BottleStaticCutout';
import { EarlyAccessForm } from './EarlyAccessForm';

const CinnavoltBottleShowcase = lazy(() => import('./CinnavoltBottleShowcase'));

interface HeroSectionProps {
  heroInputRef: React.RefObject<HTMLInputElement | null>;
  submittedEmail: string | null;
  shouldReduceMotion: boolean;
  onSuccess: (email: string) => void;
  onReset: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  heroInputRef,
  submittedEmail,
  shouldReduceMotion,
  onSuccess,
  onReset,
}) => {
  const heroStageRef = useRef<HTMLElement | null>(null);
  const heroScrollValue = useHeroScrollProgress(heroStageRef, shouldReduceMotion);
  const { ref: specsRef, visible: specsVisible } = useInViewOnce<HTMLDivElement>({
    threshold: 0.25,
    disabled: shouldReduceMotion,
  });

  return (
    <section id="product" ref={heroStageRef} className="relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_55%_52%_at_76%_42%,rgba(255,107,0,0.045),transparent_70%),radial-gradient(ellipse_40%_45%_at_18%_18%,rgba(56,189,248,0.025),transparent_65%)]"
      />

      <div className="relative mx-auto max-w-6xl px-6 pt-10 pb-20 sm:pt-14 sm:pb-24 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-10 lg:gap-8">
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
                onSuccess={onSuccess}
                onReset={onReset}
              />
            </div>
          </div>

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

        <div
          ref={specsRef}
          className={`mt-16 sm:mt-20 grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 transition-[opacity,transform] duration-500 ease-out ${
            specsVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3.5'
          }`}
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
        </div>
      </div>
    </section>
  );
};
