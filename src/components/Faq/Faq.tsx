import React, { useState, useEffect } from 'react';
import { useFAQ } from '../../store/store';
import arrowUp from './../../assets/img/arrow-up.svg';
import { useSmoothScroll } from '../../hooks/useSmoothScroll';

const Faq: React.FC = () => {
  const [openIndexes, setOpenIndexes] = useState<number[]>([]);
  const [isDesktop, setIsDesktop] = useState(false);

  const { data: faqDoc } = useFAQ();
  const faqData: { question: string; answer: string }[] = Array.isArray(faqDoc?.data)
    ? (faqDoc!.data as any)
    : [];

  useEffect(() => {
    const checkScreen = () => setIsDesktop(window.innerWidth >= 1024);
    checkScreen();
    window.addEventListener('resize', checkScreen);
    return () => window.removeEventListener('resize', checkScreen);
  }, []);

  const toggleItem = (index: number) => {
    if (isDesktop) {
      setOpenIndexes((prev) => (prev.includes(index) ? [] : [index]));
    } else {
      setOpenIndexes((prev) =>
        prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index],
      );
    }
  };

  const { scrollToId } = useSmoothScroll({
    headerSelector: 'header',
    duration: 1200,
  });

  const scrollToHero = () => {
    void scrollToId('home');
  };

  return (
    <section id="faq" className="faq">
      <h2 className="faq__title">Häufige Fragen</h2>
      <div className="faq__list">
        {faqData.map((item, index) => {
          const isOpen = openIndexes.includes(index);
          return (
            <div key={index} className={`faq__item ${isOpen ? 'faq__item--open' : ''}`}>
              <div className="faq__question" onClick={() => toggleItem(index)}>
                <span>{item.question}</span>
                <span className="faq__toggle">{isOpen ? '−' : '+'}</span>
              </div>
              <div
                className="faq__answer"
                style={{
                  maxHeight: isOpen ? '500px' : '0px',
                  opacity: isOpen ? 1 : 0,
                }}>
                <p>{item.answer}</p>
              </div>
            </div>
          );
        })}
      </div>

      <button
        className="hero__down-button faq__up-button hero__down-button--dark-red"
        onClick={scrollToHero}
        aria-label="Nach oben zum Hero scrollen"
        type="button">
        <img src={arrowUp} alt="arrow up" />
      </button>
    </section>
  );
};

export default Faq;
