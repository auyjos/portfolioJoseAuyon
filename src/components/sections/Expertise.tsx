import { skillCategories } from '../../data/skills';
import '../../assets/styles/Expertise.scss';

// stack.json: skills rendered as a (commented) JSON document. Plain text, so it's
// copyable and screen readers read it as a list of strings.
export default function Expertise() {
  return (
    <section id="expertise" className="stack">
      <p className="section-hud">// stack.json</p>
      <h2 className="section-title">Stack</h2>
      <p className="section-cmd"><span className="p">$</span> cat stack.json</p>

      <pre className="stack-json" tabIndex={0} aria-label="Technical skills by area">
        <code>
          <span className="pun">{'{'}</span>{'\n'}
          {skillCategories.map((c, i) => (
            <span key={c.id} className="stack-entry">
              <span className="com">{`// ${c.description}`}</span>
              <span className="stack-line">
                <span className="key">"{c.title}"</span><span className="pun">: [</span>
                {c.technologies.map((t, k) => (
                  <span key={t}><span className="str">"{t}"</span>{k < c.technologies.length - 1 && <span className="pun">, </span>}</span>
                ))}
                <span className="pun">]{i < skillCategories.length - 1 ? ',' : ''}</span>
              </span>
            </span>
          ))}
          <span className="pun">{'}'}</span>
        </code>
      </pre>
    </section>
  );
}
