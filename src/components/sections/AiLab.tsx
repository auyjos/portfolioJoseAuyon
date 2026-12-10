import { aiLabCells } from '../../data/aiLab';

// Placeholder render so the ai-lab.ipynb tab has a target. Ticket T5 (Codex) replaces this
// with the notebook-cell design from the approved mockup.
export default function AiLab() {
  return (
    <section id="ai-lab" style={{ padding: '96px 48px' }}>
      <h2 className="section-title">AI / ML Lab</h2>
      <ul>
        {aiLabCells.map((c) => <li key={c.id}>{c.title}</li>)}
      </ul>
    </section>
  );
}
