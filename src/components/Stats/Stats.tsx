import React, { useEffect, useRef } from 'react';

export type StatItem = {
  topLabel: string;
  number: string;
  bottomLabel: string;
};

type StatsProps = {
  data: StatItem[];
};

const Stats: React.FC<StatsProps> = ({ data }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const observerRef = useRef<IntersectionObserver | null>(null);

  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;

    if (observerRef.current) {
      observerRef.current.disconnect();
      observerRef.current = null;
    }

    const items = Array.from(root.querySelectorAll<HTMLElement>('.about__stats-item'));

    if (items.length === 0) return;

    if (typeof window === 'undefined' || !('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const el = entry.target as HTMLElement;
          if (entry.isIntersecting) {
            el.classList.add('is-visible');
          } else {
            el.classList.remove('is-visible');
          }
        });
      },
      {
        root: null,
        rootMargin: '0px 0px -15% 0px',
        threshold: 0.2,
      },
    );

    items.forEach((el) => io.observe(el));
    observerRef.current = io;

    setTimeout(() => {
      items.forEach((el) => {
        const rect = el.getBoundingClientRect();
        const inView = rect.top < window.innerHeight * 0.85 && rect.bottom > 0;
        if (inView) el.classList.add('is-visible');
      });
    }, 0);

    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
        observerRef.current = null;
      }
    };
  }, [data]);

  return (
    <div className="about__stats" ref={containerRef}>
      {data.map((item, index) => (
        <div className="about__stats-item" key={`${item.topLabel}-${item.number}-${index}`}>
          <div className="label-top">{item.topLabel}</div>
          <div className="stat-number">{item.number}</div>
          <div className="label-bottom">{item.bottomLabel}</div>
        </div>
      ))}
    </div>
  );
};

export default Stats;
