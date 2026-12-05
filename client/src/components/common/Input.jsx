import './Input.css';
import PropTypes from 'prop-types';

export default function Input({
  id,
  name,
  label,
  type = 'text',
  value,
  onChange,
  placeholder = '',
  error = '',
  helperText = '',
  required = false,
  disabled = false,
  prefix = null,
  icon = null,
  options = [],
  rows = 3,
  className = '',
  ...rest
}) {
  const fieldId = id || name;

  return (
    <div className={`ev-field ${error ? 'ev-field--error' : ''} ${className}`.trim()}>
      {label && (
        <label htmlFor={fieldId} className="ev-field__label">
          {label}
          {required && <span className="ev-field__req">*</span>}
        </label>
      )}

      <div className="ev-field__control-wrap">
        {prefix && <span className="ev-field__prefix">{prefix}</span>}
        {icon && <span className="ev-field__icon">{icon}</span>}

        {type === 'textarea' ? (
          <textarea
            id={fieldId}
            name={name}
            value={value ?? ''}
            onChange={onChange}
            placeholder={placeholder}
            required={required}
            disabled={disabled}
            rows={rows}
            className="ev-field__control ev-field__textarea"
            aria-invalid={Boolean(error)}
            {...rest}
          />
        ) : type === 'select' || type === 'dropdown' ? (
          <select
            id={fieldId}
            name={name}
            value={value ?? ''}
            onChange={onChange}
            required={required}
            disabled={disabled}
            className="ev-field__control ev-field__select"
            aria-invalid={Boolean(error)}
            {...rest}
          >
            <option value="">{placeholder || 'Select an option'}</option>
            {options.map((opt) => {
              const optVal = typeof opt === 'object' ? opt.value : opt;
              const optLabel = typeof opt === 'object' ? opt.label : opt;
              return (
                <option key={optVal} value={optVal}>
                  {optLabel}
                </option>
              );
            })}
          </select>
        ) : (
          <input
            id={fieldId}
            name={name}
            type={type}
            value={value ?? ''}
            onChange={onChange}
            placeholder={placeholder}
            required={required}
            disabled={disabled}
            className={`ev-field__control ${prefix ? 'ev-field__control--with-prefix' : ''} ${
              icon ? 'ev-field__control--with-icon' : ''
            }`.trim()}
            aria-invalid={Boolean(error)}
            {...rest}
          />
        )}
      </div>

      {error ? (
        <p className="ev-field__error" role="alert">
          {error}
        </p>
      ) : (
        helperText && <p className="ev-field__helper">{helperText}</p>
      )}
    </div>
  );
}

Input.propTypes = {
  id: PropTypes.string,
  name: PropTypes.string,
  label: PropTypes.string,
  type: PropTypes.string,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  onChange: PropTypes.func,
  placeholder: PropTypes.string,
  error: PropTypes.string,
  helperText: PropTypes.string,
  required: PropTypes.bool,
  disabled: PropTypes.bool,
  prefix: PropTypes.node,
  icon: PropTypes.node,
  options: PropTypes.array,
  rows: PropTypes.number,
  className: PropTypes.string,
};

