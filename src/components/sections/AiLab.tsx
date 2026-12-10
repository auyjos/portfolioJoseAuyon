import { aiLabCells, type AiLabCell, type AiLabLabel } from '../../data/aiLab';
import { projects, type Project } from '../../data/projects';
import TechChip from '../ui/TechChip';
import '../../assets/styles/AiLab.scss';

const labelStyles: Record<AiLabLabel, string> = {
  production: 'accent',
  certified: 'certified',
  coursework: 'coursework',
  research: 'research',
  experiment: 'experiment',
  'daily practice': 'accent',
};

const labels = Array.from(new Set(aiLabCells.flatMap((cell) => cell.labels)));
const projectsById = new Map(projects.map((project) => [project.id, project]));

function collaborationLabel(project: Project) {
  if (project.collaboration === 'team') {
    const size = project.context?.match(/\bteam of (\d+)\b/i)?.[1];
    return size ? `team of ${size}` : 'team';
  }

  return project.collaboration === 'solo' ? 'solo' : undefined;
}

function LabelBadge({ label }: { label: AiLabLabel }) {
  return <span className={`ai-lab-badge ai-lab-badge--${labelStyles[label]}`}>{label}</span>;
}

function NotebookCode({ code }: { code: string }) {
  // Alternate plain text with comments, strings and function names in these snippets.
  const parts = code.split(/(#[^\n]*|"[^"\n]*"|\b[A-Za-z_]\w*(?=\())/);

  return (
    <pre className="ai-lab-code" tabIndex={0} aria-label="Illustrative Python code">
      <code>
        {parts.map((part, index) => {
          if (index % 2 === 0) return part;

          const kind = part.startsWith('#') ? 'comment' : part.startsWith('"') ? 'string' : 'function';
          return <span key={index} className={`ai-lab-code-${kind}`}>{part}</span>;
        })}
      </code>
    </pre>
  );
}

function NotebookCell({ cell, number }: { cell: AiLabCell; number: number }) {
  const linkedProjects = (cell.projectIds ?? [])
    .map((id) => projectsById.get(id))
    .filter((project) => project !== undefined);
  const collaborators = new Set(linkedProjects.map(collaborationLabel));
  const liveDemo = linkedProjects.find((project) => project.liveUrl);
  const repositories = linkedProjects.filter((project) => project.githubUrl);

  return (
    <article className={`ai-lab-cell${cell.code ? ' ai-lab-cell--wide' : ''}`}>
      <span className="ai-lab-index">In [{number}]:</span>
      <div className="ai-lab-cell-body">
        <div className="ai-lab-cell-heading">
          <h3>{cell.title}</h3>
          {cell.labels.map((label) => <LabelBadge key={label} label={label} />)}
          {Array.from(collaborators, (label) =>
            label && <span key={label} className="ai-lab-badge">{label}</span>
          )}
          {liveDemo && (
            <a className="ai-lab-badge ai-lab-badge--live" href={liveDemo.liveUrl} target="_blank" rel="noreferrer">
              ▶ live demo
            </a>
          )}
        </div>
        <p>{cell.body}</p>
        {cell.code && <NotebookCode code={cell.code} />}
        <div className="ai-lab-chips">
          {cell.chips.map((chip) => <TechChip key={chip} label={chip} />)}
        </div>
        {repositories.length > 0 && (
          <div className="ai-lab-repositories">
            {repositories.map((project) => (
              <a
                key={project.id}
                href={project.githubUrl}
                target="_blank"
                rel="noreferrer"
                aria-label={`${project.title} on GitHub`}
              >
                github →
              </a>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}

export default function AiLab() {
  return (
    <section id="ai-lab" className="ai-lab" aria-labelledby="ai-lab-title">
      <header className="ai-lab-header">
        <p className="ai-lab-hud">// ai-lab.ipynb</p>
        <h2 id="ai-lab-title" className="section-title">AI / ML Lab</h2>
        <p className="ai-lab-kernel">
          <span className="ai-lab-kernel-status">● kernel: python 3</span>
          {' · '}{aiLabCells.length} cells{' · '}
          every cell is labelled by where the work happened and who built it
        </p>
        <ul className="ai-lab-legend" aria-label="Notebook labels">
          {labels.map((label) => <li key={label}><LabelBadge label={label} /></li>)}
        </ul>
      </header>
      <div className="ai-lab-cells">
        {aiLabCells.map((cell, index) => <NotebookCell key={cell.id} cell={cell} number={index + 1} />)}
      </div>
    </section>
  );
}
