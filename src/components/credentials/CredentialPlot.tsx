import { useEffect, useRef } from 'react';
import { aiLabCells } from '../../data/aiLab';
import { certificates } from '../../data/certificates';
import { buildCredentialCorpus, embeddingText } from '../../data/credentialCorpus';
import { experience } from '../../data/experience';
import data from '../../data/generated/credential-space.json';
import { projects } from '../../data/projects';
import { scrollToSection } from '../../data/sections';
import { subscribeToTheme } from '../../hooks/useTheme';
import { createBm25 } from '../../lib/bm25';
import { fit, orbit, project, type Camera, type Point3 } from './space3d';

interface PlotProps {
  selection: { id: string; focus: boolean };
  select: (id: string) => void;
  hits: string[];
}

const docs = data.docs.map(({ p: [x, y, z], ...doc }) => ({ ...doc, p: [x, y, z] as Point3 }));
const docIndex = new Map(docs.map((doc, index) => [doc.id, index]));
const providers = new Map(certificates.map(({ id, provider }) => ['cert-' + id, provider]));
let bm25: ReturnType<typeof createBm25> | undefined;

export function searchSpace(query: string | number) {
  let scores: number[];
  if (typeof query === 'number') {
    scores = data.presets[query].sims.map((score) => score - 0.25);
  } else {
    bm25 ??= createBm25(buildCredentialCorpus({ aiLabCells, certificates, experience, projects }).map(embeddingText));
    scores = bm25(query);
  }
  const hits = docs.filter((_, index) => scores[index] > 0)
    .sort((a, b) => scores[docIndex.get(b.id)!] - scores[docIndex.get(a.id)!])
    .slice(0, 8);
  return {
    hits: hits.map(({ id }) => id),
    credential: hits.find(({ kind }) => kind === 'cert')?.id.slice(5),
  };
}

export function Evidence({ selected }: { selected: string }) {
  const evidence = docs[docIndex.get('cert-' + selected)!].ev ?? [];
  return (
    <ul>
      {evidence.map(([index, score]) => {
        const { id, title, file, section } = docs[index];
        return (
          <li key={id}>
            <a href={`#${section}`} onClick={(event) => {
              event.preventDefault();
              scrollToSection(section);
            }}>
              <span className="evidence-title" title={title}>{title}</span>
              <span className="evidence-score">{score.toFixed(2)}</span>
              <span className="evidence-file">→ {file}</span>
            </a>
          </li>
        );
      })}
    </ul>
  );
}

const disc = docs.map((doc, index): Point3 => {
  const credential = doc.kind === 'cert';
  const angle = index / docs.length * Math.PI * 2 * (credential ? 1 : 3.1);
  const radius = credential ? 1.15 : 0.25 + (index % 7) * 0.1;
  return [Math.cos(angle) * radius, -0.9, Math.sin(angle) * radius];
});
const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));
const ease = (t: number) => t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;

function readColors() {
  const style = getComputedStyle(document.documentElement);
  const css = (name: string) => style.getPropertyValue(name).trim();
  return {
    text: css('--text'),
    accent: css('--accent'),
    muted: css('--muted'),
    panel: css('--panel'),
    sections: { history: css('--glow'), projects: css('--third'), 'ai-lab': css('--second') } as Record<string, string>,
  };
}

interface Label {
  index: number;
  x: number;
  y: number;
  width: number;
}

