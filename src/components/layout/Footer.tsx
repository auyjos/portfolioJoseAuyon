import { profile } from '../../data/profile';
import cvEnglish from '../../_someFolder/CVEnglishJoseAuyon.pdf';
import '../../assets/styles/Footer.scss';

// contact.sh: contact details as a tiny shell script; every value is a real link.
export default function Footer() {
  const email = profile.links.email.replace(/^mailto:/, '');
  return (
    <footer id="contact" className="contact">
      <p className="section-hud">// contact.sh</p>
      <h2 className="section-title">Contact</h2>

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

      <p className="contact-meta">
        built with React · TypeScript · Vite · canvas — © {new Date().getFullYear()} {profile.name}
      </p>
    </footer>
  );
}
