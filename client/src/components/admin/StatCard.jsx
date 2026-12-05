import './StatCard.css';
import PropTypes from 'prop-types';
import { ArrowUpRight, Activity } from 'lucide-react';

export default function StatCard({
  label,
  value,
  subValue = '',
  trend = '',
  progress = null,
  progressLabel = '',
  livePulse = false,
}) {
  return (
    <article className="ev-stat">
      <div className="ev-stat__head">
        <span className="ev-stat__label">{label}</span>
        {livePulse && (
          <span className="ev-stat__pulse" aria-label="Live">
            <Activity size={16} />
          </span>
        )}
      </div>

      <div className="ev-stat__value-row">
        <strong className="ev-stat__value">{value}</strong>
        {subValue && <span className="ev-stat__sub">{subValue}</span>}
      </div>

      {trend && (
        <span className="ev-stat__trend">
          <ArrowUpRight size={13} />
          {trend}
        </span>
      )}

      {typeof progress === 'number' && (
        <div className="ev-stat__progress-wrap">
          <div className="ev-stat__bar">
            <div
              className="ev-stat__bar-fill"
              style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
            />
          </div>
          {progressLabel && <span className="ev-stat__progress-label">{progressLabel}</span>}
        </div>
      )}
    </article>
  );
}

StatCard.propTypes = {
  label: PropTypes.string.isRequired,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  subValue: PropTypes.string,
  trend: PropTypes.string,
  progress: PropTypes.number,
  progressLabel: PropTypes.string,
  livePulse: PropTypes.bool,
};

