import './Dashboard.css';
import { useEffect, useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Plus, Search, Bell, Download } from 'lucide-react';
import toast from 'react-hot-toast';
import AdminLayout from '../components/admin/AdminLayout';
import StatCard from '../components/admin/StatCard';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import Skeleton from '../components/common/Skeleton';
import { adminApi } from '../services/api';
import { formatINR, formatDate } from '../utils/format';

/**
 * Pure SVG smooth dual spline area chart matching Image 1 "Registration Trends".
 */
function TrendsChart({ data = [] }) {
  const width = 560;
  const height = 220;
  const padL = 36;
  const padR = 16;
  const padT = 16;
  const padB = 30;

  const series = useMemo(() => {
    if (data.length >= 2) return data;
    return [
      { date: 'Nov 01', registrations: 82, paid: 62 },
      { date: 'Nov 08', registrations: 180, paid: 105 },
      { date: 'Nov 15', registrations: 90, paid: 145 },
      { date: 'Nov 24', registrations: 195, paid: 170 },
      { date: 'Nov 27', registrations: 230, paid: 145 },
      { date: 'Nov 30', registrations: 218, paid: 198 },
    ];
  }, [data]);

  const maxVal = Math.max(250, ...series.map((d) => Math.max(d.registrations, d.paid))) * 1.1;
  const chartW = width - padL - padR;
  const chartH = height - padT - padB;

  const toXY = (idx, val) => ({
    x: padL + (idx / Math.max(1, series.length - 1)) * chartW,
    y: padT + chartH - (val / maxVal) * chartH,
  });

  const buildSmoothPath = (pts) => {
    if (!pts.length) return '';
    return pts.reduce((acc, pt, i, arr) => {
      if (i === 0) return `M ${pt.x},${pt.y}`;
      const prev = arr[i - 1];
      const cx = (prev.x + pt.x) / 2;
      return `${acc} C ${cx},${prev.y} ${cx},${pt.y} ${pt.x},${pt.y}`;
    }, '');
  };

  const primaryPts = series.map((d, i) => toXY(i, d.registrations));
  const secondaryPts = series.map((d, i) => toXY(i, d.paid));
  const primaryLine = buildSmoothPath(primaryPts);
  const secondaryLine = buildSmoothPath(secondaryPts);
  const baselineY = padT + chartH;

  const primaryArea = `${primaryLine} L ${primaryPts[primaryPts.length - 1].x},${baselineY} L ${primaryPts[0].x},${baselineY} Z`;
  const secondaryArea = `${secondaryLine} L ${secondaryPts[secondaryPts.length - 1].x},${baselineY} L ${secondaryPts[0].x},${baselineY} Z`;

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="ev-chart-svg" role="img" aria-label="Registration trends chart">
      <defs>
        <linearGradient id="evPurpleArea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#7c3aed" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#7c3aed" stopOpacity="0.02" />
        </linearGradient>
        <linearGradient id="evBlueArea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.02" />
        </linearGradient>
      </defs>

      {[0, 0.25, 0.5, 0.75, 1].map((ratio, idx) => {
        const y = padT + chartH - ratio * chartH;
        const val = Math.round(maxVal * ratio);
        return (
          <g key={idx}>
            <line x1={padL} y1={y} x2={width - padR} y2={y} className="ev-chart-grid" />
            <text x={padL - 8} y={y + 4} textAnchor="end" className="ev-chart-axis">
              {val}
            </text>
          </g>
        );
      })}

      <path d={secondaryArea} fill="url(#evBlueArea)" />
      <path d={secondaryLine} fill="none" stroke="#60a5fa" strokeWidth="2.2" />

      <path d={primaryArea} fill="url(#evPurpleArea)" />
      <path d={primaryLine} fill="none" stroke="#7c3aed" strokeWidth="2.5" />

      {primaryPts.map((pt, idx) => (
        <circle
          key={idx}
          cx={pt.x}
          cy={pt.y}
          r={idx === 1 || idx === 2 ? 4.5 : 0}
          fill="#7c3aed"
          stroke="#ffffff"
          strokeWidth="2"
        />
      ))}

      {series.map((d, idx) => {
        const pt = primaryPts[idx];
        return (
          <text key={idx} x={pt.x} y={height - 6} textAnchor="middle" className="ev-chart-axis">
            {d.date.slice(5) || d.date}
          </text>
        );
      })}
    </svg>
  );
}

const STATUS_BADGE = {
  paid: 'success',
  pending: 'warning',
  failed: 'danger',
  refunded: 'neutral',
};

