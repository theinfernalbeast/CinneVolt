import React from 'react';
import { CinnavoltLogo } from './CinnavoltLogo';

export const Footer: React.FC = () => {
  return (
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
  );
};
