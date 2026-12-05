import './TicketEditor.css';
import { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import Input from '../common/Input';
import Button from '../common/Button';

const EMPTY = {
  eventId: '',
  name: '',
  description: '',
  price: 1999,
  earlyBirdPrice: '',
  earlyBirdEndDate: '',
  gstPercent: 18,
  seatLimit: 500,
  maxPerOrder: 10,
  saleStartDate: '',
  saleEndDate: '',
  featuresText: 'Full event access\nKeynotes & Workshops\nNetworking lounge',
  isPopular: false,
  isActive: true,
};

export default function TicketEditor({
  initialTicket = null,
  events = [],
  onSave,
  onCancel,
  saving = false,
}) {
  const [form, setForm] = useState(EMPTY);

  useEffect(() => {
    if (initialTicket) {
      setForm({
        eventId: initialTicket.eventId?._id || initialTicket.eventId || events[0]?._id || '',
        name: initialTicket.name || '',
        description: initialTicket.description || '',
        price: initialTicket.price ?? 0,
        earlyBirdPrice: initialTicket.earlyBirdPrice ?? '',
        earlyBirdEndDate: initialTicket.earlyBirdEndDate
          ? String(initialTicket.earlyBirdEndDate).slice(0, 10)
          : '',
        gstPercent: initialTicket.gstPercent ?? 18,
        seatLimit: initialTicket.seatLimit ?? 100,
        maxPerOrder: initialTicket.maxPerOrder ?? 10,
        saleStartDate: initialTicket.saleStartDate
          ? String(initialTicket.saleStartDate).slice(0, 10)
          : '',
        saleEndDate: initialTicket.saleEndDate
          ? String(initialTicket.saleEndDate).slice(0, 10)
          : '',
        featuresText: (initialTicket.features || []).join('\n'),
        isPopular: Boolean(initialTicket.isPopular),
        isActive: initialTicket.isActive !== false,
      });
    } else {
      setForm({ ...EMPTY, eventId: events[0]?._id || '' });
    }
  }, [initialTicket, events]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = {
      eventId: form.eventId,
      name: form.name.trim(),
      description: form.description.trim(),
      price: Number(form.price),
      earlyBirdPrice: form.earlyBirdPrice === '' ? null : Number(form.earlyBirdPrice),
      earlyBirdEndDate: form.earlyBirdEndDate || null,
      gstPercent: Number(form.gstPercent),
      seatLimit: Number(form.seatLimit),
      maxPerOrder: Number(form.maxPerOrder),
      saleStartDate: form.saleStartDate || null,
      saleEndDate: form.saleEndDate || null,
      features: form.featuresText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean),
      isPopular: form.isPopular,
      isActive: form.isActive,
    };
    onSave(payload);
  };

  return (
    <form className="ev-teditor" onSubmit={handleSubmit}>
      <div className="ev-teditor__grid">
        <Input
          label="Event"
          type="select"
          value={form.eventId}
          required
          options={events.map((ev) => ({ value: ev._id, label: ev.title }))}
          onChange={(e) => setForm({ ...form, eventId: e.target.value })}
        />
        <Input
          label="Tier Name"
          placeholder="e.g., General Pass"
          value={form.name}
          required
          onChange={(e) => setForm({ ...form, name: e.target.value })}
        />
        <Input
          label="Price (INR ₹)"
          type="number"
          min="0"
          value={form.price}
          required
          onChange={(e) => setForm({ ...form, price: e.target.value })}
        />
        <Input
          label="GST (%)"
          type="number"
          min="0"
          max="100"
          value={form.gstPercent}
          onChange={(e) => setForm({ ...form, gstPercent: e.target.value })}
        />
        <Input
          label="Early Bird Price (optional)"
          type="number"
          min="0"
          placeholder="Leave blank if none"
          value={form.earlyBirdPrice}
          onChange={(e) => setForm({ ...form, earlyBirdPrice: e.target.value })}
        />
        <Input
          label="Early Bird Ends On"
          type="date"
          value={form.earlyBirdEndDate}
          onChange={(e) => setForm({ ...form, earlyBirdEndDate: e.target.value })}
        />
        <Input
          label="Seat Limit"
          type="number"
          min="0"
          value={form.seatLimit}
          required
          onChange={(e) => setForm({ ...form, seatLimit: e.target.value })}
        />
        <Input
          label="Max Tickets Per Order"
          type="number"
          min="1"
          max="50"
          value={form.maxPerOrder}
          onChange={(e) => setForm({ ...form, maxPerOrder: e.target.value })}
        />
        <Input
          label="Sale Start Date"
          type="date"
          value={form.saleStartDate}
          onChange={(e) => setForm({ ...form, saleStartDate: e.target.value })}
        />
        <Input
          label="Sale End Date"
          type="date"
          value={form.saleEndDate}
          onChange={(e) => setForm({ ...form, saleEndDate: e.target.value })}
        />
      </div>

      <Input
        label="Included Features (one per line)"
        type="textarea"
        rows={4}
        value={form.featuresText}
        onChange={(e) => setForm({ ...form, featuresText: e.target.value })}
      />

      <div className="ev-teditor__checks">
        <label className="ev-teditor__check">
          <input
            type="checkbox"
            checked={form.isPopular}
            onChange={(e) => setForm({ ...form, isPopular: e.target.checked })}
          />
          <span>Highlight with &ldquo;Most Popular&rdquo; badge</span>
        </label>
        <label className="ev-teditor__check">
          <input
            type="checkbox"
            checked={form.isActive}
            onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
          />
          <span>Active (visible on public page)</span>
        </label>
      </div>

      <div className="ev-teditor__actions">
        <Button variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" variant="primary" loading={saving}>
          {initialTicket ? 'Update Ticket Tier' : 'Create Ticket Tier'}
        </Button>
      </div>
    </form>
  );
}

TicketEditor.propTypes = {
  initialTicket: PropTypes.object,
  events: PropTypes.array,
  onSave: PropTypes.func.isRequired,
  onCancel: PropTypes.func.isRequired,
  saving: PropTypes.bool,
};

