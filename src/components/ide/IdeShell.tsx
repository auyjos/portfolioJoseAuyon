import { ReactNode, useEffect, useState } from 'react';
import { sections, scrollToSection } from '../../data/sections';
import useScrollProgress from '../../hooks/useScrollProgress';
import useScrollMetrics from '../../hooks/useScrollMetrics';
import useTheme, { toggleTheme } from '../../hooks/useTheme';
import CommandPalette, { openCommandPalette } from './CommandPalette';
import cvEnglish from '../../_someFolder/CVEnglishJoseAuyon.pdf';
import '../../assets/styles/Ide.scss';

const SECTION_IDS = sections.map((s) => s.id);
const LINE_H = 28;

function Gutter() {
  const { y } = useScrollMetrics();
  const [rows, setRows] = useState(40);
  useEffect(() => {
    const fit = () => setRows(Math.ceil(window.innerHeight / LINE_H) + 2);
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, []);
  const first = Math.floor(y / LINE_H) + 1;
  return (
    <aside className="ide-gutter" aria-hidden="true">
      <div style={{ transform: `translateY(${-(y % LINE_H)}px)` }}>
        {Array.from({ length: rows }, (_, i) => <span key={i}>{first + i}</span>)}
      </div>
    </aside>
  );
}

// Deterministic "code" bar widths so the minimap looks like a file, not noise.
const BAR = [70, 45, 90, 30, 0, 60, 80, 55, 0, 40, 95, 65, 35, 0, 75, 50, 85, 20];

function Minimap({ active }: { active: number }) {
  const { progress, viewFrac } = useScrollMetrics();
  const [heights, setHeights] = useState<number[]>(() => sections.map(() => 1 / sections.length));

  useEffect(() => {
    const measure = () => {
      const doc = document.documentElement.scrollHeight || 1;
      setHeights(sections.map((s) => (document.getElementById(s.id)?.offsetHeight ?? 0) / doc));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    return () => ro.disconnect();
  }, []);

  const jump = (e: React.MouseEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const frac = (e.clientY - r.top) / r.height;
    window.scrollTo({ top: frac * (document.documentElement.scrollHeight - window.innerHeight), behavior: 'smooth' });
  };

  return (
    <aside className="ide-minimap" aria-hidden="true" onClick={jump}>
      <div className="ide-minimap-track">
        {sections.map((s, i) => (
          <div key={s.id} className={`ide-minimap-block${i === active ? ' is-active' : ''}`} style={{ flexGrow: Math.max(heights[i], 0.02) }}>
            <span className="ide-minimap-label">{s.file}</span>
            {BAR.slice(0, 6 + (i % 3) * 4).map((w, k) => (
              <i key={k} className={k % 7 === 2 ? 'a' : k % 11 === 5 ? 'b' : ''} style={{ width: `${w}%`, opacity: w ? 1 : 0 }} />
            ))}
          </div>
        ))}
        <div className="ide-minimap-view" style={{ top: `${progress * (1 - viewFrac) * 100}%`, height: `${viewFrac * 100}%` }} />
      </div>
    </aside>
  );
}

function ThemeButton() {
  const theme = useTheme();
  const next = theme === 'dark' ? 'light' : 'dark';
  return (
    <button type="button" className="ide-theme-btn" onClick={toggleTheme} aria-label={`Switch to ${next} theme`}>
      <span aria-hidden="true">{theme === 'dark' ? '◐' : '◑'}</span> {theme}
    </button>
  );
}

function StatusLine({ file }: { file: string }) {
  const { y } = useScrollMetrics();
  return (
    <footer className="ide-status">
      <span className="ok">● main</span>
      <span>✓ build passing</span>
      <span className="ide-status-file">{file}</span>
      <span className="push">Ln {Math.floor(y / LINE_H) + 1}, Col 1</span>
      <span>GMT−6</span>
      <ThemeButton />
    </footer>
  );
}

export default function IdeShell({ children }: { children: ReactNode }) {
  const active = useScrollProgress(SECTION_IDS);
  const current = sections[active] ?? sections[0];

  return (
    <div className="ide">
      <header className="ide-topbar">
        <a className="ide-brand" href="#hero" onClick={(e) => { e.preventDefault(); scrollToSection('hero'); }}>
          <b>~/</b>jose-auyon
        </a>
        <span className="ide-current-file">{current.file}</span>
        <nav className="ide-tabs" aria-label="Sections">
          {sections.map((s, i) => (
            <a
              key={s.id}
              href={`#${s.id}`}
              className="ide-tab"
              aria-current={i === active ? 'page' : undefined}
              onClick={(e) => { e.preventDefault(); scrollToSection(s.id); }}
            >
              <span className="dot" />{s.file}
            </a>
          ))}
        </nav>
        <div className="ide-actions">
          <button type="button" className="ide-kbd-btn" onClick={openCommandPalette} aria-label="Open command palette">
            <kbd>Ctrl K</kbd>
          </button>
          <ThemeButton />
          <a className="ide-solid-btn" href={cvEnglish} download="CVEnglishJoseAuyon.pdf">resume.pdf ↓</a>
        </div>
      </header>

      <Gutter />
      <main className="ide-editor">{children}</main>
      <Minimap active={active} />
      <StatusLine file={current.file} />

      <nav className="ide-dock" aria-label="Sections">
        {sections.map((s, i) => (
          <a
            key={s.id}
            href={`#${s.id}`}
            aria-current={i === active ? 'page' : undefined}
            onClick={(e) => { e.preventDefault(); scrollToSection(s.id); }}
          >
            <span className="ic" aria-hidden="true">{s.icon}</span>{s.short}
          </a>
        ))}
      </nav>

      <CommandPalette />
    </div>
  );
}
