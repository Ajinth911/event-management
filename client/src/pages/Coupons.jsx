import './Coupons.css';
import { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { Plus, Edit3, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import AdminLayout from '../components/admin/AdminLayout';
import DataTable from '../components/admin/DataTable';
import CouponEditor from '../components/admin/CouponEditor';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import Modal from '../components/common/Modal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import { adminApi } from '../services/api';
import { formatDate, formatINR } from '../utils/format';

export default function Coupons() {
  const [coupons, setCoupons] = useState([]);
  const [events, setEvents] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [cRes, eRes, tRes] = await Promise.all([
        adminApi.listCoupons(),
        adminApi.listEvents(),
        adminApi.listTickets(),
      ]);
      setCoupons(cRes.data?.data || []);
      setEvents(eRes.data?.data || []);
      setTickets(tRes.data?.data || []);
    } catch {
      toast.error('Failed to load coupons.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSave = async (payload) => {
    setSaving(true);
    try {
      if (editing) {
        await adminApi.updateCoupon(editing._id, payload);
        toast.success('Coupon updated!');
      } else {
        await adminApi.createCoupon(payload);
        toast.success('Coupon created!');
      }
      setModalOpen(false);
      setEditing(null);
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save coupon.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await adminApi.deleteCoupon(deleteTarget._id);
      toast.success('Coupon deleted.');
      setDeleteTarget(null);
      loadData();
    } catch {
      toast.error('Failed to delete coupon.');
    }
  };

  const columns = [
    {
      key: 'code',
      label: 'Code',
      render: (c) => <span className="ev-coupon-code">{c.code}</span>,
    },
    { key: 'event', label: 'Event', render: (c) => c.eventId?.title || '—' },
    {
      key: 'discount',
      label: 'Discount',
      render: (c) =>
        c.discountType === 'percent' ? `${c.discountValue}% OFF` : `${formatINR(c.discountValue)} OFF`,
    },
    {
      key: 'usage',
      label: 'Usage',
      render: (c) => `${c.usedCount || 0} / ${c.usageLimit}`,
    },
    { key: 'expiry', label: 'Expires', render: (c) => formatDate(c.expiryDate) },
    {
      key: 'status',
      label: 'Status',
      render: (c) => {
        const expired = new Date(c.expiryDate) < new Date();
        if (expired) return <Badge variant="danger">Expired</Badge>;
        return c.isActive ? <Badge variant="success">Active</Badge> : <Badge variant="neutral">Paused</Badge>;
      },
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (c) => (
        <div className="ev-cp-actions">
          <button
            type="button"
            onClick={() => {
              setEditing(c);
              setModalOpen(true);
            }}
            aria-label={`Edit ${c.code}`}
          >
            <Edit3 size={15} />
          </button>
          <button
            type="button"
            className="is-danger"
            onClick={() => setDeleteTarget(c)}
            aria-label={`Delete ${c.code}`}
          >
            <Trash2 size={15} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <AdminLayout
      breadcrumb="Dashboard / Coupons"
      title="Coupons & Discounts"
      actions={
        <Button
          variant="primary"
          icon={<Plus size={16} />}
          onClick={() => {
            setEditing(null);
            setModalOpen(true);
          }}
        >
          New Coupon
        </Button>
      }
    >
      <Helmet>
        <title>Coupons — EventVibe Hub</title>
      </Helmet>

      <DataTable
        columns={columns}
        data={coupons}
        loading={loading}
        emptyTitle="No coupons yet"
        emptyDescription="Create promotional discount codes for early birds, teams, or VIP guests."
      />

      <Modal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditing(null);
        }}
        title={editing ? `Edit Coupon ${editing.code}` : 'Create Coupon'}
        size="md"
      >
        <CouponEditor
          initialCoupon={editing}
          events={events}
          tickets={tickets}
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
        title="Delete Coupon?"
        message={`Delete coupon "${deleteTarget?.code}"?`}
        confirmLabel="Delete"
      />
    </AdminLayout>
  );
}

