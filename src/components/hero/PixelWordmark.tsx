import { useEffect, useRef, useState } from 'react';
import { subscribeToTheme } from '../../hooks/useTheme';

// Huge name that resolves from 28px pixel blocks to sharp text (~900ms, once per page load).
// The real <h1> text is always in the DOM (readable, selectable, SEO); during the reveal it's
// transparent and a canvas overlay draws a pixelated copy of it. Reduced motion: no overlay.

const STEPS = [28, 20, 14, 10, 7, 5, 3, 2];

export default function PixelWordmark({ lines }: { lines: string[] }) {
  const h1 = useRef<HTMLHeadingElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const [revealing, setRevealing] = useState(
    () => typeof window !== 'undefined' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );

  useEffect(() => {
    if (!revealing) return;
    const el = h1.current, canvas = cv.current;
    const ctx = canvas?.getContext('2d');
    if (!el || !canvas || !ctx) { setRevealing(false); return; }
    let timer = 0, cancelled = false;
    let unsubscribe: (() => void) | undefined;

    document.fonts.ready.then(() => {
      if (cancelled) return;
      const cs = getComputedStyle(el);
      const rect = el.getBoundingClientRect();
      const W = Math.ceil(rect.width), H = Math.ceil(rect.height);
      canvas.width = W; canvas.height = H;
      // Render the crisp text offscreen, matching the h1's computed font.
      const off = document.createElement('canvas'); off.width = W; off.height = H;
      const o = off.getContext('2d');
      if (!o) { setRevealing(false); return; }
      o.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      if ('fontStretch' in o) (o as CanvasRenderingContext2D & { fontStretch: string }).fontStretch = 'ultra-expanded';
      o.textBaseline = 'alphabetic';
      const lh = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 0.86;
      const rasterize = () => {
        o.clearRect(0, 0, W, H);
        o.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--text').trim();
        lines.forEach((line, i) => o.fillText(line.toUpperCase(), 0, lh * (i + 1) - lh * 0.12));
      };

      const small = document.createElement('canvas');
      const s = small.getContext('2d');
      if (!s) { setRevealing(false); return; }
      const paint = (px: number) => {
        small.width = Math.max(1, Math.round(W / px)); small.height = Math.max(1, Math.round(H / px));
        s.drawImage(off, 0, 0, small.width, small.height);
        ctx.imageSmoothingEnabled = false;
        ctx.clearRect(0, 0, W, H);
        ctx.drawImage(small, 0, 0, small.width, small.height, 0, 0, W, H);
      };
      let step = 0;
      const tick = () => {
        if (cancelled) return;
        if (step >= STEPS.length) { setRevealing(false); return; }
        paint(STEPS[step++]);
        timer = window.setTimeout(tick, 110);
      };
      rasterize();
      tick();
      unsubscribe = subscribeToTheme(() => {
        rasterize();
        paint(STEPS[step - 1]);
      });
    });
    // Safety net: never leave the name hidden.
    const failsafe = window.setTimeout(() => setRevealing(false), 2500);
    return () => { cancelled = true; unsubscribe?.(); clearTimeout(timer); clearTimeout(failsafe); };
  }, [revealing, lines]);

  return (
    <div className={`pixel-wordmark${revealing ? ' is-revealing' : ''}`}>
      <h1 ref={h1} className="hero-wordmark">
        {lines.map((l, i) => <span key={l}>{l}{i === lines.length - 1 && <span className="hero-cursor" aria-hidden="true" />}{i < lines.length - 1 && <br />}</span>)}
      </h1>
      {revealing && <canvas ref={cv} className="pixel-wordmark-canvas" aria-hidden="true" />}
    </div>
  );
}
