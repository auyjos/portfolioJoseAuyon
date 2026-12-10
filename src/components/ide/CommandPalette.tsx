import { useEffect, useId, useRef, useState } from 'react';
import type { KeyboardEvent, MouseEvent } from 'react';
import cvEnglish from '../../_someFolder/CVEnglishJoseAuyon.pdf';
import { profile } from '../../data/profile';
import { projects } from '../../data/projects';
import { sections, scrollToSection } from '../../data/sections';
import { toggleTheme } from '../../hooks/useTheme';
import '../../assets/styles/CommandPalette.scss';

export const PALETTE_OPEN_EVENT = 'palette:open';

export function openCommandPalette(event?: MouseEvent<HTMLElement>) {
  window.dispatchEvent(new CustomEvent(PALETTE_OPEN_EVENT, { detail: event?.currentTarget }));
}

type Item = {
  id: string;
  label: string;
  alias?: string;
  icon: string;
  run: () => void | Promise<string>;
};

function openExternal(url: string) {
  window.open(url, '_blank', 'noopener,noreferrer');
}

async function copyEmail() {
  try {
    await navigator.clipboard.writeText(profile.links.email.replace(/^mailto:/, ''));
    return 'Email copied';
  } catch {
    return 'Could not copy email';
  }
}

const groups: { label: string; items: Item[] }[] = [
  {
    label: 'Go to file',
    items: sections.map(({ id, file, short, icon }) => ({
      id: `file-${id}`,
      label: file,
      alias: short,
      icon,
      run: () => scrollToSection(id),
    })),
  },
  {
    label: 'Projects',
    items: projects.flatMap(({ id, title, tier, liveUrl, githubUrl }) => {
      const url = liveUrl || githubUrl;
      return tier === 'feature' && url
        ? [{ id: `project-${id}`, label: title, icon: '↗', run: () => openExternal(url) }]
        : [];
    }),
  },
  {
    label: 'Actions',
    items: [
      { id: 'toggle-theme', label: 'Toggle theme', alias: 'dark light', icon: '◐', run: toggleTheme },
      {
        id: 'download-resume',
        label: 'Download resume',
        alias: 'resume.pdf CV',
        icon: '↓',
        run: () => {
          const link = document.createElement('a');
          link.href = cvEnglish;
          link.download = 'CVEnglishJoseAuyon.pdf';
          link.click();
        },
      },
      { id: 'copy-email', label: 'Copy email', icon: '⧉', run: copyEmail },
      { id: 'open-github', label: 'Open GitHub', icon: '↗', run: () => openExternal(profile.links.github) },
      { id: 'open-linkedin', label: 'Open LinkedIn', icon: '↗', run: () => openExternal(profile.links.linkedin) },
    ],
  },
];

export default function CommandPalette() {
  const id = useId();
  const listId = `${id}-results`;
  const dialogRef = useRef<HTMLDialogElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const session = useRef(0);
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [status, setStatus] = useState('');
  const filter = query.trim().toLowerCase();
  const visibleGroups = groups.map(({ label, items }) => ({
    label,
    items: items.filter((item) => `${item.label} ${item.alias ?? ''}`.toLowerCase().includes(filter)),
  }));
  const results = visibleGroups.flatMap(({ items }) => items);
  const selectedId = results[selectedIndex]?.id;

  useEffect(() => {
    function open(trigger?: HTMLElement) {
      const dialog = dialogRef.current;
      if (!dialog || dialog.open) return;
      const focused = document.activeElement;
      opener.current = trigger ?? (focused instanceof HTMLElement ? focused : null);
      session.current += 1;
      setQuery('');
      setSelectedIndex(0);
      setStatus('');
      dialog.showModal();
      searchRef.current?.focus();
      if (resultsRef.current) resultsRef.current.scrollTop = 0;
    }

    function handleShortcut(event: globalThis.KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        open();
      }
    }

    function handleOpenEvent(event: Event) {
      open(event instanceof CustomEvent && event.detail instanceof HTMLElement ? event.detail : undefined);
    }

    window.addEventListener('keydown', handleShortcut);
    window.addEventListener(PALETTE_OPEN_EVENT, handleOpenEvent);
    return () => {
      window.removeEventListener('keydown', handleShortcut);
      window.removeEventListener(PALETTE_OPEN_EVENT, handleOpenEvent);
    };
  }, []);

  function restoreFocus() {
    if (dialogRef.current?.open) return;
    opener.current?.focus({ preventScroll: true });
    opener.current = null;
  }

  async function run(item: Item) {
    const currentSession = session.current;
    const outcome = item.run();
    if (!outcome) {
      dialogRef.current?.close();
      return;
    }

    const message = await outcome;
    if (dialogRef.current?.open && session.current === currentSession) setStatus(message);
  }

  function handleSearchKey(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing || results.length === 0) return;

    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const offset = event.key === 'ArrowDown' ? 1 : -1;
      const next = (selectedIndex + offset + results.length) % results.length;
      setSelectedIndex(next);
      document.getElementById(`${id}-${results[next].id}`)?.scrollIntoView({ block: 'nearest' });
    }

    if (event.key === 'Enter') {
      event.preventDefault();
      void run(results[selectedIndex]);
    }
  }

  function handleBackdropClick(event: MouseEvent<HTMLDialogElement>) {
    if (event.target !== event.currentTarget) return;
    const { left, right, top, bottom } = event.currentTarget.getBoundingClientRect();
    if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) {
      event.currentTarget.close();
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className="portfolio-palette"
      aria-label="Command palette"
      onClose={restoreFocus}
      onClick={handleBackdropClick}
    >
      <div className="portfolio-palette__panel">
        <div className="portfolio-palette__header">
          <input
            ref={searchRef}
            role="combobox"
            aria-label="Search commands"
            aria-expanded="true"
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={selectedId ? `${id}-${selectedId}` : undefined}
            placeholder="Search files, projects, actions…"
            value={query}
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            onChange={(event) => {
              setQuery(event.target.value);
              setSelectedIndex(0);
              setStatus('');
              if (resultsRef.current) resultsRef.current.scrollTop = 0;
            }}
            onKeyDown={handleSearchKey}
          />
          <button type="button" aria-label="Close command palette" onClick={() => dialogRef.current?.close()}>×</button>
        </div>
        <div
          id={listId}
          className="portfolio-palette__results"
          ref={resultsRef}
          role="listbox"
          aria-label="Commands"
          data-lenis-prevent
        >
          {visibleGroups.filter(({ items }) => items.length > 0).map(({ label, items }) => (
            <div key={label} role="group" aria-label={label}>
              <div className="portfolio-palette__group-label" aria-hidden="true">{label}</div>
              {items.map((item) => (
                <div
                  key={item.id}
                  id={`${id}-${item.id}`}
                  className="portfolio-palette__option"
                  role="option"
                  aria-selected={item.id === selectedId}
                  onMouseMove={() => setSelectedIndex(results.indexOf(item))}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => void run(item)}
                >
                  <span aria-hidden="true">{item.icon}</span>
                  {item.label}
                </div>
              ))}
            </div>
          ))}
        </div>
        <div className="portfolio-palette__status" role="status">{status || (results.length === 0 ? 'No matching commands' : '')}</div>
      </div>
    </dialog>
  );
}
