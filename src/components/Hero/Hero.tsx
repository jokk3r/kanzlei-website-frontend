import { useEffect, useRef, useState } from 'react';
import classNames from 'classnames';
import { Card } from '../UI/Card/Card';
import { useHero } from '../../store/store';

import arrowLeft from './../../assets/img/arrow-left.svg';
import arrowRight from './../../assets/img/arrow-right.svg';
import arrowDown from './../../assets/img/arrow-down.svg';
import { useSmoothScroll } from '../../hooks/useSmoothScroll';

const Hero = () => {
  const [cardsVisible, setCardsVisible] = useState<boolean>(false);
  const [isHiding, setIsHiding] = useState<boolean>(false);

  const heroRef = useRef<HTMLElement | null>(null);
  const gridRef = useRef<HTMLDivElement | null>(null);

  const { data: heroDoc } = useHero();

  const { scrollToId } = useSmoothScroll({
    headerSelector: 'header',
    duration: 1200,
  });

  const scrollToFaq = () => {
    void scrollToId('faq');
  };

  const measureAndLockHeroMinHeight = () => {
    const root = heroRef.current;
    if (!root) {
      return;
    }

    const rootRect = root.getBoundingClientRect();
    const clone = root.cloneNode(true) as HTMLElement;
    clone.style.position = 'fixed';
    clone.style.left = '-99999px';
    clone.style.top = '0';
    clone.style.width = `${Math.ceil(rootRect.width)}px`;
    clone.style.pointerEvents = 'none';
    clone.style.visibility = 'hidden';
    clone.style.contain = 'layout style paint';
    clone.style.setProperty('--hero-min-h', 'auto');
    document.body.appendChild(clone);

    const setState = (open: boolean) => {
      const cloneGrid = clone.querySelector('.hero__grid') as HTMLDivElement | null;
      const cloneContent = clone.querySelector('.hero__content') as HTMLDivElement | null;
      const cloneCards = clone.querySelector('.hero__cards') as HTMLDivElement | null;

      if (!cloneGrid || !cloneContent || !cloneCards) {
        return;
      }

      clone.classList.remove('hero--zoomed');
      cloneGrid.classList.remove('hero__grid--expanded');
      cloneContent.classList.remove('hero__content--shifted');
      cloneContent.classList.remove('hero__content--expanded');
      cloneCards.classList.remove('hero__cards--visible');
      cloneCards.classList.remove('hero__cards--hiding');

      if (open) {
        clone.classList.add('hero--zoomed');
        cloneGrid.classList.add('hero__grid--expanded');
        cloneContent.classList.add('hero__content--shifted');
        cloneCards.classList.add('hero__cards--visible');
      } else {
        cloneContent.classList.add('hero__content--expanded');
      }
    };

    setState(false);
    const hClosed = Math.ceil(clone.offsetHeight);

    setState(true);
    const hOpen = Math.ceil(clone.offsetHeight);

    const maxH = Math.max(hClosed, hOpen);
    root.style.setProperty('--hero-min-h', `${maxH}px`);

    document.body.removeChild(clone);
  };

  useEffect(() => {
    const run = () => measureAndLockHeroMinHeight();

    run();
    const t1 = window.setTimeout(run, 50);
    const t2 = window.setTimeout(run, 300);

    const onResize = () => run();
    window.addEventListener('resize', onResize);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  useEffect(() => {
    const r = requestAnimationFrame(() => {
      measureAndLockHeroMinHeight();
    });
    return () => cancelAnimationFrame(r);
  }, [cardsVisible]);

  const toggleCards = () => {
    if (cardsVisible) {
      setIsHiding(true);
      setCardsVisible(false);
      window.setTimeout(() => {
        setIsHiding(false);
      }, 500);
    } else {
      setCardsVisible(true);
    }
  };

  const rootClassName = classNames('hero', {
    'hero--zoomed': cardsVisible,
  });

  const heroData = (() => {
    if (!heroDoc || !heroDoc.data) {
      return {
        title: 'Kompetenz, der Sie vertrauen können',
        highlight: 'seit 30 Jahren',
        subtitle:
          'Unsere Kanzlei bietet Ihnen persönliche Beratung und rechtliche Unterstützung auf höchstem Niveau – zielgerichtet, erfahren und lösungsorientiert.',
        cards: [
          {
            title: 'Erfolgsgarantie',
            text: 'Wir garantieren umfassende rechtliche Unterstützung in allen Phasen Ihres Falls.',
          },
          {
            title: 'Höchste Qualifikation',
            text: 'Unser Team besteht aus Top-Juristen mit jahrelanger Erfahrung in verschiedensten Rechtsgebieten.',
          },
          {
            title: 'Individuelle Herangehensweise',
            text: 'Jeder Mandant erhält maßgeschneiderte Lösungen, die auf seine Bedürfnisse abgestimmt sind.',
          },
          {
            title: 'Schnelle Reaktion',
            text: 'Schnelle Bearbeitung und effektive rechtliche Unterstützung – rund um die Uhr.',
          },
        ],
      };
    }
    const data = heroDoc.data as any;
    const safe = {
      title: typeof data.title === 'string' ? data.title : '',
      highlight: typeof data.highlight === 'string' ? data.highlight : '',
      subtitle: typeof data.subtitle === 'string' ? data.subtitle : '',
      cards: Array.isArray(data.cards) ? data.cards : [],
    };
    return safe;
  })();

  return (
    <section id="home" className={rootClassName} ref={heroRef}>
      <div className="hero__pin">
        <div className="hero__overlay"></div>

        <div className="hero__container">
          <button
            className="hero__info-toggle"
            onClick={toggleCards}
            aria-label="Mehr Informationen"
            type="button">
            <img src={cardsVisible ? arrowRight : arrowLeft} alt="arrow" />
          </button>

          <button
            className="hero__down-button"
            onClick={scrollToFaq}
            aria-label="Zum FAQ scrollen"
            type="button">
            <img src={arrowDown} alt="arrow down" />
          </button>

          <div
            className={classNames('hero__grid', { 'hero__grid--expanded': cardsVisible })}
            ref={gridRef}>
            <div
              className={classNames('hero__content', {
                'hero__content--shifted': cardsVisible,
                'hero__content--expanded': !cardsVisible,
              })}>
              <div className="hero__text-block">
                <h1 className="hero__title">
                  {heroData.title} <br />
                  <span className="hero__highlight">{heroData.highlight}</span>
                </h1>
                <p className="hero__subtitle">{heroData.subtitle}</p>
              </div>
            </div>

            <div
              className={classNames('hero__cards', {
                'hero__cards--visible': cardsVisible && !isHiding,
                'hero__cards--hiding': isHiding,
              })}>
              {heroData.cards.map((card: any, index: number) => (
                <Card key={index} className="card__header">
                  <div className="hero__card-header">
                    <div className="hero__icon-placeholder">[icon]</div>
                    <h3 className="hero__card-title">{card.title}</h3>
                  </div>
                  <p className="hero__card-text">{card.text}</p>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
