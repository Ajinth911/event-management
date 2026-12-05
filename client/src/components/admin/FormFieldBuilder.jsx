import './FormFieldBuilder.css';
import PropTypes from 'prop-types';
import { Plus, Trash2, ArrowUp, ArrowDown } from 'lucide-react';
import Input from '../common/Input';
import Button from '../common/Button';

const FIELD_TYPES = [
  { value: 'text', label: 'Text Input' },
  { value: 'email', label: 'Email' },
  { value: 'phone', label: 'Phone Number' },
  { value: 'number', label: 'Number' },
  { value: 'dropdown', label: 'Dropdown Select' },
  { value: 'checkbox', label: 'Checkbox' },
  { value: 'textarea', label: 'Textarea' },
  { value: 'file', label: 'File Upload' },
];

export default function FormFieldBuilder({ fields = [], onChange, onSave, saving = false }) {
  const addField = () => {
    const idx = fields.length + 1;
    onChange([
      ...fields,
      {
        name: `customField${idx}`,
        label: `Custom Field ${idx}`,
        type: 'text',
        placeholder: '',
        required: false,
        options: [],
        width: 'half',
        order: fields.length,
      },
    ]);
  };

  const updateField = (idx, patch) => {
    const next = fields.map((f, i) => (i === idx ? { ...f, ...patch } : f));
    onChange(next);
  };

  const removeField = (idx) => {
    onChange(fields.filter((_, i) => i !== idx));
  };

  const moveField = (idx, dir) => {
    const target = idx + dir;
    if (target < 0 || target >= fields.length) return;
    const next = [...fields];
    const [item] = next.splice(idx, 1);
    next.splice(target, 0, item);
    onChange(next.map((f, i) => ({ ...f, order: i })));
  };

  return (
    <div className="ev-fbuilder">
      <div className="ev-fbuilder__head">
        <div>
          <h3>Registration Form Fields</h3>
          <p>
            Full Name, Email, and Phone are always included. Add custom questions below.
          </p>
        </div>
        <div className="ev-fbuilder__head-actions">
          <Button variant="outline" size="sm" icon={<Plus size={14} />} onClick={addField}>
            Add Field
          </Button>
          <Button variant="primary" size="sm" loading={saving} onClick={onSave}>
            Save Form Fields
          </Button>
        </div>
      </div>

      {fields.length === 0 ? (
        <div className="state-card">
          <p className="state-card-title">No custom form fields</p>
          <p className="state-card-desc">
            Click &ldquo;Add Field&rdquo; to collect Job Role, Company, T-Shirt Size, Resume, etc.
          </p>
        </div>
      ) : (
        <div className="ev-fbuilder__list">
          {fields.map((field, idx) => (
            <div key={idx} className="ev-fbuilder__card">
              <div className="ev-fbuilder__card-top">
                <span className="ev-fbuilder__index">Field #{idx + 1}</span>
                <div className="ev-fbuilder__card-controls">
                  <button
                    type="button"
                    onClick={() => moveField(idx, -1)}
                    disabled={idx === 0}
                    aria-label="Move up"
                  >
                    <ArrowUp size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveField(idx, 1)}
                    disabled={idx === fields.length - 1}
                    aria-label="Move down"
                  >
                    <ArrowDown size={14} />
                  </button>
                  <button
                    type="button"
                    className="ev-fbuilder__del"
                    onClick={() => removeField(idx)}
                    aria-label="Remove field"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              <div className="ev-fbuilder__grid">
                <Input
                  label="Label"
                  value={field.label}
                  onChange={(e) => {
                    const label = e.target.value;
                    const key = label
                      .toLowerCase()
                      .replace(/[^a-z0-9]+(.)/g, (_, chr) => chr.toUpperCase())
                      .replace(/[^a-zA-Z0-9]/g, '');
                    updateField(idx, { label, name: key || field.name });
                  }}
                />
                <Input
                  label="Field Type"
                  type="select"
                  value={field.type}
                  options={FIELD_TYPES}
                  onChange={(e) => updateField(idx, { type: e.target.value })}
                />
                <Input
                  label="Placeholder"
                  value={field.placeholder || ''}
                  onChange={(e) => updateField(idx, { placeholder: e.target.value })}
                />
                <Input
                  label="Width"
                  type="select"
                  value={field.width || 'half'}
                  options={[
                    { value: 'half', label: 'Half Width (2 cols)' },
                    { value: 'full', label: 'Full Width' },
                  ]}
                  onChange={(e) => updateField(idx, { width: e.target.value })}
                />
              </div>

              {field.type === 'dropdown' && (
                <Input
                  label="Dropdown Options (comma-separated)"
                  value={(field.options || []).join(', ')}
                  placeholder="Designer, Engineer, Founder, Student"
                  onChange={(e) =>
                    updateField(idx, {
                      options: e.target.value
                        .split(',')
                        .map((o) => o.trim())
                        .filter(Boolean),
                    })
                  }
                />
              )}

              <label className="ev-fbuilder__req">
                <input
                  type="checkbox"
                  checked={Boolean(field.required)}
                  onChange={(e) => updateField(idx, { required: e.target.checked })}
                />
                <span>Required field</span>
              </label>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

FormFieldBuilder.propTypes = {
  fields: PropTypes.array.isRequired,
  onChange: PropTypes.func.isRequired,
  onSave: PropTypes.func.isRequired,
  saving: PropTypes.bool,
};

