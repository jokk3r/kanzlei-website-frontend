import React, { useEffect, useMemo, useState } from 'react';
import { useTeam } from '../../store/store';

import photo1 from './../../assets/img/beispielPhoto.jpg';
import photo2 from './../../assets/img/beispielPhoto1.jpg';
import photo3 from './../../assets/img/beispielPhoto2.jpg';
import diplom1 from './../../assets/img/diplom1.jpg';
import diplom2 from './../../assets/img/diplom2.jpg';
import diplom3 from './../../assets/img/diplom3.jpg';
import diplom4 from './../../assets/img/diplom4.jpg';

const Team: React.FC = () => {
  const { data: teamDoc } = useTeam();
  const teamData: any[] = Array.isArray(teamDoc?.data) ? (teamDoc!.data as any[]) : [];

  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    }
  }, []);

  useEffect(() => {
    if (activeIndex >= teamData.length) {
      setActiveIndex(0);
    }
  }, [teamData, activeIndex]);

  const images: Record<string, string> = useMemo(
    () => ({
      'beispielPhoto.jpg': photo1,
      'beispielPhoto1.jpg': photo2,
      'beispielPhoto2.jpg': photo3,
    }),
    [],
  );

  const diplomas: Record<string, string> = useMemo(
    () => ({
      'diplom1.jpg': diplom1,
      'diplom2.jpg': diplom2,
      'diplom3.jpg': diplom3,
      'diplom4.jpg': diplom4,
    }),
    [],
  );

  if (teamData.length === 0) {
    return (
      <section className="team">
        <h2 className="team__title">Unser Team</h2>
        <p>Keine Teamdaten vorhanden.</p>
      </section>
    );
  }

  return (
    <section className="team">
      <h2 className="team__title">Unser Team</h2>

      <div className="team__container">
        <div className="team__side">
          {teamData.map((member, index) => {
            if (index === activeIndex) return null;
            const previewSrc = images[member.photo] || images['beispielPhoto.jpg'];
            return (
              <div key={index} className="team__mini" onClick={() => setActiveIndex(index)}>
                <img src={previewSrc} alt={member.name} />
                <div className="team__mini-info">
                  <h4>{member.name}</h4>
                  <p>{member.role}</p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="team__main">
          <img
            src={images[teamData[activeIndex].photo] || images['beispielPhoto.jpg']}
            alt={teamData[activeIndex].name}
            className="team__photo"
          />
          <div className="team__info">
            <h3 className="team__name">{teamData[activeIndex].name}</h3>
            <p className="team__role">{teamData[activeIndex].role}</p>
            <ul className="team__areas">
              {Array.isArray(teamData[activeIndex].areas) &&
                teamData[activeIndex].areas.map((area: string, idx: number) => (
                  <li key={idx}>{area}</li>
                ))}
            </ul>
            <p className="team__desc">{teamData[activeIndex].description}</p>

            {Array.isArray(teamData[activeIndex].memberships) &&
              teamData[activeIndex].memberships.length > 0 && (
                <ul className="team__memberships">
                  {teamData[activeIndex].memberships.map((m: string, i: number) => (
                    <li key={i}>{m}</li>
                  ))}
                </ul>
              )}

            {/*  {Array.isArray(teamData[activeIndex].diplomas) &&
              teamData[activeIndex].diplomas.length > 0 && (
                <div className="team__diploma">
                  {teamData[activeIndex].diplomas.map((diplomaFile: string, idx: number) => (
                    <img
                      key={idx}
                      src={diplomas[diplomaFile] || diplom1}
                      alt={`Diplom ${idx + 1}`}
                    />
                  ))}
                </div>
              )} */}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Team;
