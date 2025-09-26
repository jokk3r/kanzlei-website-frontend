import React, { useEffect } from 'react';
import ContactMap from '../components/ContactMap/ContactMap';
import { useContacts } from '../store/store';

type Section = { heading: string; content: any[] };
type MapCfg = { lat: number; lng: number; zoom?: number; markerLabel?: string };

const Kontakten: React.FC = () => {
  const { data: contactsDoc } = useContacts();

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    }
  }, []);

  const sections: Section[] = Array.isArray((contactsDoc?.data as any)?.sections)
    ? ((contactsDoc!.data as any).sections as Section[])
    : [];

  const map = ((contactsDoc?.data as any)?.map || {}) as MapCfg;

  return (
    <section className="about contacts" aria-labelledby="contactsTitle">
      <h2 className="kurioses__title">Kontakten</h2>
      <div className="about__content">
        <div className="about__content-body">
          {sections.map((s, i) => (
            <div className="about__row" key={`${s.heading}-${i}`}>
              <div className="about__title">{s.heading}</div>
              <div className="about__text">
                {Array.isArray(s.content) &&
                  s.content.map((html, j) =>
                    typeof html === 'string' ? (
                      <p key={j} dangerouslySetInnerHTML={{ __html: html }} />
                    ) : null,
                  )}
              </div>
            </div>
          ))}

          <div className="about__row">
            <div className="about__title">Karte</div>
            <div className="about__text">
              <div
                className="contacts__map"
                role="region"
                aria-label="Karte – Standort der Kanzlei">
                <ContactMap
                  center={[map.lat ?? 52.4995, map.lng ?? 13.4179]}
                  zoom={map.zoom || 15}
                  label={map.markerLabel || 'Kanzlei'}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Kontakten;
