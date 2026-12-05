import './EventsList.css';
import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Plus, Edit3, Copy, Globe, Trash2, Eye, EyeOff } from 'lucide-react';
import toast from 'react-hot-toast';
import AdminLayout from '../components/admin/AdminLayout';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import Modal from '../components/common/Modal';
import Input from '../components/common/Input';
import ConfirmDialog from '../components/common/ConfirmDialog';
import Skeleton from '../components/common/Skeleton';
import { adminApi } from '../services/api';

export default function EventsList() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(searchParams.get('create') === '1');
  const [creating, setCreating] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm] = useState({
    title: '',
    brandLabel: 'VIBE 2026',
    dateDisplay: 'Dec 18-20, 2026',
    venueCity: 'Mumbai, India',
  });

  const loadEvents = async () => {
    setLoading(true);
    try {
      const { data } = await adminApi.listEvents();
      setEvents(data.data || []);
    } catch {
      toast.error('Failed to load events.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEvents();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      const { data } = await adminApi.createEvent(form);
      toast.success('Event created!');
      setCreateOpen(false);
      setSearchParams({});
      navigate(`/admin/events/${data.data._id}/edit`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not create event.');
    } finally {
      setCreating(false);
    }
  };

  const handleDuplicate = async (id) => {
    try {
      await adminApi.duplicateEvent(id);
      toast.success('Event duplicated!');
      loadEvents();
    } catch {
      toast.error('Failed to duplicate event.');
    }
  };

  const handleSetLive = async (id) => {
    try {
      const { data } = await adminApi.setLiveEvent(id);
      toast.success(data.message || 'Event is now live!');
      loadEvents();
    } catch {
      toast.error('Failed to set event live.');
    }
  };

  const handleTogglePublish = async (ev) => {
    const nextStatus = ev.status === 'published' ? 'draft' : 'published';
    try {
      await adminApi.updateEvent(ev._id, { status: nextStatus });
      toast.success(`Event ${nextStatus === 'published' ? 'published' : 'moved to draft'}.`);
      loadEvents();
    } catch {
      toast.error('Failed to update status.');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await adminApi.deleteEvent(deleteTarget._id);
      toast.success('Event deleted.');
      setDeleteTarget(null);
      loadEvents();
    } catch {
      toast.error('Failed to delete event.');
    }
  };

  return (
    <AdminLayout
      breadcrumb="Dashboard / Events"
      title="Events"
      actions={
        <Button variant="primary" icon={<Plus size={16} />} onClick={() => setCreateOpen(true)}>
          Create Event
        </Button>
      }
    >
      <Helmet>
        <title>Events — EventVibe Hub</title>
      </Helmet>

      {loading ? (
        <div className="ev-events-grid">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} height="220px" radius="16px" />
          ))}
        </div>
      ) : events.length === 0 ? (
        <div className="state-card">
          <p className="state-card-title">No events created yet</p>
          <p className="state-card-desc">Create your first event to customize sections and sell passes.</p>
          <Button variant="gradient" icon={<Plus size={15} />} onClick={() => setCreateOpen(true)}>
            Create Event
          </Button>
        </div>
      ) : (
        <div className="ev-events-grid">
          {events.map((ev) => (
            <article key={ev._id} className="ev-event-card">
              <div className="ev-event-card__banner">
                <img src={ev.bannerImage || '/images/hero-wave.png'} alt={ev.title} />
                <div className="ev-event-card__badges">
                  {ev.isLive && (
                    <Badge variant="success" dot>
                      Live Homepage
                    </Badge>
                  )}
                  <Badge variant={ev.status === 'published' ? 'primary' : 'warning'}>
                    {ev.status}
                  </Badge>
                </div>
              </div>

              <div className="ev-event-card__body">
                <h2 className="ev-event-card__title">{ev.title}</h2>
                <p className="ev-event-card__meta">
                  {ev.dateDisplay} &bull; {ev.venueCity}
                </p>
                <p className="ev-event-card__stats">
                  <strong>{ev.soldCount || 0}</strong> / {ev.seatCapacity || 0} tickets sold &bull;{' '}
                  <strong>{ev.paidRegistrations || 0}</strong> paid orders
                </p>

                <div className="ev-event-card__actions">
                  <Button
                    size="sm"
                    variant="primary"
                    icon={<Edit3 size={14} />}
                    onClick={() => navigate(`/admin/events/${ev._id}/edit`)}
                  >
                    Edit Page
                  </Button>
                  {!ev.isLive && (
                    <Button
                      size="sm"
                      variant="outline"
                      icon={<Globe size={14} />}
                      onClick={() => handleSetLive(ev._id)}
                    >
                      Set Live
                    </Button>
                  )}
                  <Button
                    size="sm"
                    variant="ghost"
                    icon={ev.status === 'published' ? <EyeOff size={14} /> : <Eye size={14} />}
                    onClick={() => handleTogglePublish(ev)}
                  >
                    {ev.status === 'published' ? 'Unpublish' : 'Publish'}
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    icon={<Copy size={14} />}
                    onClick={() => handleDuplicate(ev._id)}
                    title="Duplicate"
                  >
                    Duplicate
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    icon={<Trash2 size={14} />}
                    onClick={() => setDeleteTarget(ev)}
                    aria-label="Delete event"
                  >
                    Delete
                  </Button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <Modal isOpen={createOpen} onClose={() => setCreateOpen(false)} title="Create New Event" size="sm">
        <form className="ev-create-event-form" onSubmit={handleCreate}>
          <Input
            label="Event Title"
            placeholder="e.g., Design Systems Summit 2027"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            required
          />
          <Input
            label="Short Brand Label"
            placeholder="e.g., VIBE 2027"
            value={form.brandLabel}
            onChange={(e) => setForm({ ...form, brandLabel: e.target.value })}
          />
          <Input
            label="Date Label"
            placeholder="e.g., Dec 18-20, 2026"
            value={form.dateDisplay}
            onChange={(e) => setForm({ ...form, dateDisplay: e.target.value })}
          />
          <Input
            label="City / Location"
            placeholder="e.g., Mumbai, India"
            value={form.venueCity}
            onChange={(e) => setForm({ ...form, venueCity: e.target.value })}
          />
          <div className="ev-create-event-form__actions">
            <Button variant="outline" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="gradient" loading={creating}>
              Create &amp; Open Editor
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Event?"
        message={`This permanently removes "${deleteTarget?.title}" and its sections, speakers, schedule, and tickets.`}
        confirmLabel="Delete Event"
      />
    </AdminLayout>
  );
}

