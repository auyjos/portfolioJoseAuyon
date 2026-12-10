import { profile } from '../../data/profile';
import { scrollToSection } from '../../data/sections';
import PixelWordmark from '../hero/PixelWordmark';
import TransformerStack from '../hero/TransformerStack';
import Terminal from '../ide/Terminal';
import '../../assets/styles/Hero.scss';

const NAME_LINES = ['José', 'Auyón'];
const FACTS = ['Claude Certified Architect', 'Java · Spring Boot', 'Ruby on Rails', 'Python', 'AWS'];

export default function Hero() {
  const go = (id: string) => (e: React.MouseEvent) => { e.preventDefault(); scrollToSection(id); };

  return (
    <section id="hero" className="hero">
      <p className="hero-hud">// about.md · <b>●</b> {profile.location.toLowerCase()}</p>

      <PixelWordmark lines={NAME_LINES} />

      <div className="hero-split">
        <div className="hero-left">
          <p className="hero-headline"><span className="p">$</span> {profile.headline}</p>
          <p className="hero-bio">{profile.bio}</p>
          <div className="hero-ctas">
            <a className="hero-btn primary" href="#history" onClick={go('history')}>git log --experience →</a>
            <a className="hero-btn" href="#projects" onClick={go('projects')}><span className="k">ls</span> projects/</a>
            <a className="hero-btn" href="#contact" onClick={go('contact')}><span className="k">./</span>contact.sh</a>
          </div>
          <ul className="hero-facts" aria-label="Highlights">
            {FACTS.map((f) => <li key={f}>{f}</li>)}
          </ul>
        </div>

        <figure className="hero-model">
          <figcaption className="hero-model-tag">model: <b>decoder-only transformer</b></figcaption>
          <TransformerStack compact={window.matchMedia('(max-width: 768px)').matches} />
          <span className="hero-model-hint" aria-hidden="true">hover a token · drag to rotate</span>
        </figure>
      </div>

      <Terminal />
    </section>
  );
}
