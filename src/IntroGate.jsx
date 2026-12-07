import React, { createContext, lazy, Suspense, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, MotionConfig, useReducedMotion } from 'motion/react';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { portfolioContent as content } from './content';
import BrandMark from './BrandMark';
import PersonalName from './PersonalName';
import AcademicProfile from './AcademicProfile';
import ForegroundStars from './ForegroundStars';
import OrbitalDrawing from './OrbitalDrawing';
import GradientAtmosphere from './GradientAtmosphere';
import { useViewportTheme } from './useViewportLayout';
import { introPageVariants, portfolioPageMotion, resetPageScroll, scrollToPortfolioSection } from './viewportLayout';
import IntroPortrait from './IntroPortrait';
import ThemePicker from './ThemePicker';
import { normalizeTheme, themeClasses, themeTokens, resolveToken } from './palette';
import './intro.css';

const LiveBackdrop = lazy(() => import('./LiveBackdrop'));
const LandingContext = createContext(null);
const ThemeContext = createContext(null);
export const useLandingPage = () => useContext(LandingContext);
export const usePortfolioTheme = () => useContext(ThemeContext);
const sectionHashes = new Set(['#main', '#home', '#about', '#work', '#journey', '#experience', '#resume', '#certifications', '#learning', '#contact']);
const ease = [.22, 1, .36, 1];

function initiallyEntered() {
  if (typeof window === 'undefined') return false;
  if (window.location.hash === '#landing') return false;
  if (sectionHashes.has(window.location.hash) || window.location.hash.startsWith('#project/')) return true;
  try { return sessionStorage.getItem('portfolio-entered') === 'true'; } catch { return false; }
}

function PortfolioEntry({ children, immediate, onReady }) {
  const readyRef = useRef(onReady);
  const completed = useRef(false);
  readyRef.current = onReady;
  const complete = () => {
    if (completed.current) return;
    completed.current = true;
    readyRef.current();
  };
  useLayoutEffect(() => {
    resetPageScroll(window);
    if (immediate) complete();
  }, []);
  return <motion.div className="intro-portfolio-entry" {...portfolioPageMotion(immediate)} onAnimationComplete={complete}>{children}</motion.div>;
}

