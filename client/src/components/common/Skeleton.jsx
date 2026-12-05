import './Skeleton.css';
import PropTypes from 'prop-types';

export default function Skeleton({
  width = '100%',
  height = '20px',
  radius = '10px',
  className = '',
}) {
  return (
    <div
      className={`ev-skeleton ${className}`.trim()}
      style={{ width, height, borderRadius: radius }}
      aria-hidden="true"
    />
  );
}

Skeleton.propTypes = {
  width: PropTypes.string,
  height: PropTypes.string,
  radius: PropTypes.string,
  className: PropTypes.string,
};

