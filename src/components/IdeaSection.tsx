import React from 'react';
import { PRODUCT_IDEAS } from '../constants/launch';
import { useInViewOnce } from '../hooks/useInViewOnce';

interface IdeaSectionProps {
  shouldReduceMotion: boolean;
}

export const IdeaSection: React.FC<IdeaSectionProps> = ({ shouldReduceMotion }) => {
  const { ref, visible } = useInViewOnce<HTMLDivElement>({
    threshold: 0.2,
    disabled: shouldReduceMotion,
  });

  return (
    <section id="idea" className="bg-[#0A0A10] py-20 sm:py-24">
      <div ref={ref} className="mx-auto max-w-6xl px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          <div
            className={`lg:col-span-5 text-center sm:text-left transition-[opacity,transform] duration-500 ease-out ${
              visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
            }`}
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
          </div>

          <div className="lg:col-span-7 flex flex-col gap-4">
            {PRODUCT_IDEAS.map((item, idx) => {
              const delayClass = shouldReduceMotion
                ? ''
                : idx === 1
                  ? 'delay-75'
                  : idx === 2
                    ? 'delay-150'
                    : '';

              return (
              <div
                key={item.index}
                className={`rounded-xl bg-[#11101A] p-6 grid grid-cols-1 sm:grid-cols-12 gap-2.5 sm:gap-6 items-center sm:items-baseline text-center sm:text-left transition-[background-color,opacity,transform] duration-400 ease-out hover:bg-[#161522] ${delayClass} ${
                  visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'
                }`}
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
              </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
