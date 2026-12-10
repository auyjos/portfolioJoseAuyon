import { useEffect, useRef } from 'react';
import { subscribeToTheme } from '../../hooks/useTheme';

// Decoder-only transformer stack drawn on a 2D canvas with a tiny perspective projection.
// Tokens along x, layers stacked in y, 3 attention heads bent through different z planes.
// Causal attention (token i attends to j <= i). Weights are illustrative, not from a model.
// ponytail: 2D canvas instead of three.js: ~100 lines, no WebGL context, same look.

const TOKENS = ['build', 'reliable', 'systems', 'with', 'ai'];
const NEXT = 'agents';
const LAYERS = ['embed', 'attn+ffn ×1', 'attn+ffn ×2', 'attn+ffn ×3'];
const HEAD_Z = [-0.9, 0, 0.9];

function causalWeights(head: number, i: number): number[] {
  const s: number[] = [];
  for (let j = 0; j <= i; j++) {
    const v = head === 0 ? (j === i - 1 ? 3 : j === i ? 1 : -1)
      : head === 1 ? (j === 0 ? 2.2 : j === i ? 1.8 : -0.5)
      : -0.8 * (i - j);
    s.push(Math.exp(v));
  }
  const sum = s.reduce((a, b) => a + b, 0);
  return s.map((v) => v / sum);
}
const W = [0, 1, 2].map((h) => TOKENS.map((_, i) => causalWeights(h, i)));

