import { ThemeProvider } from 'styled-components';
import { theme } from './utils/Themes';
import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import Experience from './components/Experience';
import Projects from './components/Projects';
import Skills from './components/Skills';
import Education from './components/Education';
import Contact from './components/Contact';
import Footer from './components/Footer';
import { SilkThread } from './components/ui';
import Aegis from './components/Aegis';

function App() {
  return (
    <ThemeProvider theme={theme}>
      <Navbar />
      <main id="main" tabIndex={-1}>
        <HeroSection />
        <Experience />
        <SilkThread />
        <Projects />
        <SilkThread />
        <Skills />
        <SilkThread />
        <Education />
        <Contact />
      </main>
      <Footer />
      <Aegis />
    </ThemeProvider>
  );
}

export default App;
