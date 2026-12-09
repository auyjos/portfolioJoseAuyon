export interface SkillCategory {
  id: string;
  title: string;
  icon: string;
  geometry: 'cube' | 'torus' | 'octahedron' | 'doubleHelix';
  technologies: string[];
  description: string;
}

export const skillCategories: SkillCategory[] = [
  {
    id: 'backend',
    title: 'Backend',
    icon: 'faCode',
    geometry: 'cube',
    technologies: [
      'Java', 'Spring Boot', 'Ruby on Rails', 'Python', 'FastAPI', 'Flask',
      'Node.js', 'Express', 'NestJS', 'Go', 'PHP',
    ],
    description: 'Backend services and APIs.',
  },
  {
    id: 'fullstack',
    title: 'Frontend & mobile',
    icon: 'faCode',
    geometry: 'cube',
    technologies: [
      'TypeScript', 'JavaScript', 'React', 'Next.js', 'React Native/Expo', 'WordPress', 'Shopify Liquid',
    ],
    description: 'Web, mobile and storefront development.',
  },
  {
    id: 'devops',
    title: 'Cloud & platform',
    icon: 'faCloud',
    geometry: 'torus',
    technologies: [
      'AWS (S3, EC2, ECS/Fargate, Lambda, IAM, CloudWatch, Bedrock)', 'Azure',
      'Docker', 'Terraform', 'Nginx', 'Jenkins', 'GitHub/GitLab CI',
    ],
    description: 'Cloud infrastructure, containers and delivery pipelines.',
  },
  {
    id: 'data',
    title: 'Data',
    icon: 'faDatabase',
    geometry: 'doubleHelix',
    technologies: [
      'PostgreSQL', 'MySQL', 'MariaDB', 'MongoDB', 'Redis', 'SQL', 'Pandas', 'query optimisation',
    ],
    description: 'Data storage, processing and query performance.',
  },
  {
    id: 'architecture-ops',
    title: 'Architecture & ops',
    icon: 'faCloud',
    geometry: 'torus',
    technologies: [
      'event-driven systems', 'concurrency', 'idempotency', 'API integration', 'OIDC',
      'RBAC', 'RCA', 'Datadog', 'Splunk', 'SonarQube',
    ],
    description: 'Integration architecture and production operations.',
  },
  {
    id: 'ai-ml',
    title: 'AI & testing',
    icon: 'faBrain',
    geometry: 'octahedron',
    technologies: [
      'OpenAI', 'Claude', 'Gemini', 'RAG', 'agent evaluations', 'MCP',
      'vector search', 'OCR', 'pytest', 'Vitest', 'JUnit', 'Jest',
    ],
    description: 'Applied AI, agent evaluations and automated testing.',
  },
];