export default function IntroGate({ children }) {
  const [entered, setEntered] = useState(initiallyEntered);
  const [skipTransition, setSkipTransition] = useState(false);
  const [theme, setTheme] = useState(() => normalizeTheme(document.documentElement.dataset.portfolioTheme));
  const reduceMotion = Boolean(useReducedMotion());
  const focusAfterEntry = useRef(false);
  const focusAfterReturn = useRef(false);
  useViewportTheme(theme);
  const landingScreen = useCallback(node => { if (node) resetPageScroll(window); }, []);

  useLayoutEffect(() => {
    const previous = window.history.scrollRestoration;
    window.history.scrollRestoration = 'manual';
    return () => { window.history.scrollRestoration = previous; };
  }, []);

  useEffect(() => {
    const name = content.name || '[name]';
    document.title = entered ? `${name} — Portfolio` : `${name} — Mechanical Engineering`;
  }, [entered]);

  const enter = (target = '', skip = false) => {
    focusAfterEntry.current = true;
    setSkipTransition(skip);
    try { sessionStorage.setItem('portfolio-entered', 'true'); } catch {}
    window.history.replaceState(null, '', target && sectionHashes.has(target) ? target : '#home');
    setEntered(true);
  };
  const returnToLanding = () => {
    focusAfterEntry.current = false;
    focusAfterReturn.current = true;
    setSkipTransition(false);
    try { sessionStorage.removeItem('portfolio-entered'); } catch {}
    window.history.replaceState(null, '', '#landing');
    setEntered(false);
  };
  const visit = target => event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault(); enter(target);
  };
  const focusPortfolio = () => {
    if (focusAfterEntry.current) {
      focusAfterEntry.current = false;
      document.getElementById('main')?.focus({ preventScroll: true });
    }
    scrollToPortfolioSection(window, document);
  };
  const line = (delay = 0) => ({ initial: reduceMotion ? false : { opacity: 0, y: 22 }, animate: { opacity: 1, y: 0 }, transition: { duration: reduceMotion ? 0 : .8, delay: reduceMotion ? 0 : delay, ease } });
  const introduction = content.introduction;

  return <MotionConfig reducedMotion="user"><LandingContext.Provider value={returnToLanding}><ThemeContext.Provider value={{ theme, setTheme }}><div className="intro-gate-shell" style={{backgroundColor:resolveToken(themeTokens[theme],'--surface-header')}}>
    <AnimatePresence mode="wait" custom={{ skip: skipTransition, reduced: reduceMotion }}>
      {entered ? <PortfolioEntry key="portfolio" immediate={reduceMotion || skipTransition} onReady={focusPortfolio}>{children}</PortfolioEntry> :
        <motion.section ref={landingScreen} key="intro" className={`intro-screen ${themeClasses[theme]}`} style={themeTokens[theme]} initial="visible" animate="visible" exit="exit" variants={introPageVariants}>
          <a className="skip-link" href="#main" onClick={event=>{if(!event.metaKey&&!event.ctrlKey&&!event.shiftKey&&!event.altKey){event.preventDefault();enter('#main',true);}}}>Skip to portfolio</a>
          <GradientAtmosphere theme={theme} paused={reduceMotion}/><Suspense fallback={null}><LiveBackdrop paused={reduceMotion} theme={theme}/></Suspense>
          <OrbitalDrawing paused={reduceMotion}/><ForegroundStars paused={reduceMotion}/>
          <div className="intro-reading-shade" aria-hidden="true"/>
          <div className="intro-topbar" role="banner"><a className="brand intro-brand" href="#home" onClick={visit('#home')} aria-label={`${content.name} / Portfolio home`}><BrandMark/><span className="brand-word brand-identity"><span>{content.name}</span><span className="brand-portfolio"> / Portfolio</span></span></a><nav className="intro-nav" aria-label="Portfolio sections"><a href="#about" onClick={visit('#about')}>About</a><a href="#work" onClick={visit('#work')}>Work</a><a href="#experience" onClick={visit('#experience')}>Experience</a></nav><ThemePicker theme={theme} onSelect={setTheme}/></div>
          <main className="intro-main" aria-labelledby="intro-title">
            <div className="intro-personal-grid">
              <div className="intro-personal-heading">
                <motion.p className="intro-kicker" {...line(.05)}>{content.role}</motion.p>
                <motion.div {...line(.14)}><PersonalName name={content.name} id="intro-title" tabIndex={-1} ref={node=>{if(node && focusAfterReturn.current){focusAfterReturn.current=false;resetPageScroll(window);node.focus({preventScroll:true});}}}/></motion.div>
                <motion.div {...line(.3)}>
                  <a className="hero-about-link intro-about-link" href="#about" onClick={visit('#about')}>About me <ArrowDown size={19} aria-hidden="true"/></a>
                  <AcademicProfile institution={content.institution} degree={content.degree} standing={content.standing} gpa={content.gpa} citizenship={content.citizenship}/>{introduction && <p className="intro-description">{introduction}</p>}
                  <div className="intro-actions"><motion.button className="intro-enter" whileTap={reduceMotion ? undefined : { scale: .96 }} onClick={() => enter()}>Enter portfolio <ArrowUpRight size={19}/></motion.button><a className="intro-work-link" href="#work" onClick={visit('#work')}>Selected work <ArrowDown size={16}/></a></div>
                </motion.div>
              </div>
              <motion.div className="intro-personal-details" {...line(.4)}>
                <IntroPortrait name={content.name} portrait={content.portrait} photos={content.landingPhotos}/>
              </motion.div>
            </div>
          </main>
        </motion.section>}
    </AnimatePresence>
  </div></ThemeContext.Provider></LandingContext.Provider></MotionConfig>;
}