export function CredentialPlot(props: PlotProps) {
  const surface = useRef<HTMLCanvasElement>(null);
  const tooltip = useRef<HTMLDivElement>(null);
  const current = useRef(props);
  const controls = useRef<{ update: () => void; replay: () => void }>();

  useEffect(() => {
    const canvas = surface.current!;
    const tip = tooltip.current!;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const context = ctx;
    const camera: Camera = { yaw: -0.4, pitch: 0.32, distance: 9, scale: 0.5, width: 0, height: 0 };
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let colors = readColors();
    let active = false;
    let userMoved = false;
    let assembly = 0;
    let links = 0;
    let yawTarget: number | undefined;
    let selected = 0;
    let selection: PlotProps['selection'] | undefined;
    let hits = new Set<string>();
    let screen: Point3[] = [];
    let labels: Label[] = [];
    let hover = -1;
    let frame: number | undefined;
    let previous: number | undefined;

    function queue() {
      if (active && !document.hidden && frame === undefined) frame = requestAnimationFrame(render);
    }

    function visibility() {
      if (active && !document.hidden) {
        queue();
      } else {
        if (frame !== undefined) cancelAnimationFrame(frame);
        frame = undefined;
        previous = undefined;
      }
    }

    function render(now: number) {
      frame = undefined;
      const dt = Math.min(50, now - (previous ?? now)) / 1000;
      previous = now;
      if (motion.matches) {
        assembly = 1;
        links = 1;
        if (yawTarget !== undefined) camera.yaw = yawTarget;
        yawTarget = undefined;
      } else {
        assembly = Math.min(1, assembly + dt * 0.75);
        if (assembly > 0.9) links = Math.min(1, links + dt * 1.2);
        if (yawTarget !== undefined) {
          const delta = yawTarget - camera.yaw;
          const shortest = Math.atan2(Math.sin(delta), Math.cos(delta));
          camera.yaw += shortest * Math.min(1, dt * 3);
          if (Math.abs(shortest) < 0.002) yawTarget = undefined;
        } else if (!userMoved) {
          camera.yaw += dt * 0.07;
        }
      }
      const assembled = String(assembly === 1);
      if (canvas.dataset.assembled !== assembled) canvas.dataset.assembled = assembled;

      const { width, height } = camera;
      context.clearRect(0, 0, width, height);
      screen = docs.map(({ p }, index) => {
        const progress = ease(clamp(assembly * 1.25 - (index % 11) * 0.02, 0, 1));
        const [x, y, z] = disc[index];
        return project(camera, [x + (p[0] - x) * progress, y + (p[1] - y) * progress, z + (p[2] - z) * progress]);
      });

      const [sx, sy] = screen[selected];
      const evidence = docs[selected].ev ?? [];
      const evidenceIndices = new Set(evidence.map(([index]) => index));
      const selectedTitle = docs[selected].title;
      const selectedLabel = placeLabel(selected, selectedTitle, sx + 14, sy - 10, 12);
      const occupied = [selectedLabel];
      labels = [];

      for (const [rank, [index]] of evidence.entries()) {
        const progress = clamp(links * 3 - rank * 0.5, 0, 1);
        if (!progress) continue;
        const [x, y] = screen[index];
        context.globalAlpha = 0.9;
        context.strokeStyle = colors.accent;
        context.lineWidth = 1.5;
        context.setLineDash([5, 4]);
        context.beginPath();
        context.moveTo(sx, sy);
        context.lineTo(sx + (x - sx) * progress, sy + (y - sy) * progress);
        context.stroke();
        context.setLineDash([]);
        if (progress === 1) {
          const title = docs[index].title.slice(0, 30);
          const label = placeLabel(index, title, x + 8, y + 4, 11);
          while (occupied.some((other) => overlaps(label, other))) label.y += 14;
          occupied.push(label);
          labels.push(label);
        }
      }

      const ordered = screen.map((_, index) => index).sort((a, b) => screen[a][2] - screen[b][2]);
      for (const index of ordered) {
        const doc = docs[index];
        const [x, y, depth] = screen[index];
        const size = 1 + depth * 0.12;
        const lit = hits.has(doc.id);
        if (doc.kind === 'cert') {
          const on = index === selected;
          if (on) {
            context.globalAlpha = 0.25;
            context.fillStyle = colors.accent;
            const pulse = motion.matches ? 0 : 4 * Math.sin(now / 350);
            circle(x, y, (16 + pulse) * size);
            context.fill();
          }
          context.globalAlpha = on || lit || index === hover ? 1 : 0.75;
          context.fillStyle = context.strokeStyle = on || lit ? colors.accent : colors.text;
          context.lineWidth = on ? 2.5 : 1.8;
          circle(x, y, (on ? 8 : 6) * size);
          context.stroke();
          circle(x, y, 2.2 * size);
          context.fill();
        } else {
          const bright = evidenceIndices.has(index) || lit;
          context.globalAlpha = bright ? 1 : 0.45;
          context.fillStyle = colors.sections[doc.section] ?? colors.muted;
          circle(x, y, (bright ? 4.8 : 3) * size);
          context.fill();
        }
      }
      context.globalAlpha = 1;
      for (const label of labels) {
        drawLabel(docs[label.index].title.slice(0, 30), label, 11, colors.text);
      }
      if (assembly > 0.95) {
        drawLabel(selectedTitle, selectedLabel, 12, colors.accent);
      }
      if (hover >= 0) {
        const [x, y] = screen[hover];
        tip.style.left = `${clamp(x + 12, 6, width - tip.offsetWidth - 6)}px`;
        tip.style.top = `${clamp(y + 12, 6, height - tip.offsetHeight - 6)}px`;
      }
      if (!motion.matches) queue();
    }

    function placeLabel(index: number, text: string, x: number, y: number, size: number): Label {
      context.font = `${size}px "Geist Mono", monospace`;
      const width = Math.min(camera.width - 12, context.measureText(text).width);
      const top = camera.width <= 550 ? 65 : 24;
      return { index, x: clamp(x, 6, camera.width - width - 6), y: clamp(y, top, camera.height - 80), width };
    }

    function drawLabel(text: string, label: Label, size: number, color: string) {
      context.font = `${size}px "Geist Mono", monospace`;
      context.strokeStyle = colors.panel;
      context.lineWidth = 3;
      context.strokeText(text, label.x, label.y, label.width);
      context.fillStyle = color;
      context.fillText(text, label.x, label.y, label.width);
    }

    function overlaps(a: Label, b: Label) {
      return Math.abs(a.y - b.y) < 14 && a.x < b.x + b.width + 5 && b.x < a.x + a.width + 5;
    }

    function circle(x: number, y: number, radius: number) {
      context.beginPath();
      context.arc(x, y, radius, 0, Math.PI * 2);
    }

    function pointAt(event: PointerEvent, interactiveOnly = false) {
      const bounds = canvas.getBoundingClientRect();
      const x = event.clientX - bounds.left;
      const y = event.clientY - bounds.top;
      const label = labels.find((item) => x >= item.x - 3 && x <= item.x + item.width + 3 && y >= item.y - 11 && y <= item.y + 4);
      if (label) return label.index;
      let best = -1;
      let distance = 14;
      screen.forEach(([px, py], index) => {
        if (interactiveOnly && docs[index].kind !== 'cert' && !docs[selected].ev?.some(([other]) => other === index)) return;
        const candidate = Math.hypot(px - x, py - y);
        if (candidate < distance) {
          distance = candidate;
          best = index;
        }
      });
      return best;
    }

    function showHover(event?: PointerEvent) {
      const index = event ? pointAt(event) : -1;
      if (index === hover) return;
      hover = index;
      const doc = docs[hover];
      tip.hidden = !doc;
      if (doc) {
        tip.firstChild!.textContent = doc.title;
        tip.lastChild!.textContent = providers.get(doc.id) ?? doc.file;
      }
      canvas.classList.toggle('is-pointing', !!doc && (doc.kind === 'cert' || !!docs[selected].ev?.some(([other]) => other === index)));
      queue();
    }

    const unbindOrbit = orbit(canvas, camera, () => {
      userMoved = true;
      yawTarget = undefined;
      showHover();
      queue();
    }, (event) => {
      const doc = docs[pointAt(event, true)];
      if (doc?.kind === 'cert') current.current.select(doc.id.slice(5));
      else if (doc) scrollToSection(doc.section);
    }, showHover);
    const resize = () => {
      fit(canvas, context, camera);
      queue();
    };
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    resize();
    const intersection = new IntersectionObserver(([entry]) => {
      active = entry.isIntersecting;
      visibility();
    });
    intersection.observe(canvas);
    const unsubscribe = subscribeToTheme(() => {
      colors = readColors();
      queue();
    });
    const changeMotion = () => {
      previous = undefined;
      queue();
    };
    motion.addEventListener('change', changeMotion);
    document.addEventListener('visibilitychange', visibility);

    controls.current = {
      update() {
        const { selection: next, hits: matches } = current.current;
        hits = new Set(matches);
        if (selection !== next) {
          selection = next;
          selected = docIndex.get('cert-' + next.id)!;
          links = 0;
          if (next.focus) {
            const [x, , z] = docs[selected].p;
            yawTarget = Math.atan2(-x, z);
            userMoved = true;
          }
        }
        queue();
      },
      replay() {
        assembly = 0;
        links = 0;
        queue();
      },
    };
    controls.current.update();
    return () => {
      intersection.disconnect();
      resizeObserver.disconnect();
      unbindOrbit();
      unsubscribe();
      motion.removeEventListener('change', changeMotion);
      document.removeEventListener('visibilitychange', visibility);
      if (frame !== undefined) cancelAnimationFrame(frame);
      controls.current = undefined;
    };
  }, []);

  useEffect(() => {
    current.current = props;
    controls.current?.update();
  }, [props]);

  return (
    <>
      <p className="credential-model credential-label">model: <b>all-MiniLM-L6-v2</b> · {certificates.length} credentials + {docs.length - certificates.length} work items</p>
      <div className="credential-legend credential-label" aria-hidden="true">
        <span><i />credential</span>
        <span><i />experience.log</span>
        <span><i />projects/</span>
        <span><i />ai-lab.ipynb</span>
      </div>
      <canvas ref={surface} aria-label="3D map of credentials and work. The selected credential links to its three nearest pieces of work."
        data-search-hits={props.hits.length} />
      <button className="credential-replay" type="button" onClick={() => controls.current?.replay()}>↻ re-embed</button>
      <span className="credential-hint credential-label">drag to orbit · click a ring</span>
      <div className="credential-tip" ref={tooltip} hidden aria-hidden="true"><div /><span /></div>
      <span className="credential-sr" role="status">{props.hits.length > 0 &&
        `Search matches: ${props.hits.map((id) => docs[docIndex.get(id)!].title).join(', ')}`}</span>
    </>
  );
}
