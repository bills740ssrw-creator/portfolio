import Nav from './components/Nav';
import Hero from './components/Hero';
import Marquee from './components/Marquee';
import Work from './components/Work';
import MotionBand from './components/MotionBand';
import About from './components/About';
import Contact from './components/Contact';
import Footer from './components/Footer';
import { marqueeItems, projects } from './data/projects';

function App() {
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <Nav />
      <main id="main" tabIndex={-1}>
        <Hero projects={projects} />
        <Marquee items={marqueeItems} />
        <Work />
        <MotionBand />
        <About />
        <Contact />
      </main>
      <Footer />
    </>
  );
}

export default App;
