import { Fragment, useState } from 'react';
import { experience, type ExperienceEntry, type SubProject } from '../../data/experience';
import TechChip from '../ui/TechChip';
import '../../assets/styles/Timeline.scss';

const AUTHOR = 'José Auyón';

const HTEC_HIGHLIGHTS = [
  'DRI for a media ingestion & delivery platform: architecture, releases, production ops',
  'Incident root-cause analysis and live-event on-call',
  'Primary technical contact for international integrations',
  'Query performance: indexing, projections, batch operations',
  'Proposed and secured a dedicated integration environment',
];

interface Commit {
  id: string;
  hash: string;
  entry: ExperienceEntry;
  project?: SubProject;
  slug?: string;
}

function shortHash(id: string) {
  let hash = 0x811c9dc5;
  for (const char of id) {
    hash = Math.imul(hash ^ char.charCodeAt(0), 0x01000193);
  }
  return (hash & 0xfffffff).toString(16).padStart(7, '0');
}

function projectSlug(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

const log = experience.map((entry) => ({
  commit: { id: entry.id, hash: shortHash(entry.id), entry },
  branches: (entry.subProjects ?? []).map((project) => {
    const slug = projectSlug(project.name);
    const id = `${entry.id}/${slug}`;
    return { id, hash: shortHash(id), entry, project, slug };
  }),
}));

function logDates({ startDate, endDate }: ExperienceEntry) {
  const startYear = startDate.slice(-4);
  const start = startYear === endDate.slice(-4) ? startDate.slice(0, -5) : startDate;
  return `${start || startDate} → ${endDate === 'Present' ? 'now' : endDate}`;
}

function logMessage({ entry, project, slug }: Commit) {
  return project ? `feat(${slug}): ${project.name}` : `${entry.role} @ ${entry.company}`;
}

function displayCompany({ company }: ExperienceEntry) {
  return company.replace(/ \(formerly .+\)$/, '');
}

function CommitRow({ commit, selected, onSelect }: {
  commit: Commit;
  selected: boolean;
  onSelect: () => void;
}) {
  const message = logMessage(commit);
  const head = commit.id === log[0].commit.id;
  const tags = commit.project ? [] : commit.entry.tags ?? [];
  const refs = [...(head ? ['HEAD → main'] : []), ...tags.map((tag) => `tag: ${tag}`)];
  const subject = refs.length ? `(${refs.join(', ')}) ${message}` : message;

  return (
    <button
      type="button"
      className="experience-row"
      aria-pressed={selected}
      aria-controls="experience-diff"
      onClick={onSelect}
    >
      <span className="experience-graph" aria-hidden="true">
        {commit.project ? '| *' : <span>*</span>}
      </span>
      <span className="experience-hash" aria-hidden="true">{commit.hash}</span>
      <span className="experience-message" title={subject}>
        {refs.length > 0 && <span className="experience-ref">({refs.join(', ')}) </span>}
        {message}
      </span>
      {!commit.project && <span className="experience-date">{logDates(commit.entry)}</span>}
    </button>
  );
}

function CommitDiff({ commit }: { commit: Commit }) {
  const { entry, project, id, hash } = commit;
  const [description, promotion] = entry.description.split(' Promoted from ');
  const isHtecOverview = !project && entry.id === 'htec';
  const highlights = project?.accomplishments ?? (isHtecOverview
    ? HTEC_HIGHLIGHTS
    : entry.subProjects?.flatMap(({ name, accomplishments }) =>
      accomplishments.map((accomplishment) => `${name}: ${accomplishment}`)
    ) ?? []);
  const files = project?.tech ?? entry.techStack;
  const paths = files[0] === 'Java' && files[1] === 'Spring Boot'
    ? ['Java/Spring Boot', ...files.slice(2)]
    : files;

  return (
    <>
      <div className="experience-meta">
        <span className="experience-meta-commit">commit <span className="experience-hash">{hash}</span></span>
        {project ? (
          <span>Branch: {id}</span>
        ) : (
          <>
            <span>Author: {AUTHOR} · {entry.location}</span>
            <span className="experience-meta-date">Date: {entry.startDate} → {entry.endDate}</span>
          </>
        )}
      </div>
      <h3 className="experience-diff-title">
        <span>{project?.name ?? entry.role}</span>
        <small>{project ? displayCompany(entry) : entry.company}</small>
      </h3>
      {!project && promotion && (
        <p className="experience-promotion"><span aria-hidden="true">⬆</span> Promoted from {promotion}</p>
      )}
      {!project && <p className="experience-description">{description}</p>}
      {highlights.length > 0 && (
        <div className="experience-hunk">
          <div className="experience-hunk-heading">@@ {project || isHtecOverview ? 'highlights' : 'branches'} @@</div>
          <ul>
            {highlights.map((highlight) => (
              <li key={highlight}><span aria-hidden="true">+</span>{highlight}</li>
            ))}
          </ul>
        </div>
      )}
      {paths.length > 0 && (
        <div className="experience-files" aria-label="Technologies">
          {paths.map((path) => (
            <TechChip key={path} label={path.toLowerCase().replaceAll(' ', '-')} />
          ))}
        </div>
      )}
    </>
  );
}

export default function Timeline() {
  const [selected, setSelected] = useState<Commit>(log[0].commit);

  return (
    <section id="history" className="experience-section" aria-labelledby="experience-title">
      <header className="experience-heading">
        <p className="experience-hud">// experience.log</p>
        <h2 className="section-title" id="experience-title">Experience</h2>
        <p className="experience-command">
          <span>$</span> git log --graph --oneline --author=<span>"{AUTHOR}"</span>
        </p>
      </header>

      <div className="experience-columns">
        <div className="experience-log" role="group" aria-label="Experience commits">
          {log.map(({ commit, branches }) => (
            <Fragment key={commit.id}>
              <CommitRow commit={commit} selected={selected.id === commit.id} onSelect={() => setSelected(commit)} />
              {branches.length > 0 && (
                <>
                  <div className="experience-edge" aria-hidden="true">{'|\\'}</div>
                  {branches.map((branch) => (
                    <CommitRow
                      key={branch.id}
                      commit={branch}
                      selected={selected.id === branch.id}
                      onSelect={() => setSelected(branch)}
                    />
                  ))}
                  <div className="experience-edge" aria-hidden="true">|/</div>
                </>
              )}
            </Fragment>
          ))}
        </div>
        <article className="experience-diff" id="experience-diff" aria-live="polite" aria-atomic="true">
          <CommitDiff commit={selected} />
        </article>
      </div>

      <div className="experience-accordion">
        {log.map(({ commit, branches }, index) => (
          <details key={commit.id} open={index === 0}>
            <summary>
              <span className="experience-node" aria-hidden="true">*</span>
              <span className="experience-summary">
                <strong>{commit.entry.role}</strong>
                <span>
                  <span className="experience-hash" aria-hidden="true">{commit.hash} · </span>
                  {commit.entry.company} · {logDates(commit.entry)}
                </span>
              </span>
            </summary>
            <div className="experience-inner">
              <CommitDiff commit={commit} />
              {branches.length > 0 && (
                <details className="experience-branch-list">
                  <summary>{branches.length} branches</summary>
                  <div className="experience-branches">
                    {branches.map((branch) => (
                      <details key={branch.id}>
                        <summary>
                          <span className="experience-graph" aria-hidden="true">| *</span>
                          <span>
                            <span className="experience-hash" aria-hidden="true">{branch.hash} </span>
                            {logMessage(branch)}
                          </span>
                        </summary>
                        <div className="experience-inner">
                          <CommitDiff commit={branch} />
                        </div>
                      </details>
                    ))}
                  </div>
                </details>
              )}
            </div>
          </details>
        ))}
      </div>
    </section>
  );
}
