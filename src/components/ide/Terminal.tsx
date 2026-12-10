import { useEffect, useId, useRef, useState } from 'react';
import type { FormEvent, KeyboardEvent, ReactNode } from 'react';
import cvEnglish from '../../_someFolder/CVEnglishJoseAuyon.pdf';
import { profile } from '../../data/profile';
import { projects } from '../../data/projects';
import { sections, scrollToSection } from '../../data/sections';
import '../../assets/styles/Terminal.scss';

const identity = `${profile.headline} · ${profile.location}`;
const files = sections.map(({ file }) => file);
const help = [
  'whoami · ls · projects',
  'cd <file> · open <file>',
  'cat about.md · git log',
  'open resume · contact · clear',
  '↑/↓ history · Tab complete',
];

function Prompt() {
  return <span className="portfolio-terminal__prompt" aria-hidden="true"><b>jose@portfolio</b>:~$</span>;
}

function runCommand(command: string): ReactNode[] {
  const [verb, ...args] = command.toLowerCase().split(/\s+/);
  const argument = args.join(' ');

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
      return [
        <a href={profile.links.github} target="_blank" rel="noopener noreferrer">GitHub</a>,
        <a href={profile.links.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>,
        <a href={profile.links.email}>{profile.links.email.replace(/^mailto:/, '')}</a>,
      ];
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
    </div>
  );
}
