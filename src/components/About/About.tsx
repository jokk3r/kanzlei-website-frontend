import React, { useEffect, useRef, useState } from 'react';
import classNames from 'classnames';
import { Link, useNavigate } from 'react-router-dom';
import Stats from '../Stats/Stats';
import { useAboutSections, useStats } from '../../store/store';
import { useSmoothScroll } from '../../hooks/useSmoothScroll';

type Section = {
  id: string;
  title: string;
  buttonText: string;
  link: string;
  text: string[];
};

const clamp = (value: number, min: number, max: number) => {
  if (value < min) return min;
  if (value > max) return max;
  return value;
};

const DESKTOP_Q = '(min-width: 1024px)';

const About: React.FC = () => {
  const aboutRef = useRef<HTMLElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const contentBodyRef = useRef<HTMLDivElement | null>(null);
  const headerRef = useRef<HTMLDivElement | null>(null);
  const btnRef = useRef<HTMLAnchorElement | null>(null);
  const mobileToggleRef = useRef<HTMLButtonElement | null>(null);

  const mobilePanelRef = useRef<HTMLDivElement | null>(null);
  const mobileBackdropRef = useRef<HTMLDivElement | null>(null);

  const mouseYRef = useRef<number>(0);
  const renderedYRef = useRef<number>(0);
  const targetYRef = useRef<number>(0);
  const hasPointerMovedRef = useRef<boolean>(false);

  const rafIdRef = useRef<number | null>(null);
  const rafRunningRef = useRef<boolean>(false);

  const sectionRefs = useRef<Record<string, HTMLElement | null>>({});

  const { data: aboutDoc } = useAboutSections();
  const { data: statsDoc } = useStats();

  const sections: Section[] = (() => {
    if (!aboutDoc || !aboutDoc.data) {
      return [
        {
          id: 'spezialisierung',
          title: 'Spezialisierung',
          buttonText: 'ZU DEN FAQ',
          link: '#faq',
          text: [
            'Unsere Kanzlei deckt ein breites Spektrum von Rechtsgebieten ab: Allgemeines Zivilrecht, Arbeitsrecht, Erbrecht, Familienrecht, IT-Recht, Urheberrecht, Datenschutzrecht, Mietrecht, Öffentliches Recht, Sozialrecht, Strafverteidigung, Verkehrsrecht und Wohnungseigentumsrecht.',
            'Dank der Spezialisierung jedes Anwalts auf mehrere Fachgebiete bieten wir Mandanten maßgeschneiderte, praxisnahe und effiziente Lösungen – von der Beratung bis zur gerichtlichen Vertretung.',
          ],
        },
      ];
    }
    const raw = (aboutDoc.data as any).sections;
    if (!Array.isArray(raw)) {
      return [];
    }
    const mapped: Section[] = raw.map((s: any) => ({
      id: typeof s?.id === 'string' ? s.id : '',
      title: typeof s?.title === 'string' ? s.title : '',
      buttonText: typeof s?.buttonText === 'string' ? s.buttonText : '',
      link: typeof s?.link === 'string' ? s.link : '',
      text: Array.isArray(s?.text) ? s.text.map((t: any) => String(t)) : [],
    }));
    return mapped;
  })();

  const [currentSection, setCurrentSection] = useState<Section>(
    sections.length > 0
      ? sections[0]
      : {
          id: 'empty',
          title: '',
          buttonText: '',
          link: '#',
          text: [],
        },
  );

  const [isMobilePanelOpen, setIsMobilePanelOpen] = useState<boolean>(false);

  const addHtmlOpenClass = () => {
    document.documentElement.classList.add('about-panel-open');
  };
  const removeHtmlOpenClass = () => {
    document.documentElement.classList.remove('about-panel-open');
  };

  useEffect(() => {
    mouseYRef.current = window.innerHeight / 2;

    const onPointerMove = (e: PointerEvent) => {
      hasPointerMovedRef.current = true;
      mouseYRef.current = e.clientY;
    };

    const onMouseEnter = (e: MouseEvent) => {
      hasPointerMovedRef.current = true;
      mouseYRef.current = e.clientY;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('mouseenter', onMouseEnter as any, { passive: true });

    return () => {
      window.removeEventListener('pointermove', onPointerMove as any);
      window.removeEventListener('mouseenter', onMouseEnter as any);
    };
  }, []);

  useEffect(() => {
    const onScroll = () => {
      updateActiveSection();
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [sections]);

  const updateActiveSection = () => {
    const pointerY = hasPointerMovedRef.current ? mouseYRef.current : window.innerHeight / 2;
    const pointerWorldY = pointerY + window.scrollY;

    const aboutEl = aboutRef.current;
    if (aboutEl) {
      const aboutTop = aboutEl.offsetTop;
      const aboutBottom = aboutTop + aboutEl.offsetHeight;
      if (pointerWorldY < aboutTop || pointerWorldY > aboutBottom) {
        return;
      }
    }

    for (const section of sections) {
      const el = sectionRefs.current[section.id];
      if (!el) continue;

      const rect = el.getBoundingClientRect();
      const top = rect.top + window.scrollY;
      const bottom = top + rect.height;

      if (pointerWorldY >= top && pointerWorldY <= bottom) {
        setCurrentSection(section);
        break;
      }
    }
  };

  useEffect(() => {
    const recalcLeftInsideAbout = (aboutEl: HTMLElement, targetEl: HTMLElement) => {
      const aboutRect = aboutEl.getBoundingClientRect();
      const computedStyle = window.getComputedStyle(aboutEl);
      const paddingLeft = parseFloat(computedStyle.paddingLeft) || 0;
      const paddingRight = parseFloat(computedStyle.paddingRight) || 0;
      const elWidth = targetEl.offsetWidth || 0;

      const desiredLeft = aboutRect.left + paddingLeft;
      const maxLeft = aboutRect.right - paddingRight - elWidth;
      const clampedLeft = Math.min(desiredLeft, maxLeft);

      targetEl.style.left = `${Math.round(clampedLeft)}px`;
    };

    const isPanelFullyInsideAboutViewport = (): boolean => {
      const aboutEl = aboutRef.current;
      const panelEl = mobilePanelRef.current;

      if (!aboutEl || !panelEl) return false;

      const aboutRect = aboutEl.getBoundingClientRect();
      const panelHeight = panelEl.offsetHeight || 140;

      const panelTopInViewport = Math.round(window.innerHeight / 2 - panelHeight / 2);
      const panelBottomInViewport = panelTopInViewport + panelHeight;

      const fullyInside =
        panelTopInViewport >= Math.round(aboutRect.top) &&
        panelBottomInViewport <= Math.round(aboutRect.bottom);

      return fullyInside;
    };

    const tick = () => {
      const isDesktop = window.matchMedia(DESKTOP_Q).matches;

      const aboutEl = aboutRef.current;
      const bodyEl = contentBodyRef.current;
      const headerEl = headerRef.current;
      const buttonEl = btnRef.current;
      const mobileToggleEl = mobileToggleRef.current;

      if (!aboutEl || !bodyEl) {
        rafIdRef.current = requestAnimationFrame(tick);
        return;
      }

      const vpTop = 0;
      const vpBottom = window.innerHeight;

      const aboutRect = aboutEl.getBoundingClientRect();
      const bodyRect = bodyEl.getBoundingClientRect();

      const aboutVisibleTop = Math.max(vpTop, aboutRect.top);
      const aboutVisibleBottom = Math.min(vpBottom, aboutRect.bottom);

      const bodyVisibleTop = Math.max(aboutVisibleTop, bodyRect.top);
      const bodyVisibleBottom = Math.min(aboutVisibleBottom, bodyRect.bottom);

      const aboutIntersects = aboutVisibleBottom > aboutVisibleTop;
      const bodyIntersects = bodyVisibleBottom > bodyVisibleTop;

      if (!aboutIntersects) {
        if (isDesktop && headerEl) headerEl.classList.add('is-hidden');
        if (!isDesktop && mobileToggleEl) mobileToggleEl.classList.add('is-hidden');
        rafIdRef.current = requestAnimationFrame(tick);
        return;
      }

      const recalcLeftInsideAbout = (aboutEl: HTMLElement, targetEl: HTMLElement) => {
        const r = aboutEl.getBoundingClientRect();
        const cs = window.getComputedStyle(aboutEl);
        const pl = parseFloat(cs.paddingLeft) || 0;
        const pr = parseFloat(cs.paddingRight) || 0;
        const w = targetEl.offsetWidth || 0;
        const desiredLeft = r.left + pl;
        const maxLeft = r.right - pr - w;
        targetEl.style.left = `${Math.round(Math.min(desiredLeft, maxLeft))}px`;
      };
      if (isDesktop && headerEl) recalcLeftInsideAbout(aboutEl, headerEl);

      if (isDesktop && headerEl) headerEl.classList.toggle('is-hidden', !bodyIntersects);
      if (!isDesktop && mobileToggleEl)
        mobileToggleEl.classList.toggle('is-hidden', !aboutIntersects);

      let anchorInside = 0;
      if (isDesktop && headerEl) {
        anchorInside = headerEl.offsetHeight / 2;
        if (buttonEl) anchorInside = buttonEl.offsetTop + (buttonEl.offsetHeight || 0) / 2;
      } else if (!isDesktop && mobileToggleEl) {
        anchorInside = (mobileToggleEl.offsetHeight || 0) / 2;
      }

      const liveY = hasPointerMovedRef.current ? mouseYRef.current : window.innerHeight / 2;

      const lowerBound = Math.max(vpTop, bodyVisibleTop);
      const upperBound = Math.max(lowerBound, bodyVisibleBottom - anchorInside);

      const rawTarget = liveY - anchorInside;
      const target = clamp(rawTarget, lowerBound, upperBound);
      const curr = renderedYRef.current + (target - renderedYRef.current) * 0.15;
      renderedYRef.current = curr;

      if (isDesktop && headerEl) {
        headerEl.style.setProperty('--float-y', `${curr}px`);
      } else if (!isDesktop && mobileToggleEl) {
        mobileToggleEl.style.transform = `translate3d(0, ${curr}px, 0)`;
      }

      if (isMobilePanelOpen) {
        const panelEl = mobilePanelRef.current;
        if (panelEl) {
          const ph = panelEl.offsetHeight || 140;
          const panelTop = Math.round(window.innerHeight / 2 - ph / 2);
          const panelBottom = panelTop + ph;
          const fullyInside = panelTop >= aboutVisibleTop && panelBottom <= aboutVisibleBottom;
          if (!fullyInside) {
            document.documentElement.classList.remove('about-panel-open');
          }
        }
      }

      updateActiveSection();
      rafIdRef.current = requestAnimationFrame(tick);
    };

    if (!rafRunningRef.current) {
      rafRunningRef.current = true;
      rafIdRef.current = requestAnimationFrame(tick);
    }

    const onResize = () => {
      const aboutEl = aboutRef.current;
      const headerEl = headerRef.current;
      const mobileToggleEl = mobileToggleRef.current;
      if (aboutEl && headerEl) {
        const aboutRect = aboutEl.getBoundingClientRect();
        const computedStyle = window.getComputedStyle(aboutEl);
        const paddingLeft = parseFloat(computedStyle.paddingLeft) || 0;
        const left = aboutRect.left + paddingLeft;
        headerEl.style.left = `${Math.round(left)}px`;
        aboutEl.style.setProperty('--about-header-w', `${headerEl.offsetWidth || 300}px`);
      }
      if (aboutEl && mobileToggleEl) {
        const aboutRect = aboutEl.getBoundingClientRect();
        const computedStyle = window.getComputedStyle(aboutEl);
        const paddingLeft = parseFloat(computedStyle.paddingLeft) || 0;
        const left = aboutRect.left + paddingLeft;
        mobileToggleEl.style.left = `${Math.round(left)}px`;
      }
    };
    window.addEventListener('resize', onResize);

    onResize();
    const headerEl = headerRef.current;
    if (headerEl) {
      headerEl.style.setProperty('--float-y', `${window.innerHeight / 2}px`);
    }

    return () => {
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
      rafRunningRef.current = false;
      window.removeEventListener('resize', onResize);
    };
  }, [sections, isMobilePanelOpen]);

  useEffect(() => {
    if (sections.length > 0) {
      setCurrentSection((prev) => {
        if (!prev || prev.id === 'empty') return sections[0];
        return prev;
      });
    }
  }, [sections]);

  const navigate = useNavigate();

  const { onHashLinkClick, scrollToId } = useSmoothScroll({
    headerSelector: 'header',
    duration: 1200,
  });

  const lastActivationAtRef = useRef<number>(0);
  const markActivated = () => {
    lastActivationAtRef.current = performance.now();
  };
  const shouldIgnoreClick = () => {
    return performance.now() - lastActivationAtRef.current < 400;
  };

  const activateLinkNow = (e: React.PointerEvent, link: string) => {
    if (!link) return;

    if (e.pointerType === 'mouse' || e.pointerType === 'pen' || e.pointerType === 'touch') {
      if (link.startsWith('#')) {
        e.preventDefault();
        e.stopPropagation();
        markActivated();
        const id = link.slice(1);
        void scrollToId(id);
      } else {
        e.preventDefault();
        e.stopPropagation();
        markActivated();
        navigate(link);
      }
    }
  };

  const handleClick = (e: React.MouseEvent, link: string) => {
    if (shouldIgnoreClick()) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    if (typeof link === 'string' && link.startsWith('#')) {
      void onHashLinkClick(e as any, link);
    }
  };

  const openAboutPanel = (e?: React.SyntheticEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    setIsMobilePanelOpen(true);

    const html = document.documentElement;
    if (!html.classList.contains('about-panel-open')) {
      html.classList.add('about-panel-open');
    }

    requestAnimationFrame(() => html.classList.add('about-panel-open'));
    setTimeout(() => html.classList.add('about-panel-open'), 0);

    const evNames = ['about:open', 'about-panel:open', 'open-about-panel', 'openAboutPanel'];
    evNames.forEach((name) => {
      const ev = new CustomEvent(name, { bubbles: true });
      document.dispatchEvent(ev);
      window.dispatchEvent(ev);
      document.body?.dispatchEvent(ev);
    });
  };

  const closeAboutPanel = (e?: React.SyntheticEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    setIsMobilePanelOpen(false);
    document.documentElement.classList.remove('about-panel-open');
    ['about:close', 'about-panel:close', 'close-about-panel', 'closeAboutPanel'].forEach((name) => {
      const ev = new CustomEvent(name, { bubbles: true });
      document.dispatchEvent(ev);
      window.dispatchEvent(ev);
      document.body?.dispatchEvent(ev);
    });
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeAboutPanel();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const onMobileTogglePointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    openAboutPanel(e);
  };

  return (
    <section className="about" ref={aboutRef}>
      <div className="about__header" ref={headerRef}>
        <div className="about__header-inner">
          <h1 className="about__title-slide">{currentSection.title}</h1>
        </div>
        <Link
          ref={btnRef}
          to={currentSection.link}
          onPointerDown={(e) => activateLinkNow(e, currentSection.link)}
          onClick={(e) => handleClick(e, currentSection.link)}
          className="about__btn">
          {currentSection.buttonText} <span>→</span>
        </Link>
      </div>

      <button
        type="button"
        className={classNames('about__mobile-toggle', { 'is-hidden': isMobilePanelOpen })}
        ref={mobileToggleRef}
        aria-label="Details öffnen"
        onClick={openAboutPanel}>
        <span className="about__mobile-toggle-arrow">›</span>
      </button>

      <div
        className={classNames('about__mobile-backdrop', {
          'about__mobile-backdrop--visible': isMobilePanelOpen,
        })}
        ref={mobileBackdropRef}
        onClick={closeAboutPanel}></div>

      <aside
        className={classNames('about__mobile-panel', {
          'about__mobile-panel--open': isMobilePanelOpen,
        })}
        ref={mobilePanelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="aboutMobilePanelTitle">
        <button
          type="button"
          className="about__mobile-panel-close"
          aria-label="Schließen"
          onClick={closeAboutPanel}>
          ×
        </button>

        <div className="about__mobile-panel-header">
          <h2 className="about__mobile-panel-title" id="aboutMobilePanelTitle">
            <span className="about__mobile-panel-title-slash">/</span>
            <span className="about__mobile-panel-title-text">{currentSection.title}</span>
          </h2>
          <Link
            to={currentSection.link}
            className="about__mobile-panel-btn"
            onPointerDown={(e) => activateLinkNow(e, currentSection.link)}
            onClick={(e) => {
              handleClick(e, currentSection.link);
              closeAboutPanel();
            }}>
            {currentSection.buttonText} <span className="about__mobile-panel-btn-arrow">→</span>
          </Link>
        </div>

        <div className="about__mobile-panel-body"></div>
      </aside>

      <div className="about__content" ref={contentRef}>
        <div className="about__content-body" ref={contentBodyRef}>
          {sections.map((section) => (
            <div
              key={section.id}
              id={section.id}
              ref={(el) => {
                sectionRefs.current[section.id] = el;
              }}
              className="about__row">
              <div className="about__title">{section.title}</div>
              <div className="about__text">
                {section.text.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      <section className="about__stats-wrap">
        <h2 className="about__stats-title">Zahlen &amp; Fakten</h2>
        <Stats data={(statsDoc?.data as any) || []} />
      </section>
    </section>
  );
};

export default About;
