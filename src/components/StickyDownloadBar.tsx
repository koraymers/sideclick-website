import React, { useEffect, useState } from 'react';
import { Download } from 'lucide-react';

interface StickyDownloadBarProps {
  label: string;
}

export const StickyDownloadBar: React.FC<StickyDownloadBarProps> = ({ label }) => {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const heroCta = document.querySelector('[data-hero-cta]');
    if (!heroCta) {
      const onScroll = () => setShow(window.scrollY > 420);
      window.addEventListener('scroll', onScroll, { passive: true });
      return () => window.removeEventListener('scroll', onScroll);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        setShow(!entry.isIntersecting && entry.boundingClientRect.top < 0);
      },
      { threshold: 0 }
    );
    observer.observe(heroCta);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="sm:hidden ld-sticky" data-show={show ? '1' : '0'}>
      <a href="/api/download" data-track-download="sticky_mobile" className="ld-btn-primary h-[50px] w-full text-[15px] shadow-xl">
        <Download className="w-4 h-4" aria-hidden="true" />
        <span>{label}</span>
      </a>
    </div>
  );
};
