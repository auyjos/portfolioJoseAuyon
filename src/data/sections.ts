// The page's sections, presented as files in the editor shell.
// Order = page order = tab order. `id` is the DOM id of the section element.
export const sections = [
  { id: 'hero', file: 'about.md', short: 'about', icon: '◆' },
  { id: 'history', file: 'experience.log', short: 'log', icon: '⎇' },
  { id: 'ai-lab', file: 'ai-lab.ipynb', short: 'ai', icon: '∑' },
  { id: 'projects', file: 'projects/', short: 'projects', icon: '▤' },
  { id: 'expertise', file: 'stack.json', short: 'stack', icon: '{}' },
  { id: 'contact', file: 'contact.sh', short: 'contact', icon: '$' },
] as const;

export type SectionId = (typeof sections)[number]['id'];

export function scrollToSection(id: SectionId | string) {
  const section = document.getElementById(id);
  if (!section) return;
  section.scrollIntoView({ behavior: 'smooth', block: 'start' });
  // Editor-style "jumped to file" flash on the section heading once the scroll lands.
  const heading = section.querySelector<HTMLElement>('.section-title, h1');
  if (!heading) return;
  window.setTimeout(() => {
    heading.classList.remove('is-flash');
    void heading.offsetWidth; // restart the animation on repeat jumps
    heading.classList.add('is-flash');
  }, 450);
}
