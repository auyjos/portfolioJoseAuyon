import { useEffect } from 'react';
import ScrollProvider from './components/layout/ScrollProvider';
import IdeShell from './components/ide/IdeShell';
import Hero from './components/sections/Hero';
import Timeline from './components/sections/Timeline';
import AiLab from './components/sections/AiLab';
import Projects from './components/sections/Projects';
import Expertise from './components/sections/Expertise';
import CredentialSpace from './components/sections/CredentialSpace';
import Footer from './components/layout/Footer';
import './assets/styles/index.scss';

// Section order must match src/data/sections.ts (tabs, dock, minimap, scroll-spy).
function App() {
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0 });
  }, []);

  return (
    <ScrollProvider>
      <div className="main-container">
        <IdeShell>
          <Hero />
          <Timeline />
          <AiLab />
          <Projects />
          <Expertise />
          <CredentialSpace />
          <Footer />
        </IdeShell>
      </div>
    </ScrollProvider>
  );
}

export default App;
