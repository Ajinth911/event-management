import './Registrations.css';
import { useState, useEffect, useCallback } from 'react';
import { Helmet } from 'react-helmet-async';
import { Search, Download, Mail, RotateCcw, Eye } from 'lucide-react';
import toast from 'react-hot-toast';
import AdminLayout from '../components/admin/AdminLayout';
import DataTable from '../components/admin/DataTable';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import Modal from '../components/common/Modal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import { adminApi, paymentApi } from '../services/api';
import { formatDate, formatINR } from '../utils/format';

const STATUS_MAP = {
  paid: 'success',
  pending: 'warning',
  failed: 'danger',
  refunded: 'neutral',
};

export default function Registrations() {
  const [rows, setRows] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(null);
  const [refundTarget, setRefundTarget] = useState(null);
  const [refunding, setRefunding] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await adminApi.listRegistrations({
        search: search || undefined,
        status: status === 'all' ? undefined : status,
        page,
        limit: 12,
      });
      setRows(data.data || []);
      setPagination(data.pagination || null);
    } catch {
      toast.error('Failed to load registrations.');
    } finally {
      setLoading(false);
    }
  }, [search, status, page]);

  useEffect(() => {
    const timer = setTimeout(loadData, 220);
    return () => clearTimeout(timer);
  }, [loadData]);

  const handleExport = async () => {
    try {
      const res = await adminApi.exportRegistrationsCsv({
        status: status === 'all' ? undefined : status,
      });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'event-registrations.csv';
      a.click();
      URL.revokeObjectURL(url);
      toast.success('CSV exported!');
    } catch {
      toast.error('CSV export failed.');
    }
  };

  const handleResendEmail = async (reg) => {
    try {
      const { data } = await adminApi.resendTicketEmail(reg._id);
      toast.success(data.message);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not resend email.');
    }
  };

  const handleRefund = async () => {
    if (!refundTarget) return;
    setRefunding(true);
    try {
      const { data } = await paymentApi.refundRegistration(
        refundTarget._id,
        'Refund initiated from Admin Panel'
      );
      toast.success(data.message || 'Refund processed!');
      setRefundTarget(null);
      setSelected(null);
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Refund failed.');
    } finally {
      setRefunding(false);
    }
  };

  const columns = [
    {
      key: 'attendee',
      label: 'Attendee',
      render: (r) => (
        <div className="ev-reg-cell">
          <strong>{r.attendee?.fullName}</strong>
          <span>{r.attendee?.email}</span>
        </div>
      ),
    },
    {
      key: 'code',
      label: 'Ticket Code',
      render: (r) => <span className="ev-reg-code">{r.ticketCode}</span>,
    },
    {
      key: 'tier',
      label: 'Pass',
      render: (r) => (
        <span>
          {r.ticketName} &times; {r.quantity}
        </span>
      ),
    },
    {
      key: 'amount',
      label: 'Total',
      render: (r) => <strong>{formatINR(r.pricing?.totalAmount || 0, true)}</strong>,
    },
    {
      key: 'status',
      label: 'Status',
      render: (r) => (
        <Badge variant={STATUS_MAP[r.status] || 'neutral'}>
          {r.status?.charAt(0).toUpperCase() + r.status?.slice(1)}
        </Badge>
      ),
    },
    {
      key: 'checkin',
      label: 'Check-In',
      render: (r) =>
        r.checkedIn ? <Badge variant="success">Checked In</Badge> : <Badge variant="neutral">Pending</Badge>,
    },
    { key: 'date', label: 'Date', render: (r) => formatDate(r.createdAt) },
    {
      key: 'actions',
      label: 'Actions',
      render: (r) => (
        <div className="ev-reg-actions">
          <button type="button" title="View details" onClick={() => setSelected(r)}>
            <Eye size={15} />
          </button>
          <button type="button" title="Resend e-ticket email" onClick={() => handleResendEmail(r)}>
            <Mail size={15} />
          </button>
          {r.status === 'paid' && (
            <button
              type="button"
              className="is-danger"
              title="Trigger Razorpay refund"
              onClick={() => setRefundTarget(r)}
            >
              <RotateCcw size={15} />
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <AdminLayout
      breadcrumb="Dashboard / Registrations"
      title="Registrations"
      actions={
        <Button variant="outline" icon={<Download size={15} />} onClick={handleExport}>
          Export CSV
        </Button>
      }
    >
      <Helmet>
        <title>Registrations — EventVibe Hub</title>
      </Helmet>

      <div className="ev-reg-filters">
        <div className="ev-reg-search">
          <Search size={15} />
          <input
            type="search"
            placeholder="Search attendee name, email, phone, or ticket code..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>

        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          className="ev-reg-select"
          aria-label="Filter by payment status"
        >
          <option value="all">All Statuses</option>
          <option value="paid">Paid</option>
          <option value="pending">Pending</option>
          <option value="failed">Failed</option>
          <option value="refunded">Refunded</option>
        </select>
      </div>

      <DataTable
        columns={columns}
        data={rows}
        loading={loading}
        pagination={pagination}
        onPageChange={setPage}
        emptyTitle="No registrations found"
        emptyDescription="Registrations will appear here as attendees book tickets."
      />

      <Modal
        isOpen={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={`Registration ${selected?.ticketCode || ''}`}
        size="md"
      >
        {selected && (
          <div className="ev-reg-detail">
            <div className="ev-reg-detail__grid">
              <div>
                <span>Attendee</span>
                <strong>{selected.attendee?.fullName}</strong>
              </div>
              <div>
                <span>Email</span>
                <strong>{selected.attendee?.email}</strong>
              </div>
              <div>
                <span>Phone</span>
                <strong>{selected.attendee?.phone}</strong>
              </div>
              <div>
                <span>Pass</span>
                <strong>
                  {selected.ticketName} &times; {selected.quantity}
                </strong>
              </div>
              <div>
                <span>Razorpay Payment ID</span>
                <strong>{selected.razorpayPaymentId || '—'}</strong>
              </div>
              <div>
                <span>Total Paid</span>
                <strong>{formatINR(selected.pricing?.totalAmount || 0, true)}</strong>
              </div>
            </div>

            {selected.attendee?.customFields &&
              Object.keys(selected.attendee.customFields).length > 0 && (
                <div className="ev-reg-detail__custom">
                  <h4>Custom Responses</h4>
                  {Object.entries(selected.attendee.customFields).map(([k, v]) => (
                    <div key={k} className="ev-reg-detail__kv">
                      <span>{k}</span>
                      <strong>{String(v)}</strong>
                    </div>
                  ))}
                </div>
              )}

            <div className="ev-reg-detail__actions">
              <Button variant="outline" icon={<Mail size={15} />} onClick={() => handleResendEmail(selected)}>
                Resend E-Ticket
              </Button>
              {selected.status === 'paid' && (
                <Button
                  variant="danger"
                  icon={<RotateCcw size={15} />}
                  onClick={() => setRefundTarget(selected)}
                >
                  Refund via Razorpay
                </Button>
              )}
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(refundTarget)}
        onClose={() => setRefundTarget(null)}
        onConfirm={handleRefund}
        loading={refunding}
        title="Trigger Razorpay Refund?"
        message={`Refund ${formatINR(refundTarget?.pricing?.totalAmount || 0, true)} to ${
          refundTarget?.attendee?.fullName
        } and release ${refundTarget?.quantity} seat(s) back to inventory?`}
        confirmLabel="Process Refund"
      />
    </AdminLayout>
  );
}

