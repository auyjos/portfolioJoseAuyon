export interface SubProject {
  name: string;
  /** Short conventional-commit scope shown in the git log, e.g. feat(media). */
  scope?: string;
  tech: string[];
  accomplishments: string[];
}

export interface ExperienceEntry {
  id: string;
  role: string;
  company: string;
  location: string;
  startDate: string;
  endDate: string;
  description: string;
  techStack: string[];
  tags?: string[];
  /** Short overview bullets for the role's own diff panel (falls back to sub-project lines). */
  highlights?: string[];
  subProjects?: SubProject[];
}

export const experience: ExperienceEntry[] = [
  {
    id: 'htec',
    tags: ['senior'],
    highlights: [
      'DRI for a media ingestion & delivery platform: architecture, releases, production ops',
      'Incident root-cause analysis and live-event on-call',
      'Primary technical contact for international integrations',
      'Query performance: indexing, projections, batch operations',
      'Proposed and secured a dedicated integration environment',
    ],
    role: 'Senior Software Engineer',
    company: 'HTEC Group (formerly Cognits)',
    location: 'Remote',
    startDate: 'Sep 2025',
    endDate: 'Present',
    description: 'Engineering owner for enterprise media & entertainment platforms: ingestion, validation and delivery pipelines in production. Promoted from Software Engineer to Senior Software Engineer in Oct 2026.',
    techStack: ['Java', 'Spring Boot', 'Ruby on Rails', 'SQL', 'GraphQL/Hasura', 'AWS', 'Docker', 'Jenkins'],
    subProjects: [
      {
        name: 'Enterprise Media & Entertainment Platforms',
        scope: 'media',
        tech: [
          'Java/Spring Boot', 'Ruby on Rails', 'SQL', 'GraphQL/Hasura', 'AWS (S3, ECS/Fargate)',
          'Docker', 'Jenkins', 'Datadog', 'Splunk', 'SonarQube',
        ],
        accomplishments: [
          'Directly responsible individual (DRI) for a media ingestion and delivery platform: architecture decisions, integration planning, releases and production operations',
          'Production incident root-cause analysis and live-event on-call: triage, recovery and stakeholder communication',
          'Primary technical contact for cross-team and international integrations; translate partner requirements into implementation plans',
          'Database and query performance work: indexing, projections and batch operations on high-volume refresh workflows',
          'Proposed and secured a dedicated integration/test environment, then supported its rollout',
        ],
      },
      {
        name: 'Fintech platform (multi-tenant)',
        scope: 'fintech',
        tech: ['PHP/CodeIgniter', 'JavaScript', 'AWS'],
        accomplishments: [
          'Resolved validation, registration and onboarding defects, including email/OTP flows; coordinated releases',
        ],
      },
      {
        name: 'Investment-tech platform',
        scope: 'invest-tech',
        tech: ['React/Next.js', 'FastAPI', 'PostgreSQL', 'S3'],
        accomplishments: [
          'Helped recover a partially non-functional product: frontend/backend integration, auth/RBAC, document workflows, deployment and CI/CD',
        ],
      },
      {
        name: 'Advisory firm website',
        scope: 'advisory-site',
        tech: ['WordPress/Elementor', 'PHP'],
        accomplishments: [
          'Led development with reusable components, worked directly with the client, deployed across environments including DNS and migration',
        ],
      },
    ],
  },
  {
    id: 'pixel',
    role: 'Software Developer',
    company: 'Pixel Productions',
    location: 'Remote',
    startDate: 'Jun 2025',
    endDate: 'Sep 2025',
    description: 'Automated bulk product and stock management through the Shopify APIs. Built Liquid storefront features (banners, discount dates, announcements) and internal tools with Next.js, Firebase and Laravel APIs.',
    techStack: ['Shopify', 'Liquid', 'Next.js', 'Firebase', 'Laravel', 'JavaScript'],
  },
  {
    id: 'kgcc',
    role: 'Full Stack Developer',
    company: 'Korean-Guatemalan Chamber of Commerce',
    location: 'Guatemala',
    startDate: 'Nov 2023',
    endDate: 'Mar 2024',
    description: 'Built member registration and business-management workflows. Contributed to architecture and UI/UX decisions; mentored junior developers.',
    techStack: ['React', 'Node.js', 'Express', 'MongoDB'],
  },
  {
    id: 'ceibillal',
    role: 'Software Developer',
    company: 'Granja El Ceibillal',
    location: 'Guatemala',
    startDate: 'Mar 2023',
    endDate: 'Nov 2023',
    description: 'Farm operations, monitoring and data-management software. Improved modularity, database design and deployment workflows.',
    techStack: ['React Native', 'Flask', 'AWS'],
  },
  {
    id: 'freelance',
    role: 'Independent Software Engineer & Consultant',
    company: 'Self-Employed',
    location: 'Remote',
    startDate: '2021',
    endDate: 'Present',
    description: 'Custom software, AI automation, IoT and cloud integrations for clients.',
    techStack: ['Python', 'TypeScript', 'Node.js', 'React Native', 'Go', 'Docker', 'AWS'],
    subProjects: [
      {
        name: 'IoT cold-chain monitoring platform',
        scope: 'cold-chain',
        tech: ['Python', 'Frappe/ERPNext', 'MariaDB', 'Redis', 'TypeScript', 'Docker', 'Web Bluetooth'],
        accomplishments: [
          'Direct Bluetooth sensor downloads, automatic temperature-excursion alerts, route-driven delivery monitoring, branded PDF compliance reports',
        ],
      },
      {
        name: 'CAD/BIM quantity takeoff pipeline',
        scope: 'cad-bim',
        tech: ['Python', 'IfcOpenShell', 'ezdxf', 'pytest'],
        accomplishments: [
          'Multi-format ingestion (DWG, RVT, IFC), quantity consolidation and de-duplication, file-aware caching, source-data auditing',
        ],
      },
      {
        name: 'Alina: AI legal-document processing',
        scope: 'alina',
        tech: ['Python', 'Flask', 'OCR', 'LLM APIs', 'AWS'],
        accomplishments: [
          'Document extraction pipeline with OCR, structured output and Excel report generation; agent evaluations for extraction quality',
        ],
      },
      {
        name: 'Aquacorp',
        scope: 'aquacorp',
        tech: ['Node.js', 'Express'],
        accomplishments: ['REST services for water-resource monitoring'],
      },
      {
        name: 'Educational game service',
        scope: 'edu-game',
        tech: ['React Native', 'Go', 'MongoDB'],
        accomplishments: ['Auth, progress persistence, mission-based learning'],
      },
    ],
  },
  {
    id: 'uvg-tutor',
    role: 'Computer Science Tutor',
    company: 'Universidad del Valle de Guatemala',
    location: 'Guatemala',
    startDate: '2021',
    endDate: '2025',
    description: 'One-to-one mentoring in programming, algorithms, debugging and problem solving.',
    techStack: [],
  },
];
