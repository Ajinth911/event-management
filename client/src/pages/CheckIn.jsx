import './CheckIn.css';
import { useState, useEffect, useRef } from 'react';
import { Helmet } from 'react-helmet-async';
import { Html5Qrcode } from 'html5-qrcode';
import { Camera, CameraOff, CheckCircle2, AlertTriangle, QrCode } from 'lucide-react';
import toast from 'react-hot-toast';
import AdminLayout from '../components/admin/AdminLayout';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import Badge from '../components/common/Badge';
import { adminApi } from '../services/api';

export default function CheckIn() {
  const [scanning, setScanning] = useState(false);
  const [manualCode, setManualCode] = useState('');
  const [processing, setProcessing] = useState(false);
  const [lastResult, setLastResult] = useState(null);
  const [history, setHistory] = useState([]);
  const scannerRef = useRef(null);
  const cooldownRef = useRef(false);

  const performCheckIn = async (codeText) => {
    if (!codeText || cooldownRef.current) return;
    cooldownRef.current = true;
    setProcessing(true);
    try {
      const { data } = await adminApi.checkIn(codeText);
      const entry = {
        ok: true,
        message: data.message,
        registration: data.registration,
        time: new Date().toLocaleTimeString(),
      };
      setLastResult(entry);
      setHistory((prev) => [entry, ...prev.slice(0, 9)]);
      toast.success(data.message);
    } catch (err) {
      const msg = err.response?.data?.message || 'Check-in failed.';
      const entry = {
        ok: false,
        message: msg,
        registration: err.response?.data?.registration || null,
        time: new Date().toLocaleTimeString(),
      };
      setLastResult(entry);
      setHistory((prev) => [entry, ...prev.slice(0, 9)]);
      toast.error(msg);
    } finally {
      setProcessing(false);
      setTimeout(() => {
        cooldownRef.current = false;
      }, 2200);
    }
  };

  const stopScanner = async () => {
    if (scannerRef.current) {
      try {
        await scannerRef.current.stop();
        await scannerRef.current.clear();
      } catch {
        // Already stopped
      }
      scannerRef.current = null;
    }
    setScanning(false);
  };

  const startScanner = async () => {
    try {
      const html5Qr = new Html5Qrcode('ev-qr-reader');
      scannerRef.current = html5Qr;
      setScanning(true);
      await html5Qr.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 240, height: 240 } },
        (decodedText) => {
          performCheckIn(decodedText);
        },
        () => {}
      );
    } catch {
      setScanning(false);
      toast.error('Camera permission denied or camera unavailable. Use manual code entry below.');
    }
  };

  useEffect(() => {
    return () => {
      stopScanner();
    };
  }, []);

  const handleManualSubmit = (e) => {
    e.preventDefault();
    if (!manualCode.trim()) return;
    performCheckIn(manualCode.trim());
    setManualCode('');
  };

  return (
    <AdminLayout breadcrumb="Dashboard / Check-in" title="QR Ticket Check-In">
      <Helmet>
        <title>QR Check-In — EventVibe Hub</title>
      </Helmet>

      <div className="ev-checkin-grid">
        <div className="ev-checkin-card">
          <div className="ev-checkin-card__head">
            <h2>Camera QR Scanner</h2>
            {scanning ? (
              <Button variant="danger" size="sm" icon={<CameraOff size={14} />} onClick={stopScanner}>
                Stop Camera
              </Button>
            ) : (
              <Button variant="gradient" size="sm" icon={<Camera size={14} />} onClick={startScanner}>
                Start Camera
              </Button>
            )}
          </div>

          <div className="ev-checkin-viewport">
            <div id="ev-qr-reader" className="ev-checkin-reader" />
            {!scanning && (
              <div className="ev-checkin-placeholder">
                <QrCode size={42} />
                <p>Click &ldquo;Start Camera&rdquo; to scan attendee e-tickets</p>
              </div>
            )}
          </div>

          <form className="ev-checkin-manual" onSubmit={handleManualSubmit}>
            <Input
              label="Or Enter Ticket Code Manually"
              placeholder="e.g., VIBE-RAHL01"
              value={manualCode}
              onChange={(e) => setManualCode(e.target.value.toUpperCase())}
            />
            <Button type="submit" variant="primary" loading={processing}>
              Check In
            </Button>
          </form>
        </div>

        <div className="ev-checkin-card">
          <h2>Check-In Status</h2>

          {lastResult ? (
            <div
              className={`ev-checkin-banner ${
                lastResult.ok ? 'ev-checkin-banner--ok' : 'ev-checkin-banner--err'
              }`}
            >
              {lastResult.ok ? <CheckCircle2 size={24} /> : <AlertTriangle size={24} />}
              <div>
                <strong>{lastResult.ok ? 'Verified & Checked In' : 'Check-In Blocked'}</strong>
                <p>{lastResult.message}</p>
                {lastResult.registration && (
                  <span className="ev-checkin-banner__meta">
                    {lastResult.registration.ticketCode} &bull; {lastResult.registration.ticketName}{' '}
                    &times; {lastResult.registration.quantity}
                  </span>
                )}
              </div>
            </div>
          ) : (
            <p className="ev-checkin-empty">Waiting for first ticket scan...</p>
          )}

          {history.length > 0 && (
            <div className="ev-checkin-log">
              <h3>Recent Scans</h3>
              <ul>
                {history.map((item, idx) => (
                  <li key={idx}>
                    <div>
                      <strong>
                        {item.registration?.attendee?.fullName || item.message}
                      </strong>
                      <span>
                        {item.registration?.ticketCode || ''} &bull; {item.time}
                      </span>
                    </div>
                    <Badge variant={item.ok ? 'success' : 'danger'}>
                      {item.ok ? 'Checked In' : 'Blocked'}
                    </Badge>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}

