import { useEffect, useState } from 'react';

export interface ScrollMetrics {
  y: number;
  /** 0..1 how far down the page */
  progress: number;
  /** viewport height / document height */
  viewFrac: number;
}

// rAF-throttled scroll position. Lenis scrolls the window, so native events fire.
export default function useScrollMetrics(): ScrollMetrics {
  const [m, setM] = useState<ScrollMetrics>({ y: 0, progress: 0, viewFrac: 1 });

  useEffect(() => {
    let raf = 0;
    const read = () => {
      raf = 0;
      const doc = document.documentElement.scrollHeight;
      const max = Math.max(1, doc - window.innerHeight);
      setM({ y: window.scrollY, progress: Math.min(1, window.scrollY / max), viewFrac: Math.min(1, window.innerHeight / doc) });
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(read); };
    read();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  return m;
}
