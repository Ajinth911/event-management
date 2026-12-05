import './AttendeeForm.css';
import { useState } from 'react';
import PropTypes from 'prop-types';
import { Minus, Plus, Upload } from 'lucide-react';
import toast from 'react-hot-toast';
import Input from '../common/Input';
import CouponInput from './CouponInput';
import { publicApi } from '../../services/api';

export default function AttendeeForm({
  attendee,
  onChange,
  formFields = [],
  errors = {},
  quantity,
  maxQuantity,
  onQuantityChange,
  appliedCoupon,
  onApplyCoupon,
  onRemoveCoupon,
  couponLoading,
  agreedTerms,
  onAgreeTermsChange,
}) {
  const [uploadingField, setUploadingField] = useState(null);

  const handleBaseChange = (field, value) => {
    onChange({ ...attendee, [field]: value });
  };

  const handleCustomChange = (name, value) => {
    onChange({
      ...attendee,
      customFields: {
        ...(attendee.customFields || {}),
        [name]: value,
      },
    });
  };

  const handleFileUpload = async (fieldName, file) => {
    if (!file) return;
    setUploadingField(fieldName);
    try {
      const { data } = await publicApi.uploadAttendeeFile(file);
      handleCustomChange(fieldName, data.url);
      toast.success(`Uploaded ${file.name}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'File upload failed.');
    } finally {
      setUploadingField(null);
    }
  };

  return (
    <div className="ev-aform">
      <div>
        <h3 className="ev-aform__title">Attendee Details</h3>
        <p className="ev-aform__sub">Please enter the information for each attendee.</p>
      </div>

      <div className="ev-aform__grid">
        <Input
          name="fullName"
          label="Ticket 1: Full Name"
          placeholder="e.g., Alex Johnson"
          value={attendee.fullName}
          onChange={(e) => handleBaseChange('fullName', e.target.value)}
          error={errors.fullName}
          required
        />

        <Input
          name="email"
          type="email"
          label="Email Address"
          placeholder="e.g., alex@company.com"
          value={attendee.email}
          onChange={(e) => handleBaseChange('email', e.target.value)}
          error={errors.email}
          required
        />

        <Input
          name="phone"
          type="tel"
          label="Phone Number"
          prefix="+91"
          placeholder="10-digit number"
          value={attendee.phone}
          onChange={(e) => handleBaseChange('phone', e.target.value)}
          error={errors.phone}
          required
        />

        {/* Dynamic Admin-Built Form Fields */}
        {formFields.map((field) => {
          const val = attendee.customFields?.[field.name] ?? '';
          const fieldErr = errors[`custom_${field.name}`];
          const spanClass = field.width === 'full' ? 'ev-aform__full' : '';

          if (field.type === 'checkbox') {
            return (
              <div key={field.name} className={`ev-aform__check-wrap ${spanClass}`}>
                <label className="ev-aform__checkbox">
                  <input
                    type="checkbox"
                    checked={Boolean(val)}
                    onChange={(e) => handleCustomChange(field.name, e.target.checked)}
                  />
                  <span>
                    {field.label}
                    {field.required && <strong className="ev-aform__req"> *</strong>}
                  </span>
                </label>
                {fieldErr && <p className="ev-aform__err">{fieldErr}</p>}
              </div>
            );
          }

          if (field.type === 'file') {
            return (
              <div key={field.name} className={`ev-aform__file-field ${spanClass}`}>
                <span className="ev-aform__file-label">
                  {field.label}
                  {field.required && <strong className="ev-aform__req"> *</strong>}
                </span>
                <label className="ev-aform__file-drop">
                  <Upload size={15} />
                  <span>
                    {uploadingField === field.name
                      ? 'Uploading...'
                      : val
                        ? 'File uploaded ✓ (click to replace)'
                        : field.placeholder || 'Choose file (PDF / Image)'}
                  </span>
                  <input
                    type="file"
                    hidden
                    onChange={(e) => handleFileUpload(field.name, e.target.files?.[0])}
                  />
                </label>
                {fieldErr && <p className="ev-aform__err">{fieldErr}</p>}
              </div>
            );
          }

          return (
            <div key={field.name} className={spanClass}>
              <Input
                name={field.name}
                type={field.type === 'phone' ? 'tel' : field.type}
                label={field.label}
                placeholder={field.placeholder}
                options={field.options || []}
                required={field.required}
                helperText={field.helperText}
                value={val}
                error={fieldErr}
                onChange={(e) => handleCustomChange(field.name, e.target.value)}
              />
            </div>
          );
        })}
      </div>

      {/* Terms Agreement matching Image 3 */}
      <div className="ev-aform__terms">
        <label className="ev-aform__checkbox">
          <input
            type="checkbox"
            checked={agreedTerms}
            onChange={(e) => onAgreeTermsChange(e.target.checked)}
          />
          <span>I agree to the event terms &amp; privacy policy.</span>
        </label>
        {errors.agreedTerms && <p className="ev-aform__err">{errors.agreedTerms}</p>}
      </div>

      {/* Bottom Pass Count + Coupon Row matching Image 3 */}
      <div className="ev-aform__bottom-row">
        <div className="ev-aform__passes">
          <span className="ev-aform__passes-label">Number of Passes</span>
          <div className="ev-aform__stepper">
            <button
              type="button"
              className="ev-aform__step-btn"
              onClick={() => onQuantityChange(Math.max(1, quantity - 1))}
              disabled={quantity <= 1}
              aria-label="Decrease quantity"
            >
              <Minus size={15} />
            </button>
            <span className="ev-aform__qty">{quantity}</span>
            <button
              type="button"
              className="ev-aform__step-btn"
              onClick={() => onQuantityChange(Math.min(maxQuantity, quantity + 1))}
              disabled={quantity >= maxQuantity}
              aria-label="Increase quantity"
            >
              <Plus size={15} />
            </button>
          </div>
        </div>

        <div className="ev-aform__coupon">
          <CouponInput
            appliedCoupon={appliedCoupon}
            onApply={onApplyCoupon}
            onRemove={onRemoveCoupon}
            loading={couponLoading}
          />
        </div>
      </div>
    </div>
  );
}

AttendeeForm.propTypes = {
  attendee: PropTypes.object.isRequired,
  onChange: PropTypes.func.isRequired,
  formFields: PropTypes.array,
  errors: PropTypes.object,
  quantity: PropTypes.number.isRequired,
  maxQuantity: PropTypes.number.isRequired,
  onQuantityChange: PropTypes.func.isRequired,
  appliedCoupon: PropTypes.object,
  onApplyCoupon: PropTypes.func.isRequired,
  onRemoveCoupon: PropTypes.func.isRequired,
  couponLoading: PropTypes.bool,
  agreedTerms: PropTypes.bool.isRequired,
  onAgreeTermsChange: PropTypes.func.isRequired,
};

