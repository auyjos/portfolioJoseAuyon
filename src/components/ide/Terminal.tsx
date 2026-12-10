import { useCallback, useEffect, useId, useRef, useState } from 'react';
import type { FormEvent, KeyboardEvent, ReactNode } from 'react';
import cvEnglish from '../../_someFolder/CVEnglishJoseAuyon.pdf';
import { profile } from '../../data/profile';
import { projects } from '../../data/projects';
import { experience } from '../../data/experience';
import { certificates } from '../../data/certificates';
import { sections, scrollToSection } from '../../data/sections';
import '../../assets/styles/Terminal.scss';

const identity = `${profile.headline} · ${profile.location}`;
const files = sections.map(({ file }) => file);
const help = [
  'whoami · ls · projects',
  'cd <file> · open <file>',
  'cat about.md · git log',
  'open resume · contact · clear',
  'neofetch · top · matrix · sudo …',
  '↑/↓ history · Tab complete',
];

// Easter eggs. All text comes from the public data files.
const neofetch = [
  ' ▀▀█ ▄▀▀▄   jose@portfolio',
  '   █ █▄▄█   role   ' + profile.headline.replace(/^Senior Software Engineer: /, 'Senior SWE · '),
  ' ▄ █ █  █   loc    ' + profile.location,
  ' ▀▀  ▀  ▀   stack  Java · Rails · Python · TypeScript · AWS',
  '            certs  ' + certificates.length + ' · theme Signal · shell editor (direction A)',
];

// `top`: one process per role. Current roles are Running, past ones Sleeping.
const top = [
  '  PID S COMMAND          WHERE',
  ...experience.slice(0, 5).map((e, i) => {
    const cmd = (e.techStack[0] ?? e.role).toLowerCase().replace(/\s+/g, '-').slice(0, 16).padEnd(16);
    const state = e.endDate === 'Present' ? 'R' : 'S';
    return `${String(1021 + i * 37).padStart(5)} ${state} ${cmd} ${e.company.replace(/ \(.*\)$/, '')}`;
  }),
];

