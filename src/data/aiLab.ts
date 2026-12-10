import type { ProjectId } from './projects';

export type AiLabLabel = 'production' | 'certified' | 'coursework' | 'research' | 'experiment' | 'daily practice';

export interface AiLabCell {
  id: string;
  title: string;
  labels: AiLabLabel[];
  body: string;
  chips: string[];
  projectIds?: ProjectId[];
  code?: string;
}

export const aiLabCells: AiLabCell[] = [
  {
    id: 'alina',
    title: 'Alina: AI legal-document processing',
    labels: ['production'],
    body: 'Document extraction pipeline: OCR, LLM extraction into structured output and Excel report generation, with agent evaluations for extraction quality and consistency.',
    chips: ['Python', 'Flask', 'OCR', 'LLM APIs', 'AWS'],
    code: `# pipeline shape (illustrative)
pipeline = OCR() >> LLMExtract(schema=LegalDocument) >> ExcelReport()
evals    = AgentEval(pipeline).check("extraction_quality", "consistency")`,
  },
  {
    id: 'aml',
    title: 'Money-laundering detection with Transformers',
    labels: ['coursework'],
    body: 'A team of three built a prototype that flags money-laundering patterns across a sender’s transaction history and identifies the transactions that drove each alert. A Transformer autoencoder scores anomalies using reconstruction error, and its encoder is reused in a supervised classifier compared against a from-scratch baseline. The Streamlit MVP shows an attention heatmap and plain-language explanations.',
    chips: ['PyTorch', 'Transformers', 'Streamlit'],
    projectIds: ['remittance-aml'],
    code: `# two-stage model
stage_a = TransformerAutoencoder().fit(normal_histories)   # reconstruction error → anomaly score
stage_b = Classifier(encoder=stage_a.encoder)             # transfer learning, ablated vs from-scratch
app     = streamlit(stage_a, stage_b, explain="attention heatmap + plain language")`,
  },
  {
    id: 'rag',
    title: 'RAG, search & agents',
    labels: ['certified'],
    body: 'Keyword, semantic and hybrid retrieval with evaluation, RAG pipelines, tool-using agents, MCP and vector search.',
    chips: ['Claude Certified Architect · Aug 2026', 'Boot.dev · RAG', 'Boot.dev · Build an AI Agent in Python'],
    projectIds: ['rag-search-engine', 'ai-coding-agent'],
  },
  {
    id: 'vision',
    title: 'Computer vision for poultry farms',
    labels: ['coursework'],
    body: 'A team of two built a prototype that estimates chicken weight from camera frames. YOLOv5 isolates the bird before a ResNet50 regressor uses the image and age and sex metadata to estimate its weight. The model was exported to TorchScript for inference with or without a GPU.',
    chips: ['PyTorch', 'ResNet50', 'YOLOv5'],
    projectIds: ['poultry-weight-cv'],
  },
  {
    id: 'quantum',
    title: 'Quantum compilation benchmark',
    labels: ['research'],
    body: 'A controlled Qiskit benchmark measured how complete, line and heavy-hex connectivity affect circuit compilation. It ran 1,080 compilations across four circuit families, six sizes, three topologies, three optimisation levels and five seeds. Compared with complete connectivity, the median two-qubit-depth penalty was 2.69× on a line and 2.91× on heavy-hex.',
    chips: ['Qiskit', 'Python'],
    projectIds: ['quantum-routing-overhead'],
  },
  {
    id: 'foundations',
    title: 'ML from first principles',
    labels: ['coursework'],
    body: 'Logistic regression, gradient descent (batch, SGD, mini-batch) and a perceptron implemented in pure NumPy, plus coursework in transformers, generative models and explainability.',
    chips: ['NumPy', 'PyTorch', 'explainability'],
  },
  {
    id: 'edge',
    title: 'Edge ML & hardware',
    labels: ['experiment'],
    body: 'Microcontroller ML explorations on Arduino, BLE bridges and a Raspberry Pi home lab.',
    chips: ['Arduino', 'BLE', 'Raspberry Pi'],
  },
  {
    id: 'agentic',
    title: 'Agentic engineering',
    labels: ['daily practice'],
    body: 'AI-assisted discovery-to-delivery workflows (structured requirements, estimates, implementation plans) and daily coding with Claude Code, Codex, Copilot and Cursor.',
    chips: ['Claude Code', 'Codex', 'MCP', 'n8n'],
  },
];
