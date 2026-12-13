import React from 'react';
import { CinnavoltLogo } from './CinnavoltLogo';

interface NavbarProps {
  logoRef: React.RefObject<HTMLAnchorElement | null>;
  logoEnergized: boolean;
  onLogoClick: (e: React.MouseEvent<HTMLAnchorElement>) => void;
  onJoinWaitlistClick: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  logoRef,
  logoEnergized,
  onLogoClick,
  onJoinWaitlistClick,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-[#06060A]/95">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 sm:gap-8 px-5 sm:px-6">
        <a
          ref={logoRef}
          href="#top"
          onClick={onLogoClick}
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

        <div className="shrink-0">
          <button
            type="button"
            onClick={onJoinWaitlistClick}
            className="rounded-lg bg-gradient-to-r from-[#FFD000] to-[#FF8A00] px-4 py-2 text-xs font-bold text-[#06060A] shadow-[0_0_18px_rgba(255,190,0,0.22)] transition-all hover:brightness-110 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD000]"
          >
            Join Waitlist
          </button>
        </div>
      </div>
    </header>
  );
};
