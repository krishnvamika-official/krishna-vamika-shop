'use client';

import { useEffect, useState } from 'react';

export default function BrandIntro({ children }) {
  const [phase, setPhase] = useState('center');

  useEffect(() => {
    const logo = document.querySelector('.brand-logo');
    const logoHolder = document.querySelector('.brand-logo-holder');
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!logo || !logoHolder || prefersReducedMotion) {
      const skipTimer = window.setTimeout(() => setPhase('complete'), 0);
      return () => window.clearTimeout(skipTimer);
    }

    const holdTimer = window.setTimeout(() => {
      const target = logoHolder.getBoundingClientRect();
      const dx = target.left + target.width / 2 - window.innerWidth / 2;
      const dy = target.top + target.height / 2 - window.innerHeight / 2;
      const centerSize = window.matchMedia('(max-width: 640px)').matches
        ? Math.min(window.innerWidth * 0.7, 250)
        : 280;
      const scale = target.width / centerSize;

      logo.style.setProperty('--brand-dx', `${dx}px`);
      logo.style.setProperty('--brand-dy', `${dy}px`);
      logo.style.setProperty('--brand-scale', String(scale));
      setPhase('departing');

      window.setTimeout(() => setPhase('complete'), 1150);
    }, 1000);

    return () => window.clearTimeout(holdTimer);
  }, []);

  return (
    <>
      <div className={`brand-intro-site brand-intro-site--${phase}`}>
        {children}
      </div>
      {phase !== 'complete' && (
        <div className={`brand-intro-overlay brand-intro-overlay--${phase}`} aria-hidden="true">
          <span className="brand-intro-wordmark">KRISHNA VAMIKA</span>
          <span className="brand-intro-caption">NATURAL LIVING</span>
        </div>
      )}
    </>
  );
}
