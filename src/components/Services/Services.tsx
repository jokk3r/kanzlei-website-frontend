import React, { useState, useEffect, useRef } from 'react';
import { useServices } from '../../store/store';

interface ServicesProps {
  activeService?: string;
}

const Services: React.FC<ServicesProps> = ({ activeService }) => {
  const { data: servicesDoc } = useServices();
  const servicesData: { title: string; text: string }[] = Array.isArray(servicesDoc?.data)
    ? (servicesDoc!.data as any)
    : [];

  const [openIndexes, setOpenIndexes] = useState<number[]>([]);
  const [isDesktop, setIsDesktop] = useState(false);

  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const pendingScrollIndexRef = useRef<number | null>(null);
  const lastActiveServiceRef = useRef<string | undefined>(undefined);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    }
  }, []);

  useEffect(() => {
    const checkScreen = () => setIsDesktop(window.innerWidth >= 1200);
    checkScreen();
    window.addEventListener('resize', checkScreen);
    return () => window.removeEventListener('resize', checkScreen);
  }, []);

  const toggleService = (index: number) => {
    if (isDesktop) {
      setOpenIndexes((prev) => (prev.includes(index) ? [] : [index]));
    } else {
      setOpenIndexes((prev) =>
        prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index],
      );
    }
  };

  useEffect(() => {
    if (!activeService || servicesData.length === 0) {
      return;
    }

    const normalized = activeService.toLowerCase();
    const index = servicesData.findIndex(
      (s) => typeof s.title === 'string' && s.title.toLowerCase() === normalized,
    );

    if (index === -1) {
      lastActiveServiceRef.current = activeService;
      return;
    }

    const isAlreadyOpen = openIndexes.includes(index);

    if (!isAlreadyOpen) {
      pendingScrollIndexRef.current = index;
      setOpenIndexes([index]);
    } else {
      const el = itemRefs.current[index];
      if (el) {
        requestAnimationFrame(() => {
          el.scrollIntoView({ block: 'start', behavior: 'smooth' });
        });
      }
    }

    lastActiveServiceRef.current = activeService;
  }, [activeService, servicesData]);

  useEffect(() => {
    const index = pendingScrollIndexRef.current;
    if (index === null) {
      return;
    }

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        const el = itemRefs.current[index];
        if (el) {
          el.scrollIntoView({ block: 'start', behavior: 'smooth' });
        }
        pendingScrollIndexRef.current = null;
      });
    });
  }, [openIndexes]);

  return (
    <section className="services" id="services">
      <div className="services__title">Rechtsgebiete</div>
      <div className="services__list">
        {servicesData.map((service, index) => {
          const isOpen = openIndexes.includes(index);
          return (
            <div
              key={index}
              ref={(el) => {
                itemRefs.current[index] = el;
              }}
              className={`services__item ${isOpen ? 'open' : ''}`}>
              <div className="services__header" onClick={() => toggleService(index)}>
                <div className="services__left">
                  {isOpen && <span className="services__minus">−</span>}
                  <span className="services__name">{service.title}</span>
                </div>
                <div className="services__right">
                  {isOpen ? (
                    <span className="services__close">{`{schließen}`}</span>
                  ) : (
                    <span className="services__number">
                      {(index + 1).toString().padStart(2, '0')}
                    </span>
                  )}
                </div>
              </div>
              <div
                className="services__content"
                style={{
                  maxHeight: isOpen ? '500px' : '0px',
                  opacity: isOpen ? 1 : 0,
                }}>
                <p>{service.text}</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default Services;
