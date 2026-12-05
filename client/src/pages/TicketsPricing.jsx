import './TicketsPricing.css';
import { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { Plus, Edit3, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import AdminLayout from '../components/admin/AdminLayout';
import DataTable from '../components/admin/DataTable';
import TicketEditor from '../components/admin/TicketEditor';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import Modal from '../components/common/Modal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import { adminApi } from '../services/api';
import { formatINR } from '../utils/format';

export default function TicketsPricing() {
  const [tickets, setTickets] = useState([]);
  const [events, setEvents] = useState([]);
  const [eventFilter, setEventFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [evRes, tkRes] = await Promise.all([
        adminApi.listEvents(),
        adminApi.listTickets(eventFilter || undefined),
      ]);
      setEvents(evRes.data?.data || []);
      setTickets(tkRes.data?.data || []);
    } catch {
      toast.error('Failed to load tickets.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [eventFilter]);

  const handleSave = async (payload) => {
    setSaving(true);
    try {
      if (editing) {
        await adminApi.updateTicket(editing._id, payload);
        toast.success('Ticket tier updated!');
      } else {
        await adminApi.createTicket(payload);
        toast.success('Ticket tier created!');
      }
      setModalOpen(false);
      setEditing(null);
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await adminApi.deleteTicket(deleteTarget._id);
      toast.success('Ticket tier deleted.');
      setDeleteTarget(null);
      loadData();
    } catch {
      toast.error('Delete failed.');
    }
  };

  const columns = [
    {
      key: 'name',
      label: 'Ticket Tier',
      render: (t) => (
        <div className="ev-tk-name">
          <strong>{t.name}</strong>
          {t.isPopular && <Badge variant="primary">Most Popular</Badge>}
        </div>
      ),
    },
    {
      key: 'event',
      label: 'Event',
      render: (t) => t.eventId?.title || '—',
    },
    {
      key: 'price',
      label: 'Price (INR)',
      render: (t) => (
        <div>
          <strong>{formatINR(t.effectivePrice ?? t.price)}</strong>
          {t.earlyBirdPrice != null && t.effectivePrice < t.price && (
            <span className="ev-tk-eb"> (Early Bird)</span>
          )}
        </div>
      ),
    },
    { key: 'gst', label: 'GST', render: (t) => `${t.gstPercent ?? 18}%` },
    {
      key: 'seats',
      label: 'Sold / Limit',
      render: (t) => (
        <span>
          <strong>{t.soldCount || 0}</strong> / {t.seatLimit}
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (t) =>
        t.soldCount >= t.seatLimit ? (
          <Badge variant="danger">Sold Out</Badge>
        ) : t.isActive ? (
          <Badge variant="success">Active</Badge>
        ) : (
          <Badge variant="neutral">Hidden</Badge>
        ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (t) => (
        <div className="ev-tk-actions">
          <button
            type="button"
            onClick={() => {
              setEditing(t);
              setModalOpen(true);
            }}
            aria-label={`Edit ${t.name}`}
          >
            <Edit3 size={15} />
          </button>
          <button
            type="button"
            className="is-danger"
            onClick={() => setDeleteTarget(t)}
            aria-label={`Delete ${t.name}`}
          >
            <Trash2 size={15} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <AdminLayout
      breadcrumb="Dashboard / Tickets & Pricing"
      title="Tickets & Pricing"
      actions={
        <div className="ev-tk-toolbar">
          <select
            value={eventFilter}
            onChange={(e) => setEventFilter(e.target.value)}
            className="ev-tk-filter"
            aria-label="Filter by event"
          >
            <option value="">All Events</option>
            {events.map((ev) => (
              <option key={ev._id} value={ev._id}>
                {ev.title}
              </option>
            ))}
          </select>
          <Button
            variant="primary"
            icon={<Plus size={16} />}
            onClick={() => {
              setEditing(null);
              setModalOpen(true);
            }}
          >
            Add Ticket Tier
          </Button>
        </div>
      }
    >
      <Helmet>
        <title>Tickets &amp; Pricing — EventVibe Hub</title>
      </Helmet>

      <DataTable
        columns={columns}
        data={tickets}
        loading={loading}
        emptyTitle="No ticket tiers yet"
        emptyDescription="Add your first pass tier to start accepting Razorpay registrations."
      />

      <Modal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditing(null);
        }}
        title={editing ? `Edit "${editing.name}"` : 'Add Ticket Tier'}
        size="md"
      >
        <TicketEditor
          initialTicket={editing}
          events={events}
          onSave={handleSave}
          onCancel={() => {
            setModalOpen(false);
            setEditing(null);
          }}
          saving={saving}
        />
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Ticket Tier?"
        message={`Delete "${deleteTarget?.name}"? Existing registrations will not be erased.`}
        confirmLabel="Delete"
      />
    </AdminLayout>
  );
}