export default function Dashboard() {
  const navigate = useNavigate();
  const [days, setDays] = useState(30);
  const [search, setSearch] = useState('');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      try {
        const res = await adminApi.getDashboard(days);
        if (active) setData(res.data?.data);
      } catch (err) {
        toast.error(err.response?.data?.message || 'Failed to load dashboard.');
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [days]);

  const handleExportCsv = async () => {
    try {
      const res = await adminApi.exportRegistrationsCsv();
      const url = URL.createObjectURL(res.data);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'registrations-report.csv';
      a.click();
      URL.revokeObjectURL(url);
      toast.success('CSV exported!');
    } catch {
      toast.error('Export failed.');
    }
  };

  const stats = data?.stats || {};
  const recent = (data?.recentRegistrations || []).filter((r) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      r.attendee?.fullName?.toLowerCase().includes(q) ||
      r.eventId?.title?.toLowerCase().includes(q) ||
      r.ticketCode?.toLowerCase().includes(q)
    );
  });

  return (
    <AdminLayout
      breadcrumb="Dashboard / Overview"
      title="Event Management"
      actions={
        <div className="ev-dash-toolbar">
          <div className="ev-dash-search">
            <Search size={15} />
            <input
              type="search"
              placeholder="Search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search registrations"
            />
          </div>
          <button type="button" className="ev-dash-bell" aria-label="Notifications">
            <Bell size={16} />
          </button>
          <Button
            variant="primary"
            icon={<Plus size={16} />}
            onClick={() => navigate('/admin/events?create=1')}
          >
            Create Event
          </Button>
        </div>
      }
    >
      <Helmet>
        <title>Dashboard — EventVibe Hub</title>
      </Helmet>

      {/* 4 KPI Cards matching Image 1 */}
      <section className="ev-dash-stats" aria-label="Key metrics">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} height="134px" radius="16px" />)
        ) : (
          <>
            <StatCard
              label="Total Registrations"
              value={(stats.totalRegistrations || 0).toLocaleString('en-IN')}
              trend={`${stats.growthPercent ?? 12.4}% vs last week`}
            />
            <StatCard
              label="Revenue"
              value={formatINR(stats.totalRevenue || 0)}
              trend={`${stats.revenueGrowthPercent ?? 8.2}% vs last week`}
            />
            <StatCard
              label="Tickets Sold"
              value={(stats.ticketsSold || 0).toLocaleString('en-IN')}
              subValue={`/ ${(stats.totalCapacity || 5000).toLocaleString('en-IN')}`}
              progress={stats.capacityPercent || 0}
              progressLabel={`${stats.capacityPercent || 0}% filled`}
            />
            <StatCard
              label="Active Events"
              value={`${stats.activeEvents || 0} Live`}
              livePulse
            />
          </>
        )}
      </section>

      {/* Trends Chart + Recent Registrations matching Image 1 */}
      <section className="ev-dash-grid">
        <div className="ev-dash-card">
          <div className="ev-dash-card__head">
            <h2>Registration Trends</h2>
            <div className="ev-dash-card__controls">
              <select
                value={days}
                onChange={(e) => setDays(Number(e.target.value))}
                className="ev-dash-select"
                aria-label="Date range"
              >
                <option value={7}>Last 7 days</option>
                <option value={30}>Last 30 days</option>
                <option value={90}>Last 90 days</option>
              </select>
              <Button variant="outline" size="sm" icon={<Download size={13} />} onClick={handleExportCsv}>
                Export
              </Button>
            </div>
          </div>

          {loading ? <Skeleton height="230px" radius="12px" /> : <TrendsChart data={data?.trends} />}
        </div>

        <div className="ev-dash-card">
          <div className="ev-dash-card__head">
            <h2>Recent Registrations</h2>
            <Link to="/admin/registrations" className="ev-dash-view-all">
              View All
            </Link>
          </div>

          {loading ? (
            <div className="ev-dash-skel-rows">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} height="46px" radius="8px" />
              ))}
            </div>
          ) : recent.length === 0 ? (
            <p className="ev-dash-empty">No matching registrations yet.</p>
          ) : (
            <div className="ev-dash-table-wrap">
              <table className="ev-dash-table">
                <thead>
                  <tr>
                    <th>Attendee</th>
                    <th>Event</th>
                    <th>Date</th>
                    <th>Amount</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recent.map((reg) => (
                    <tr key={reg._id}>
                      <td>
                        <div className="ev-dash-attendee">
                          <span className="ev-dash-avatar">
                            {(reg.attendee?.fullName || 'A').slice(0, 1).toUpperCase()}
                          </span>
                          <strong>{reg.attendee?.fullName}</strong>
                        </div>
                      </td>
                      <td className="ev-dash-event-cell">{reg.eventId?.title || 'Live Event'}</td>
                      <td className="ev-dash-muted">{formatDate(reg.createdAt)}</td>
                      <td>
                        <strong>{formatINR(reg.pricing?.totalAmount || 0)}</strong>
                      </td>
                      <td>
                        <Badge variant={STATUS_BADGE[reg.status] || 'neutral'}>
                          {reg.status?.charAt(0).toUpperCase() + reg.status?.slice(1)}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </AdminLayout>
  );
}

