import './StepIndicator.css';
import PropTypes from 'prop-types';
import { Check, ArrowRight } from 'lucide-react';

const STEPS = [
  { id: 1, label: '1. Select Pass' },
  { id: 2, label: '2. Attendee Details' },
  { id: 3, label: '3. Review' },
  { id: 4, label: '4. Pay' },
];

export default function StepIndicator({ currentStep, onStepClick }) {
  return (
    <nav className="ev-steps" aria-label="Registration steps">
      <ol className="ev-steps__list">
        {STEPS.map((step, index) => {
          const isCompleted = currentStep > step.id;
          const isActive = currentStep === step.id;
          const clickable = isCompleted && typeof onStepClick === 'function';

          return (
            <li key={step.id} className="ev-steps__item">
              <button
                type="button"
                disabled={!clickable}
                onClick={() => clickable && onStepClick(step.id)}
                className={`ev-steps__pill ${isActive ? 'ev-steps__pill--active' : ''} ${
                  isCompleted ? 'ev-steps__pill--done' : ''
                }`}
                aria-current={isActive ? 'step' : undefined}
              >
                {isCompleted && (
                  <span className="ev-steps__check" aria-hidden="true">
                    <Check size={12} />
                  </span>
                )}
                <span>{step.label}</span>
              </button>
              {index < STEPS.length - 1 && (
                <ArrowRight size={15} className="ev-steps__arrow" aria-hidden="true" />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

StepIndicator.propTypes = {
  currentStep: PropTypes.number.isRequired,
  onStepClick: PropTypes.func,
};

