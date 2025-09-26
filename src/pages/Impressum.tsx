import React, { useEffect } from 'react';
import { useImpressum } from '../store/store';

const Impressum: React.FC = () => {
  const { data: iDoc } = useImpressum();

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    }
  }, []);

  const title = typeof iDoc?.title === 'string' ? iDoc.title : 'Impressum';
  const sections: any[] = Array.isArray((iDoc?.data as any)?.sections)
    ? ((iDoc!.data as any).sections as any[])
    : [];

  return (
    <section className="impressum" id="top">
      <div className="impressum__container">
        <h1 className="impressum__title">{title}</h1>

        <nav className="impressum__toc">
          <h2>Inhaltsverzeichnis</h2>
          <ul>
            {sections.map((section, index) => {
              const id = `section-${index}`;
              const heading =
                typeof section?.heading === 'string' ? section.heading : `Abschnitt ${index + 1}`;
              return (
                <li key={index}>
                  <a href={`#${id}`}>{heading}</a>
                </li>
              );
            })}
          </ul>
        </nav>

        {sections.map((section, index) => {
          const id = `section-${index}`;
          const heading =
            typeof section?.heading === 'string' ? section.heading : `Abschnitt ${index + 1}`;
          const contentArray: any[] = Array.isArray(section?.content)
            ? (section.content as any[])
            : [];

          return (
            <div key={index} id={id} className="impressum__section">
              <h2>{heading}</h2>

              {contentArray.map((item: any, i: number) => {
                const isString = typeof item === 'string';
                const isList = item && typeof item === 'object' && Array.isArray(item.list);

                if (isString) {
                  return <p key={i} dangerouslySetInnerHTML={{ __html: item as string }} />;
                }

                if (isList) {
                  const listItems: string[] = (item.list as string[]).filter(
                    (li) => typeof li === 'string',
                  );
                  return (
                    <ul key={i}>
                      {listItems.map((li: string, liIndex: number) => (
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

export default Impressum;
