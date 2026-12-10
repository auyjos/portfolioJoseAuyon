import { useEffect, useRef, useState } from 'react';
import { profile } from '../../data/profile';
import cvEnglish from '../../_someFolder/CVEnglishJoseAuyon.pdf';
import '../../assets/styles/Footer.scss';

// contact.sh: contact details as a tiny shell script; every value is a real link.
// "▶ run" types the script's output line by line (instant under reduced motion).
export default function Footer() {
  const email = profile.links.email.replace(/^mailto:/, '');
  const runLines: React.ReactNode[] = [
    <><span className="p">$</span> ./contact.sh</>,
    <>→ email     <a href={profile.links.email}>{email}</a> <span className="ok">✓</span></>,
    <>→ github    <a href={profile.links.github} target="_blank" rel="noreferrer">{profile.links.github.replace(/^https:\/\//, '')}</a> <span className="ok">✓</span></>,
    <>→ linkedin  <a href={profile.links.linkedin} target="_blank" rel="noreferrer">{profile.links.linkedin.replace(/^https:\/\//, '')}</a> <span className="ok">✓</span></>,
    <>→ resume    <a href={cvEnglish} download="CVEnglishJoseAuyon.pdf">./resume.pdf</a> <span className="ok">✓</span></>,
    <span className="com">exit 0 · pick a channel above</span>,
  ];
  const [shown, setShown] = useState(0);
  const timer = useRef(0);

  const run = () => {
    clearInterval(timer.current);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setShown(runLines.length); return; }
    setShown(1);
    timer.current = window.setInterval(() => {
      setShown((n) => {
        if (n + 1 >= runLines.length) clearInterval(timer.current);
        return Math.min(n + 1, runLines.length);
      });
    }, 280);
  };
  useEffect(() => () => clearInterval(timer.current), []);

  return (
    <footer id="contact" className="contact">
      <p className="section-hud">// contact.sh</p>
      <h2 className="section-title">Contact</h2>

      <div className="contact-panel">
        <pre className="contact-script" aria-label="Contact details">
          <code>
            <span className="com">#!/usr/bin/env bash</span>{'\n'}
            <span className="com"># reach out about backend, platform or applied-AI work</span>{'\n\n'}
            <span className="var">email</span>=<a href={profile.links.email}>"{email}"</a>{'\n'}
            <span className="var">github</span>=<a href={profile.links.github} target="_blank" rel="noreferrer">"{profile.links.github}"</a>{'\n'}
            <span className="var">linkedin</span>=<a href={profile.links.linkedin} target="_blank" rel="noreferrer">"{profile.links.linkedin}"</a>{'\n'}
            <span className="var">resume</span>=<a href={cvEnglish} download="CVEnglishJoseAuyon.pdf">"./resume.pdf"</a>{'\n\n'}
            <span className="fn">echo</span> <span className="str">"{profile.location}"</span>{'\n'}
            <span className="fn">exit</span> 0
          </code>
        </pre>

        <button type="button" className="contact-run" onClick={run}>
          {shown ? '↻ run again' : '▶ run ./contact.sh'}
        </button>

        {shown > 0 && (
          <div className="contact-output" role="log" aria-live="polite" aria-label="contact.sh output">
            {runLines.slice(0, shown).map((line, i) => <div key={i}>{line}</div>)}
          </div>
        )}
      </div>

      <p className="contact-meta">
        built with React · TypeScript · Vite · canvas · © {new Date().getFullYear()} {profile.name}
      </p>
    </footer>
  );
}
