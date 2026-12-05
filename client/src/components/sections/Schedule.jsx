import './Schedule.css';
import { useState, useMemo } from 'react';
import PropTypes from 'prop-types';
import { useScrollReveal } from '../../utils/format';

export default function Schedule({ schedule = [], content = {} }) {
  const [ref, visible] = useScrollReveal();

  const days = useMemo(() => {
    const unique = Array.from(new Set(schedule.map((item) => item.day || 'Day 1')));
    return unique.length ? unique : ['Day 1'];
  }, [schedule]);

  const [activeDay, setActiveDay] = useState(days[0]);
  const filtered = schedule.filter((item) => (item.day || 'Day 1') === activeDay);

  return (
    <section
      id="schedule"
      ref={ref}
      className={`section-wrapper ev-schedule reveal ${visible ? 'is-visible' : ''}`}
    >
      <div className="container">
        <div className="ev-schedule__header">
          <div>
            <span className="section-overline">{content.overline || 'Schedule'}</span>
            <h2 className="section-title ev-schedule__title">
              {content.heading || 'Event Timeline'}
            </h2>
          </div>

          {days.length > 1 && (
            <div className="ev-schedule__tabs" role="tablist" aria-label="Schedule days">
              {days.map((day) => (
                <button
                  key={day}
                  type="button"
                  role="tab"
                  aria-selected={activeDay === day}
                  className={`ev-schedule__tab ${activeDay === day ? 'ev-schedule__tab--active' : ''}`}
                  onClick={() => setActiveDay(day)}
                >
                  {day}
                </button>
              ))}
            </div>
          )}
        </div>

        {filtered.length === 0 ? (
          <div className="state-card">
            <p className="state-card-title">Schedule being curated</p>
            <p className="state-card-desc">Detailed session timings will be published shortly.</p>
          </div>
        ) : (
          <ol className="ev-timeline">
            {filtered.map((item, idx) => (
              <li key={item._id || idx} className="ev-timeline__item">
                <div className="ev-timeline__time-col">
                  <span className="ev-timeline__time">{item.time}</span>
                  {item.endTime && <span className="ev-timeline__endtime">{item.endTime}</span>}
                </div>

                <div className="ev-timeline__axis" aria-hidden="true">
                  <span className="ev-timeline__dot" />
                  {idx !== filtered.length - 1 && <span className="ev-timeline__line" />}
                </div>

                <div className="ev-timeline__card">
                  <div className="ev-timeline__meta-row">
                    {Array.isArray(item.speakerIds) && item.speakerIds.length > 0 && (
                      <div className="ev-timeline__avatars">
                        {item.speakerIds.map((sp) => (
                          <img
                            key={sp._id || sp.name}
                            src={sp.avatar}
                            alt={sp.name}
                            title={`${sp.name} — ${sp.role || ''}`}
                            className="ev-timeline__avatar"
                          />
                        ))}
                      </div>
                    )}
                    {item.track && <span className="ev-timeline__track">{item.track}</span>}
                  </div>

                  <h3 className="ev-timeline__title">{item.title}</h3>
                  {item.description && <p className="ev-timeline__desc">{item.description}</p>}
                </div>
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}

Schedule.propTypes = {
  schedule: PropTypes.array,
  content: PropTypes.object,
};