const contactLinks = () => [
  <a href={profile.links.github} target="_blank" rel="noopener noreferrer">GitHub</a>,
  <a href={profile.links.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>,
  <a href={profile.links.email}>{profile.links.email.replace(/^mailto:/, '')}</a>,
];

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// `matrix`: 3 s of glyph rain over the terminal only, in the theme's glow colour.
function MatrixRain({ onDone }: { onDone: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) { onDone(); return; }
    const w = (canvas.width = canvas.clientWidth), h = (canvas.height = canvas.clientHeight);
    const glow = getComputedStyle(document.documentElement).getPropertyValue('--glow').trim() || '#5ee1ff';
    const bg = getComputedStyle(document.documentElement).getPropertyValue('--panel').trim() || '#0f1520';
    const cols = Math.floor(w / 12), drops = Array.from({ length: cols }, () => Math.random() * -20);
    const glyphs = 'アイウエオカキクケコ01{}[]<>/=;$';
    const end = performance.now() + 3000;
    let raf = 0;
    const frame = (now: number) => {
      ctx.globalAlpha = 0.25; ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
      ctx.globalAlpha = 1; ctx.fillStyle = glow; ctx.font = '12px "Geist Mono", monospace';
      drops.forEach((y, i) => {
        ctx.fillText(glyphs[(Math.random() * glyphs.length) | 0], i * 12, y * 14);
        drops[i] = y * 14 > h && Math.random() > 0.95 ? 0 : y + 1;
      });
      if (now < end) raf = requestAnimationFrame(frame); else onDone();
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [onDone]);
  return <canvas ref={ref} className="portfolio-terminal__matrix" aria-hidden="true" />;
}

function Prompt() {
  return <span className="portfolio-terminal__prompt" aria-hidden="true"><b>jose@portfolio</b>:~$</span>;
}

function runCommand(command: string): ReactNode[] {
  const [verb, ...args] = command.toLowerCase().split(/\s+/);
  const argument = args.join(' ');

  if (verb === 'sudo') {
    return argument.startsWith('hire')
      ? ['[sudo] password for recruiter: ••••••••', 'access granted ✓ · open a channel:', ...contactLinks()]
      : ['jose is not in the sudoers file. This incident will be reported.', 'hint: sudo hire-jose'];
  }

  if (verb === 'cd' || verb === 'open') {
    const section = sections.find(({ file, short }) => argument === file || argument === short);
    if (!section) return [`file not found: ${argument || '<file>'} · try ls`];
    scrollToSection(section.id);
    return [];
  }

  switch ([verb, argument].filter(Boolean).join(' ')) {
    case 'help':
      return help;
    case 'whoami':
      return [identity];
    case 'ls':
      return [files.join('  ')];
    case 'cat about.md':
      return [profile.bio];
    case 'git log':
      scrollToSection('history');
      return [];
    case 'contact':
      return contactLinks();
    case 'neofetch':
      return neofetch;
    case 'top':
      return top;
    case 'projects':
      return projects.filter(({ tier }) => tier === 'feature').map(({ title }) => title);
    default:
      return [`command not found: ${command} · try help`];
  }
}

export default function Terminal() {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const outputRef = useRef<HTMLDivElement>(null);
  const resumeRef = useRef<HTMLAnchorElement>(null);
  const history = useRef<string[]>([]);
  const historyCursor = useRef(0);
  const draft = useRef('');
  const [input, setInput] = useState('');
  const [transcript, setTranscript] = useState<{ command: string; lines: ReactNode[] }[]>([
    { command: 'whoami', lines: [identity] },
  ]);
  const [matrix, setMatrix] = useState(false);
  const endMatrix = useCallback(() => setMatrix(false), []);

  useEffect(() => {
    const output = outputRef.current;
    if (output) output.scrollTop = output.scrollHeight;
  }, [transcript]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const command = input.trim();
    if (!command) return;

    history.current.push(command);
    historyCursor.current = history.current.length;
    draft.current = '';
    setInput('');

    const normalized = command.toLowerCase().replace(/\s+/g, ' ');
    if (normalized === 'clear') {
      setTranscript([]);
      return;
    }

    if (normalized === 'matrix') {
      const still = reducedMotion();
      if (!still) setMatrix(true);
      setTranscript((previous) => [...previous, { command, lines: [still ? 'wake up, neo… (skipped: reduced motion)' : 'wake up, neo…'] }]);
      return;
    }

    const lines = normalized === 'open resume' ? [] : runCommand(command);
    if (normalized === 'open resume') resumeRef.current?.click();
    setTranscript((previous) => [...previous, { command, lines }]);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing) return;

    if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      event.preventDefault();
      const end = history.current.length;
      if (historyCursor.current === end) draft.current = input;
      const offset = event.key === 'ArrowUp' ? -1 : 1;
      historyCursor.current = Math.max(0, Math.min(end, historyCursor.current + offset));
      setInput(history.current[historyCursor.current] ?? draft.current);
    }

    if (event.key === 'Tab' && !event.shiftKey && !event.ctrlKey && !event.metaKey && !event.altKey) {
      const match = /^(\s*(?:cd|open|cat)\s+)(\S*)$/i.exec(input);
      if (!match || event.currentTarget.selectionEnd !== input.length) return;
      const [, prefix, partial] = match;
      const candidates = sections.filter(({ file, short }) =>
        file.startsWith(partial.toLowerCase()) || short.startsWith(partial.toLowerCase()),
      );
      if (candidates.length === 1 && candidates[0].file !== partial) {
        event.preventDefault();
        setInput(prefix + candidates[0].file);
      }
    }
  }

  return (
    <div
      className="portfolio-terminal"
      onClick={(event) => {
        if (event.target instanceof Element && !event.target.closest('a, input') && !window.getSelection()?.toString()) {
          inputRef.current?.focus({ preventScroll: true });
        }
      }}
    >
      <div className="portfolio-terminal__output" ref={outputRef} aria-live="polite" role="log" aria-label="Terminal output" data-lenis-prevent>
        <div className="portfolio-terminal__transcript">
          {transcript.map(({ command, lines }, index) => (
            <div key={index}>
              <div><Prompt /> {command}</div>
              {lines.map((line, lineIndex) => <div key={lineIndex} className="portfolio-terminal__line">{line}</div>)}
            </div>
          ))}
        </div>
      </div>
      <form className="portfolio-terminal__form" onSubmit={submit}>
        <Prompt />
        <div className="portfolio-terminal__entry">
          <label className="portfolio-terminal__label" htmlFor={inputId}>Terminal command</label>
          <input
            id={inputId}
            ref={inputRef}
            value={input}
            onChange={(event) => {
              setInput(event.target.value);
              historyCursor.current = history.current.length;
            }}
            onKeyDown={handleKeyDown}
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            enterKeyHint="go"
          />
          {!input && (
            <span className="portfolio-terminal__hint" aria-hidden="true">
              try: help, ls<span className="portfolio-terminal__hint-log">, git log</span>
              <span className="portfolio-terminal__hint-resume">, open resume</span>
            </span>
          )}
        </div>
      </form>
      <a ref={resumeRef} href={cvEnglish} download="CVEnglishJoseAuyon.pdf" hidden />
      {matrix && <MatrixRain onDone={endMatrix} />}
    </div>
  );
}
