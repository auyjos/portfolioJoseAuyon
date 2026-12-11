import type { aiLabCells } from './aiLab';
import type { Certificate } from './certificates';
import type { experience } from './experience';
import type { projects } from './projects';

const CATEGORY: Record<Certificate['category'], string> = {
  ai: 'artificial intelligence, LLMs, agents, retrieval',
  backend: 'backend services and APIs',
  algorithm: 'algorithms and problem solving',
  programming: 'programming language fundamentals',
  cloud: 'cloud infrastructure',
  devops: 'DevOps, CI/CD, build and test pipelines',
  softskills: 'teamwork and meetings',
  framework: 'web framework',
  engineering: 'software engineering practice',
  database: 'SQL databases and queries',
};

interface CorpusSources {
  aiLabCells: typeof aiLabCells;
  certificates: Certificate[];
  experience: typeof experience;
  projects: typeof projects;
}

export function buildCredentialCorpus({ aiLabCells, certificates, experience, projects }: CorpusSources) {
  const roles = experience.flatMap((entry) => [
    {
      id: 'exp-' + entry.id,
      title: entry.role + ' @ ' + entry.company.replace(/ \(.*\)$/, ''),
      text: [entry.role, entry.company, entry.description, ...(entry.highlights ?? []), entry.techStack.join(', ')].join('. '),
    },
    ...(entry.subProjects ?? []).map((project) => ({
      id: 'exp-' + entry.id + '-' + (project.scope ?? project.name),
      title: project.name,
      text: [project.name, ...project.accomplishments, project.tech.join(', ')].join('. '),
    })),
  ]);
  return [
    ...roles.map((role) => ({ ...role, kind: 'work' as const, section: 'history', file: 'experience.log' })),
    ...projects.map((project) => ({
      id: 'proj-' + project.id,
      kind: 'work' as const,
      title: project.title,
      section: 'projects',
      file: 'projects/',
      text: [project.title, project.description, ...(project.highlights ?? []), project.techStack.join(', ')].join('. '),
    })),
    ...aiLabCells.map((cell) => ({
      id: 'lab-' + cell.id,
      kind: 'work' as const,
      title: cell.title,
      section: 'ai-lab',
      file: 'ai-lab.ipynb',
      text: [cell.title, cell.body, cell.chips.join(', ')].join('. '),
    })),
    ...certificates.map((certificate) => ({
      id: 'cert-' + certificate.id,
      kind: 'cert' as const,
      title: certificate.title,
      section: 'credentials',
      file: 'certs.yml',
      text: CATEGORY[certificate.category] + '.',
    })),
  ];
}

export function embeddingText({ title, text }: { title: string; text: string }) {
  return title + '. ' + text;
}
