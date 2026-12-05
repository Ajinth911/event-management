import './Countdown.css';
import PropTypes from 'prop-types';
import { useCountdown } from '../../hooks/useCountdown';

export default function Countdown({ targetDate, label = 'Live Countdown Timer', compact = false }) {
  const { formatted, isExpired } = useCountdown(targetDate);

  const units = [
    { value: formatted.days, label: 'days', short: 'd' },
    { value: formatted.hours, label: 'hours', short: 'h' },
    { value: formatted.minutes, label: 'mins', short: 'm' },
    { value: formatted.seconds, label: 'secs', short: 's' },
  ];

  return (
    <div className={`ev-countdown ${compact ? 'ev-countdown--compact' : ''}`}>
      {label && <p className="ev-countdown__label">{isExpired ? 'Event is Live Now!' : label}</p>}
      <div className="ev-countdown__grid" role="timer" aria-live="off">
        {units.map((unit) => (
          <div key={unit.label} className="ev-countdown__box">
            <span className="ev-countdown__num">
              {unit.value}
              {compact && <span className="ev-countdown__short">{unit.short}</span>}
            </span>
            <span className="ev-countdown__unit">{unit.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

Countdown.propTypes = {
  targetDate: PropTypes.oneOfType([PropTypes.string, PropTypes.instanceOf(Date)]),
  label: PropTypes.string,
  compact: PropTypes.bool,
};

