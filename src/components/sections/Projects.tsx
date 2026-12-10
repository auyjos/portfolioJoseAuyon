import { projects, type Project } from '../../data/projects';
import TechChip from '../ui/TechChip';
import CategoryBadge from '../ui/CategoryBadge';
import '../../assets/styles/Projects.scss';

const CATEGORY_LABEL: Record<Project['category'], string> = {
  frontend: 'Frontend',
  backend: 'Backend',
  fullstack: 'Full stack',
  'ai-ml': 'AI / ML',
  systems: 'Systems',
  research: 'Research',
  'open-source': 'Open source',
  'open-source-contribution': 'OSS contribution',
};

const featured = projects.find((p) => p.featured);
const cards = projects.filter((p) => p.tier === 'feature' && !p.featured);
const more = projects.filter((p) => p.tier === 'more');

function Links({ project }: { project: Project }) {
  return (
    <div className="project-links">
      {project.liveUrl && <a className="is-live" href={project.liveUrl} target="_blank" rel="noreferrer">▶ live demo</a>}
      {project.githubUrl && <a href={project.githubUrl} target="_blank" rel="noreferrer">github →</a>}
      {project.videoUrl && <a href={project.videoUrl} target="_blank" rel="noreferrer">video →</a>}
    </div>
  );
}

// Tilt toward the cursor with a soft glint. Mouse/trackpad only, never under reduced motion.
const canTilt = () =>
  window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
  !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const MAX_TILT = 5; // degrees

function tilt(e: React.PointerEvent<HTMLElement>) {
  if (e.pointerType !== 'mouse' || !canTilt()) return;
  const el = e.currentTarget, r = el.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
  el.style.setProperty('--ry', `${(x - 0.5) * 2 * MAX_TILT}deg`);
  el.style.setProperty('--rx', `${(0.5 - y) * 2 * MAX_TILT}deg`);
  el.style.setProperty('--mx', `${x * 100}%`);
  el.style.setProperty('--my', `${y * 100}%`);
  el.classList.add('is-tilting');
}

function untilt(e: React.PointerEvent<HTMLElement>) {
  const el = e.currentTarget;
  el.classList.remove('is-tilting');
  el.style.removeProperty('--rx');
  el.style.removeProperty('--ry');
}

function Card({ project }: { project: Project }) {
  return (
    <article className={`project-card${project.featured ? ' is-featured' : ''}`} onPointerMove={tilt} onPointerLeave={untilt}>
      <div className="project-meta">
        <span className="project-path">projects/{project.id}/</span>
        <CategoryBadge category={CATEGORY_LABEL[project.category]} />
        {project.collaboration && project.collaboration !== 'solo' && (
          <span className="project-collab">{project.collaboration}</span>
        )}
        {project.featured && <span className="project-pin">★ featured</span>}
      </div>
      <h3 className="project-title">{project.title}</h3>
      <p className="project-description">{project.description}</p>
      {project.context && <p className="project-context">{project.context}</p>}
      {project.highlights?.length ? (
        <ul className="project-highlights">
          {project.highlights.map((h) => <li key={h}>{h}</li>)}
        </ul>
      ) : null}
      <div className="project-chips">
        {project.techStack.map((t) => <TechChip key={t} label={t} />)}
      </div>
      <Links project={project} />
    </article>
  );
}

export default function Projects() {
  return (
    <section id="projects" className="projects">
      <p className="section-hud">// projects/</p>
      <h2 className="section-title">Projects</h2>
      <p className="section-cmd"><span className="p">$</span> ls projects/ <span className="dim"># {projects.length} entries</span></p>

      {featured && <Card project={featured} />}

      <div className="projects-grid">
        {cards.map((p) => <Card key={p.id} project={p} />)}
      </div>

      <h3 className="projects-more-title"><span className="p">$</span> ls -la projects/more/</h3>
      <ul className="projects-more">
        {more.map((p) => (
          <li key={p.id}>
            <span className="perm" aria-hidden="true">-rw-r--r--</span>
            <span className="name">{p.title}</span>
            <span className="desc">{p.description}</span>
            <Links project={p} />
          </li>
        ))}
      </ul>
    </section>
  );
}