export default function TransformerStack({ compact = false }: { compact?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const readColors = () => {
      const css = getComputedStyle(document.documentElement);
      const color = (token: string) => css.getPropertyValue(token).trim();
      return {
        accent: color('--accent'),
        text: color('--text'),
        muted: color('--muted'),
        line: color('--line'),
        heads: ['--glow', '--second', '--third'].map(color),
      };
    };
    let colors = readColors();
    const N = TOKENS.length, L = LAYERS.length;
    const sx = compact ? 1.15 : 1.3, sy = compact ? 0.75 : 0.9;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let w = 0, h = 0, yaw = compact ? -0.25 : -0.4, pitch = 0.42, t = 0, hover = -1, dragging = false, lx = 0, ly = 0, raf = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const P = (x: number, y: number, z: number) => {
      const cy = Math.cos(yaw), syw = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
      const X = x * cy + z * syw; let Z = -x * syw + z * cy;
      const Y = y * cp - Z * sp; Z = y * sp + Z * cp;
      const f = (compact ? 0.15 : 0.12) * Math.min(w, h * 1.4) * 7 / (7 + Z);
      return [w / 2 + (compact ? 18 : -34) + X * f, h * (compact ? 0.5 : 0.56) - Y * f];
    };
    const nx = (i: number) => (i - (N - 1) / 2) * sx;
    const ny = (l: number) => (l - (L - 1) / 2) * sy;

    const draw = () => {
      const { accent, text, muted, line, heads } = colors;
      ctx.clearRect(0, 0, w, h);
      ctx.lineCap = 'round';
      ctx.font = '10px "Geist Mono", monospace';
      for (let l = 0; l < L; l++) {
        const y = ny(l), x0 = nx(0) - 0.55, x1 = nx(N - 1) + 0.55;
        const pts = [P(x0, y, -1.25), P(x1, y, -1.25), P(x1, y, 1.25), P(x0, y, 1.25)];
        ctx.beginPath(); pts.forEach(([px, py], k) => (k ? ctx.lineTo(px, py) : ctx.moveTo(px, py))); ctx.closePath();
        ctx.globalAlpha = 0.025; ctx.fillStyle = accent; ctx.fill(); ctx.globalAlpha = 1;
        ctx.strokeStyle = line; ctx.lineWidth = 1; ctx.stroke();
        if (!compact) { const [lx2, ly2] = P(x1 + 0.15, y, 1.25); ctx.fillStyle = muted; ctx.fillText(LAYERS[l], lx2 + 4, ly2 + 3); }
      }
      for (let l = 0; l < L - 1; l++) for (let hd = 0; hd < 3; hd++) for (let i = 0; i < N; i++) for (let j = 0; j <= i; j++) {
        const a = W[hd][i][j];
        const on = hover < 0 || hover === j || hover === i;
        const alpha = Math.min(1, a * 1.1) * (on ? 1 : 0.12);
        if (alpha < 0.04) continue;
        const s = P(nx(j), ny(l), 0), e = P(nx(i), ny(l + 1), 0), m = P((nx(i) + nx(j)) / 2, (ny(l) + ny(l + 1)) / 2, HEAD_Z[hd]);
        ctx.globalAlpha = alpha; ctx.strokeStyle = heads[hd]; ctx.lineWidth = 0.6 + a * (compact ? 1.6 : 2.2);
        ctx.beginPath(); ctx.moveTo(s[0], s[1]); ctx.quadraticCurveTo(m[0], m[1], e[0], e[1]); ctx.stroke();
        if (!reduce && a > 0.45 && on) {
          const u = (t * 0.6 + (i + l) * 0.17) % 1, q = 1 - u;
          ctx.globalAlpha = 0.95; ctx.fillStyle = heads[hd];
          ctx.beginPath(); ctx.arc(q * q * s[0] + 2 * q * u * m[0] + u * u * e[0], q * q * s[1] + 2 * q * u * m[1] + u * u * e[1], compact ? 1.5 : 2, 0, 6.29); ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
      const r = compact ? 3 : 4;
      for (let l = 0; l < L; l++) for (let i = 0; i < N; i++) {
        const [px, py] = P(nx(i), ny(l), 0);
        ctx.fillStyle = hover < 0 || hover === i ? text : muted; ctx.fillRect(px - r, py - r, r * 2, r * 2);
      }
      ctx.textAlign = 'center';
      ctx.font = `${compact ? 10 : 12}px "Geist Mono", monospace`;
      TOKENS.forEach((tok, i) => { const [px, py] = P(nx(i), ny(0) - 0.42, 0); ctx.fillStyle = hover === i ? accent : text; ctx.fillText(tok, px, py); });
      const [tx, ty] = P(nx(N - 1), ny(L - 1) + 0.4, 0);
      ctx.fillStyle = accent; ctx.font = `${compact ? 11 : 13}px "Geist Mono", monospace`; ctx.fillText(`→ ${NEXT}`, tx, ty);
      ctx.textAlign = 'start';
      if (!compact) {
        ctx.font = '10px "Geist Mono", monospace';
        ['head 1', 'head 2', 'head 3'].forEach((n, k) => { const x = w - 66, y = 44 + k * 16; ctx.fillStyle = heads[k]; ctx.fillRect(x, y - 8, 8, 8); ctx.fillStyle = muted; ctx.fillText(n, x + 12, y); });
      }
    };

    const nearest = (mx: number, my: number) => {
      let best = -1, bd = 40;
      TOKENS.forEach((_, i) => { const [px, py] = P(nx(i), ny(0) - 0.2, 0); const d = Math.hypot(px - mx, py - my); if (d < bd) { bd = d; best = i; } });
      return best;
    };
    const onDown = (e: PointerEvent) => { dragging = true; lx = e.clientX; ly = e.clientY; canvas.setPointerCapture(e.pointerId); };
    const onUp = () => { dragging = false; };
    const onLeave = () => { hover = -1; if (reduce) draw(); };
    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (dragging) { yaw += (e.clientX - lx) * 0.01; pitch = Math.max(-0.1, Math.min(0.9, pitch + (e.clientY - ly) * 0.006)); lx = e.clientX; ly = e.clientY; }
      else hover = nearest(e.clientX - rect.left, e.clientY - rect.top);
      if (reduce) draw();
    };

    // Only animate while visible.
    let visible = true;
    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible && !reduce && !raf) loop(); });
    const loop = () => { raf = 0; if (!visible) return; t += 0.016; if (!dragging) yaw += 0.0025; draw(); raf = requestAnimationFrame(loop); };

    resize();
    const ro = new ResizeObserver(() => { resize(); draw(); });
    ro.observe(canvas); io.observe(canvas);
    canvas.addEventListener('pointerdown', onDown); canvas.addEventListener('pointerup', onUp);
    canvas.addEventListener('pointerleave', onLeave); canvas.addEventListener('pointermove', onMove);
    const unsubscribe = subscribeToTheme(() => {
      colors = readColors();
      draw();
    });
    document.fonts?.ready.then(draw);
    if (reduce) draw(); else loop();

    return () => {
      unsubscribe();
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      canvas.removeEventListener('pointerdown', onDown); canvas.removeEventListener('pointerup', onUp);
      canvas.removeEventListener('pointerleave', onLeave); canvas.removeEventListener('pointermove', onMove);
    };
  }, [compact]);

  return (
    <canvas
      ref={ref}
      className="transformer-stack"
      role="img"
      aria-label={`Decoder-only transformer: tokens "${TOKENS.join(' ')}" pass through 3 attention layers with 3 heads and predict "${NEXT}"`}
    />
  );
}
