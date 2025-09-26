import React, { useEffect } from 'react';
import { useDatenschutz } from '../../store/store';

const Datenschutzerklaerung: React.FC = () => {
  const { data: dDoc } = useDatenschutz();

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    }
  }, []);

  const title = typeof dDoc?.title === 'string' ? dDoc.title : 'Datenschutzerklärung';
  const sections: any[] = Array.isArray((dDoc?.data as any)?.sections)
    ? ((dDoc!.data as any).sections as any[])
    : [];

  return (
    <section className="datenschutz">
      <div className="datenschutz__container">
        <h1 className="datenschutz__title">{title}</h1>

        <nav className="datenschutz__toc">
          <h2>Inhaltsverzeichnis</h2>
          <ul>
            {sections.map((section, index) => {
              const id = `section-${index}`;
              return (
                <li key={index}>
                  <a href={`#${id}`}>{section.heading}</a>
                </li>
              );
            })}
          </ul>
        </nav>

        {sections.map((section, index) => {
          const id = `section-${index}`;
          return (
            <div key={index} id={id} className="datenschutz__section">
              <h2>{section.heading}</h2>
              {Array.isArray(section.content) &&
                section.content.map((item: any, i: number) => {
                  if (typeof item === 'string') {
                    return <p key={i} dangerouslySetInnerHTML={{ __html: item }} />;
                  }
                  if (item && typeof item === 'object' && Array.isArray(item.list)) {
                    return (
                      <ul key={i}>
                        {item.list.map((li: string, liIndex: number) => (
                          <li key={liIndex}>{li}</li>
                        ))}
                      </ul>
                    );
                  }
                  return null;
                })}
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default Datenschutzerklaerung;
