import './CouponEditor.css';
import { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import Input from '../common/Input';
import Button from '../common/Button';

export default function CouponEditor({
  initialCoupon = null,
  events = [],
  tickets = [],
  onSave,
  onCancel,
  saving = false,
}) {
  const [form, setForm] = useState({
    eventId: events[0]?._id || '',
    code: '',
    discountType: 'flat',
    discountValue: 500,
    maxDiscountAmount: '',
    minOrderAmount: 0,
    expiryDate: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
    usageLimit: 100,
    applicableTicketIds: [],
    isActive: true,
  });

  useEffect(() => {
    if (initialCoupon) {
      setForm({
        eventId: initialCoupon.eventId?._id || initialCoupon.eventId || events[0]?._id || '',
        code: initialCoupon.code || '',
        discountType: initialCoupon.discountType || 'flat',
        discountValue: initialCoupon.discountValue ?? 0,
        maxDiscountAmount: initialCoupon.maxDiscountAmount ?? '',
        minOrderAmount: initialCoupon.minOrderAmount ?? 0,
        expiryDate: initialCoupon.expiryDate ? String(initialCoupon.expiryDate).slice(0, 10) : '',
        usageLimit: initialCoupon.usageLimit ?? 100,
        applicableTicketIds: (initialCoupon.applicableTicketIds || []).map((t) =>
          typeof t === 'object' ? t._id : t
        ),
        isActive: initialCoupon.isActive !== false,
      });
    }
  }, [initialCoupon, events]);

  const eventTickets = tickets.filter(
    (t) => String(t.eventId?._id || t.eventId) === String(form.eventId)
  );

  const toggleTicket = (id) => {
    setForm((prev) => ({
      ...prev,
      applicableTicketIds: prev.applicableTicketIds.includes(id)
        ? prev.applicableTicketIds.filter((tid) => tid !== id)
        : [...prev.applicableTicketIds, id],
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      ...form,
      code: form.code.trim().toUpperCase(),
      discountValue: Number(form.discountValue),
      maxDiscountAmount: form.maxDiscountAmount === '' ? null : Number(form.maxDiscountAmount),
      minOrderAmount: Number(form.minOrderAmount || 0),
      usageLimit: Number(form.usageLimit),
    });
  };

  return (
    <form className="ev-ceditor" onSubmit={handleSubmit}>
      <div className="ev-ceditor__grid">
        <Input
          label="Event"
          type="select"
          value={form.eventId}
          required
          options={events.map((ev) => ({ value: ev._id, label: ev.title }))}
          onChange={(e) => setForm({ ...form, eventId: e.target.value, applicableTicketIds: [] })}
        />
        <Input
          label="Coupon Code"
          placeholder="e.g., VIBE500"
          value={form.code}
          required
          onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
        />
        <Input
          label="Discount Type"
          type="select"
          value={form.discountType}
          options={[
            { value: 'flat', label: 'Flat Amount (₹)' },
            { value: 'percent', label: 'Percentage (%)' },
          ]}
          onChange={(e) => setForm({ ...form, discountType: e.target.value })}
        />
        <Input
          label={form.discountType === 'percent' ? 'Discount (%)' : 'Discount Amount (₹)'}
          type="number"
          min="0"
          value={form.discountValue}
          required
          onChange={(e) => setForm({ ...form, discountValue: e.target.value })}
        />
        <Input
          label="Expiry Date"
          type="date"
          value={form.expiryDate}
          required
          onChange={(e) => setForm({ ...form, expiryDate: e.target.value })}
        />
        <Input
          label="Usage Limit"
          type="number"
          min="1"
          value={form.usageLimit}
          required
          onChange={(e) => setForm({ ...form, usageLimit: e.target.value })}
        />
        <Input
          label="Min Order Amount (₹)"
          type="number"
          min="0"
          value={form.minOrderAmount}
          onChange={(e) => setForm({ ...form, minOrderAmount: e.target.value })}
        />
        {form.discountType === 'percent' && (
          <Input
            label="Max Discount Cap (₹, optional)"
            type="number"
            min="0"
            value={form.maxDiscountAmount}
            onChange={(e) => setForm({ ...form, maxDiscountAmount: e.target.value })}
          />
        )}
      </div>

      {eventTickets.length > 0 && (
        <div className="ev-ceditor__tickets">
          <span className="ev-ceditor__label">
            Applicable Ticket Tiers (leave unchecked to apply to all tiers)
          </span>
          <div className="ev-ceditor__chips">
            {eventTickets.map((t) => {
              const checked = form.applicableTicketIds.includes(t._id);
              return (
                <label
                  key={t._id}
                  className={`ev-ceditor__chip ${checked ? 'ev-ceditor__chip--active' : ''}`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleTicket(t._id)}
                  />
                  <span>{t.name}</span>
                </label>
              );
            })}
          </div>
        </div>
      )}

      <label className="ev-ceditor__active">
        <input
          type="checkbox"
          checked={form.isActive}
          onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
        />
        <span>Coupon is active</span>
      </label>

      <div className="ev-ceditor__actions">
        <Button variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" variant="primary" loading={saving}>
          {initialCoupon ? 'Update Coupon' : 'Create Coupon'}
        </Button>
      </div>
    </form>
  );
}

CouponEditor.propTypes = {
  initialCoupon: PropTypes.object,
  events: PropTypes.array,
  tickets: PropTypes.array,
  onSave: PropTypes.func.isRequired,
  onCancel: PropTypes.func.isRequired,
  saving: PropTypes.bool,
};

