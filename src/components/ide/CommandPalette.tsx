// Placeholder. Ticket T4 (Codex) implements the Ctrl/Cmd+K command palette here.
// Contract used by the shell, keep it stable:
//   - default export <CommandPalette /> is mounted once by IdeShell
//   - openCommandPalette() opens it from anywhere (the top-bar button calls it)
export const PALETTE_OPEN_EVENT = 'palette:open';

export function openCommandPalette() {
  window.dispatchEvent(new Event(PALETTE_OPEN_EVENT));
}

export default function CommandPalette() {
  return null;
}
