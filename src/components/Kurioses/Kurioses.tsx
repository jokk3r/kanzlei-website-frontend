import React, { useEffect, useState } from 'react';
import { useKurioses } from '../../store/store';

const Kurioses: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const { data: kDoc } = useKurioses();

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    }
  }, []);

  const pageTitle =
    typeof kDoc?.title === 'string'
      ? kDoc.title
      : 'Kurioses aus der Rechtsprechung und Gesetzgebung';

  const sections: any[] = Array.isArray((kDoc?.data as any)?.sections)
    ? ((kDoc!.data as any).sections as any[])
    : [];

  const sec1 = sections[0] || { title: '', description: '', items: [] };
  const sec2 = sections[1] || { title: '', description: '', laws: [] };

  const toggleLaw = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section className="kurioses">
      <h2 className="kurioses__title">{pageTitle}</h2>
      <div className="kurioses__content">
        <div className="kurioses__section">
          <h3 className="kurioses__subtitle">{sec1.title}</h3>
          <p className="kurioses__description">{sec1.description}</p>
          <ul className="kurioses__list">
            {Array.isArray(sec1.items) &&
              sec1.items.map((item: string, idx: number) => (
                <li key={idx} className="kurioses__quote">
                  „{item}“
                </li>
              ))}
          </ul>
        </div>

        <div className="kurioses__section">
          <h3 className="kurioses__subtitle">{sec2.title}</h3>
          <p className="kurioses__description">{sec2.description}</p>

          <div className="kurioses__laws">
            {Array.isArray(sec2.laws) &&
              sec2.laws.map((law: any, index: number) => (
                <div
                  key={index}
                  className={`kurioses__law ${openIndex === index ? 'kurioses__law--open' : ''}`}>
                  <div className="kurioses__law-header" onClick={() => toggleLaw(index)}>
                    <span className="kurioses__law-name">{law.name}</span>
                    <span className="kurioses__law-paragraph">{law.paragraph}</span>
                    <span className="kurioses__toggle">{openIndex === index ? '−' : '+'}</span>
                  </div>

                  <div
                    className="kurioses__law-body"
                    style={{
                      maxHeight: openIndex === index ? '2000px' : '0',
                      overflow: 'hidden',
                    }}>
                    {Array.isArray(law.clauses) && (
                      <ul className="kurioses__clauses">
                        {law.clauses.map((clause: string, cIdx: number) => (
                          <li key={cIdx}>{clause}</li>
                        ))}
                      </ul>
                    )}

                    {Array.isArray(law.rechtsprechung) && (
                      <div className="kurioses__rechtsprechung">
                        <h4>Rechtsprechung:</h4>
                        <ul>
                          {law.rechtsprechung.map((r: any, rIdx: number) => (
                            <li key={rIdx}>
                              <strong>{r.jahr}</strong> – {r.gericht}: {r.urteil}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {law.anmerkung && <p className="kurioses__anmerkung">{law.anmerkung}</p>}
                  </div>
                </div>
              ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Kurioses;
