import { certificates } from '../../data/certificates';
import * as images from '../../assets/images';
import '../../assets/styles/Certificates.scss';

// certs.yml: one YAML block per credential. "view" opens the certificate image when we have one.
const imageMap: Record<string, string | undefined> = { ...images };

export default function Certificates() {
  return (
    <section id="credentials" className="certs" aria-labelledby="certs-title">
      <p className="section-hud">// certs.yml</p>
      <h2 id="certs-title" className="section-title">Credentials</h2>
      <ul className="certs-list">
        {certificates.map((c) => {
          const img = c.image ? imageMap[c.image] : undefined;
          return (
            <li key={c.id} className="cert">
              <span className="cert-line"><span className="dash">- </span><span className="k">name:</span> <span className="v">{c.title}</span></span>
              <span className="cert-line"><span className="k">  issuer:</span> {c.provider}</span>
              <span className="cert-line"><span className="k">  tag:</span> <span className="tag">{c.category}</span>
                {img && <> · <a href={img} target="_blank" rel="noreferrer">view ↗</a></>}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
