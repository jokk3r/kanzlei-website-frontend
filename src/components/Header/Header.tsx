import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import CrossIcon from './../../assets/img/cross.svg';
import MenuIcon from './../../assets/img/menu.svg';
import Logo from './../../assets/img/logo.svg';
import { Button } from '../UI/Button/Button';
import { useSiteSettings } from '../../store/store';

type NavItem = {
  to: string;
  label: string;
};

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState<boolean>(false);
  const location = useLocation();

  const navRef = useRef<HTMLDivElement | null>(null);
  const inkRef = useRef<HTMLSpanElement | null>(null);
  const linkRefs = useRef<Record<string, HTMLAnchorElement | null>>({});

  const { data: settingsDoc } = useSiteSettings();

  const navItems: NavItem[] = useMemo(() => {
    const fallback: NavItem[] = [
      { to: '/', label: 'Startseite' },
      { to: '/services', label: 'Dienstleistungen' },
      { to: '/team', label: 'Team' },
      { to: '/kurioses', label: 'Kurioses' },
      { to: '/datenschutz', label: 'Datenschutz' },
      { to: '/kontakte', label: 'Kontakten' },
    ];
    if (!settingsDoc || !settingsDoc.data) {
      return fallback;
    }
    const data = settingsDoc.data as any;
    const items = Array.isArray(data.header?.navItems) ? data.header.navItems : fallback;
    const mapped: NavItem[] = items.map((it: any) => ({
      to: typeof it?.to === 'string' ? it.to : '/',
      label: typeof it?.label === 'string' ? it.label : '',
    }));
    return mapped;
  }, [settingsDoc]);

  const topBarLawyers: string[] = useMemo(() => {
    if (!settingsDoc || !settingsDoc.data) {
      return ['Mat', 'Rob', 'Hel'];
    }
    const data = settingsDoc.data as any;
    const arr = Array.isArray(data.header?.topBarLawyers) ? data.header.topBarLawyers : [];
    return arr;
  }, [settingsDoc]);

  const topBarContacts = useMemo(() => {
    if (!settingsDoc || !settingsDoc.data) {
      return { phone: '+49 (495) 123-45-67', email: 'info@lawfirm.com' };
    }
    const data = settingsDoc.data as any;
    const phone =
      typeof data.header?.topBarContacts?.phone === 'string'
        ? data.header.topBarContacts.phone
        : '+49 (495) 123-45-67';
    const email =
      typeof data.header?.topBarContacts?.email === 'string'
        ? data.header.topBarContacts.email
        : 'info@lawfirm.com';
    return { phone, email };
  }, [settingsDoc]);

  const logoTitle: string = useMemo(() => {
    if (!settingsDoc || !settingsDoc.data) {
      return 'Rechtsanwaltskanzlei';
    }
    const data = settingsDoc.data as any;
    const value =
      typeof data.header?.logoTitle === 'string' ? data.header.logoTitle : 'Rechtsanwaltskanzlei';
    return value;
  }, [settingsDoc]);

  const logoSubtitle: string = useMemo(() => {
    if (!settingsDoc || !settingsDoc.data) {
      return 'Professionelle Rechtshilfe';
    }
    const data = settingsDoc.data as any;
    const value =
      typeof data.header?.logoSubtitle === 'string'
        ? data.header.logoSubtitle
        : 'Professionelle Rechtshilfe';
    return value;
  }, [settingsDoc]);

  const toggleMenu = () => {
    setIsMenuOpen((prev) => !prev);
  };

  const moveInkTo = (targetEl: HTMLAnchorElement | null) => {
    const navEl = navRef.current;
    const inkEl = inkRef.current;

    if (!navEl || !inkEl) {
      return;
    }

    if (!targetEl) {
      inkEl.style.opacity = '0';
      return;
    }

    const parentRect = navEl.getBoundingClientRect();
    const targetRect = targetEl.getBoundingClientRect();

    const left = targetRect.left - parentRect.left;
    const width = targetRect.width;

    inkEl.style.width = `${Math.round(width)}px`;
    inkEl.style.transform = `translateX(${Math.round(left)}px)`;
    inkEl.style.opacity = '1';
  };

  const getActiveLinkEl = (): HTMLAnchorElement | null => {
    const navEl = navRef.current;
    if (!navEl) {
      return null;
    }
    const el = navEl.querySelector('a.header__nav-link.is-active') as HTMLAnchorElement | null;
    return el || null;
  };

  useEffect(() => {
    const apply = () => {
      const active = getActiveLinkEl();
      moveInkTo(active);
    };

    apply();

    const onResize = () => {
      apply();
    };
    window.addEventListener('resize', onResize);

    const timer = window.setTimeout(apply, 0);

    return () => {
      window.removeEventListener('resize', onResize);
      window.clearTimeout(timer);
    };
  }, [location.pathname, navItems]);

  const onNavMouseLeave = () => {
    moveInkTo(getActiveLinkEl());
  };

  const onLinkMouseEnter = (key: string) => {
    const el = linkRefs.current[key];
    moveInkTo(el || null);
  };

  return (
    <header className="header">
      <div className="header__container">
        <div className="header__top-bar">
          <div className="header__lawyers" aria-label="Anwälte">
            {topBarLawyers.map((name) => (
              <span key={name}>{name}</span>
            ))}
          </div>
          <div className="header__contacts">
            <a href={`tel:${topBarContacts.phone}`} className="header__contact-link">
              {topBarContacts.phone}
            </a>
            <a href={`mailto:${topBarContacts.email}`} className="header__contact-link">
              {topBarContacts.email}
            </a>
          </div>
        </div>

        <div className="header__main">
          <Link
            to="/"
            className="header__logo-block"
            aria-label="Zur Startseite"
            title="Zur Startseite"
            onClick={() => {
              if (isMenuOpen) {
                setIsMenuOpen(false);
              }
            }}>
            <img src={Logo} alt="Logo" className="header__logo-image" />
            <div className="header__logo-title-block">
              <h1 className="header__logo-title">{logoTitle}</h1>
              <p className="header__logo-subtitle">{logoSubtitle}</p>
            </div>
          </Link>

          <nav
            className="header__nav"
            ref={navRef}
            onMouseLeave={onNavMouseLeave}
            aria-label="Hauptnavigation">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => `header__nav-link${isActive ? ' is-active' : ''}`}
                ref={(el) => {
                  linkRefs.current[item.to] = el;
                }}
                onMouseEnter={() => onLinkMouseEnter(item.to)}
                onFocus={() => onLinkMouseEnter(item.to)}>
                {item.label}
              </NavLink>
            ))}
            <span className="header__nav-ink" ref={inkRef} aria-hidden="true"></span>
          </nav>

          <div className="header__actions">
            <button
              onClick={toggleMenu}
              className="header__menu-toggle"
              aria-label={isMenuOpen ? 'Menü schließen' : 'Menü öffnen'}
              aria-expanded={isMenuOpen ? 'true' : 'false'}
              aria-controls="headerMobileMenu">
              <img
                src={isMenuOpen ? CrossIcon : MenuIcon}
                alt="Menü"
                className="header__menu-icon"
              />
            </button>
          </div>
        </div>

        {isMenuOpen && (
          <div className="header__mobile-menu" id="headerMobileMenu">
            <nav className="header__mobile-nav" aria-label="Mobile Navigation">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) => `header__mobile-link${isActive ? ' is-active' : ''}`}
                  onClick={() => setIsMenuOpen(false)}>
                  {item.label}
                </NavLink>
              ))}

              <div className="header__mobile-contact">
                <Button variant="accent" className="header__mobile-cta">
                  Fragen?
                </Button>

                <div className="header__mobile-contact-list">
                  <a href={`tel:${topBarContacts.phone}`} className="header__mobile-contact-item">
                    {topBarContacts.phone}
                  </a>
                  <a
                    href={`mailto:${topBarContacts.email}`}
                    className="header__mobile-contact-item">
                    {topBarContacts.email}
                  </a>
                </div>
                <ul className="header__mobile-lawyers" aria-label="Anwälte">
                  {topBarLawyers.map((name) => (
                    <li key={name}>{name}</li>
                  ))}
                </ul>
              </div>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;
