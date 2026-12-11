import { useEffect, useRef, useState } from 'react';
import { certificates } from '../../data/certificates';
import { credentialPresets } from '../../data/credentialPresets';
import * as images from '../../assets/images';
import '../../assets/styles/CredentialSpace.scss';

type Space = typeof import('../credentials/CredentialPlot');
// A tab opened before a deploy asks for a chunk hash that no longer exists; Netlify's SPA
// fallback answers with index.html, so the import fails. Reload once to pick up the new build.
const loadSpace = () => import('../credentials/CredentialPlot').catch((error: unknown) => {
  let last = 0;
  try { last = Number(sessionStorage.getItem('chunk-reload')) || 0; } catch { /* storage blocked */ }
  if (Date.now() - last > 30_000) {
    try { sessionStorage.setItem('chunk-reload', String(Date.now())); } catch { /* storage blocked */ }
    location.reload();
  }
  throw error;
});
const imageMap: Record<string, string | undefined> = images;

export default function CredentialSpace() {
  const frame = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const latestAction = useRef(0);
  const [space, setSpace] = useState<Space>();
  const [mountPlot, setMountPlot] = useState(false);
  const [selection, setSelection] = useState({ id: certificates[0].id, focus: false });
  const [hits, setHits] = useState<string[]>([]);
  const selected = selection.id;
  const certificate = certificates.find(({ id }) => id === selected)!;
  const [issuer, date] = certificate.provider.split(' · ');
  const image = imageMap[certificate.image];

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      setMountPlot(true);
      void loadSpace().then(setSpace);
    }, { rootMargin: `${window.innerHeight}px` });
    observer.observe(frame.current!);
    return () => observer.disconnect();
  }, []);

  function select(id: string) {
    latestAction.current++;
    setSelection({ id, focus: true });
    if (!space) void loadSpace().then(setSpace);
  }

  async function search(query: string | number) {
    const action = ++latestAction.current;
    const module = space ?? await loadSpace();
    if (action !== latestAction.current) return;
    setSpace(module);
    const result = module.searchSpace(query);
    setHits(result.hits);
    if (result.credential) setSelection({ id: result.credential, focus: true });
  }

  return (
    <section id="credentials" className="credential-space" aria-labelledby="certs-title">
      <header className="credential-head">
        <div>
          <p className="section-hud">// certs.yml → <b>embedding space</b></p>
          <h2 id="certs-title" className="section-title">Credentials</h2>
          <p className="section-cmd"><span className="p">$</span> embed certs.yml experience.log projects/ ai-lab.ipynb | pca --dims 3</p>
        </div>
        <div className="credential-search">
          <form onSubmit={(event) => {
            event.preventDefault();
            void search(input.current!.value.trim());
          }}>
            <input ref={input} type="search" aria-label="Search credentials and work" placeholder="search certs + work (keyword)…" autoComplete="off" />
          </form>
          <div className="credential-presets">
            {credentialPresets.map((preset, i) => (
              <button key={preset} type="button" onClick={() => {
                input.current!.value = '';
                void search(i);
              }}>{preset}</button>
            ))}
          </div>
        </div>
      </header>
      <div className="credential-columns">
        <div className="credential-frame" ref={frame}>
          {mountPlot && space && <space.CredentialPlot selection={selection} select={select} hits={hits} />}
        </div>
        <div className="credential-side">
          <div className="credential-card" aria-live="polite">
            <span className="credential-label">$ git show {selected}</span>
            <h3>{certificate.title}</h3>
            <dl>
              <dt>issuer</dt><dd>{issuer}</dd>
              <dt>date</dt><dd>{date || '—'}</dd>
              <dt>tag</dt><dd className="credential-tag">{certificate.category}</dd>
            </dl>
            <div className="credential-evidence">
              <span className="credential-label">closest evidence in my work (cosine)</span>
              {space && <space.Evidence selected={selected} />}
            </div>
            {image && <a href={image} target="_blank" rel="noreferrer">view certificate ↗</a>}
          </div>
          <nav className="credential-list" aria-label="Credentials" data-lenis-prevent>
            <p className="credential-label">credentials · select to fly to it</p>
            {certificates.map(({ id, title, category }) => (
              <button key={id} type="button" aria-pressed={id === selected}
                className={hits.includes('cert-' + id) ? 'is-hit' : undefined} onClick={() => select(id)}>
                <span title={title}>{title}</span><span className="credential-tag">{category}</span>
              </button>
            ))}
          </nav>
        </div>
      </div>
    </section>
  );
}
