import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSiteSettings, useContentByKey } from '../../store/store';

const Footer: React.FC = () => {
  const navigate = useNavigate();

  const { data: settingsDoc } = useSiteSettings();
  const { data: footerDoc } = useContentByKey('component.footer', false);

  const kanzlei = (settingsDoc?.data as any)?.kanzlei || {
    name: 'Rechtsanwälte Mattt & Partner',
    address: 'Hauptstr. 44, 14212 Bonn, Deutschland',
    phone: '+49 (0)30 43535',
    fax: '+49 (0)30 5334535',
    email: 'mail@bor.de',
  };

  const footer = (footerDoc?.data as any) || {};
  const fields: string[] = Array.isArray(footer.fields) ? footer.fields : [];
  const links: { label: string; url: string }[] = Array.isArray(footer.links) ? footer.links : [];
  const openingHours = footer.openingHours || { weekdays: '', weekend: '' };
  const bottom = footer.bottom || { copyright: '', disclaimer: '' };

  const handleClick = (field: string) => {
    navigate(`/services?field=${encodeURIComponent(field)}`);
  };

  return (
    <footer className="footer">
      <div className="footer__container">
        <div className="footer__col">
          <h3>Kanzlei</h3>
          <p>{kanzlei.name}</p>
          <p>{kanzlei.address}</p>
          <p>
            Telefon: <a href={`tel:${kanzlei.phone}`}>{kanzlei.phone}</a>
          </p>
          <p>Fax: {kanzlei.fax}</p>
          <p>
            E-Mail: <a href={`mailto:${kanzlei.email}`}>{kanzlei.email}</a>
          </p>
        </div>

        <div className="footer__col footer__fields">
          <h3>Tätigkeitsfelder</h3>
          <ul>
            {fields.map((field, i) => (
              <li key={i} onClick={() => handleClick(field)}>
                {field}
              </li>
            ))}
          </ul>
        </div>

        <div className="footer__col">
          <h3>Rechtliches</h3>
          <ul>
            {links.map((link, i) => (
              <li key={i}>
                <Link to={link.url}>{link.label}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="footer__col">
          <h3>Öffnungszeiten</h3>
          <p>{openingHours.weekdays}</p>
          <p>{openingHours.weekend}</p>
        </div>
      </div>

      <div className="footer__bottom">
        <p>{bottom?.copyright}</p>
        <p className="footer__disclaimer">{bottom?.disclaimer}</p>
      </div>
    </footer>
  );
};

export default Footer;
