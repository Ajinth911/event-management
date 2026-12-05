import './SuccessPage.css';
import { useEffect, useState } from 'react';
import { useParams, useLocation, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { ArrowLeft, AlertCircle } from 'lucide-react';
import { publicApi } from '../services/api';
import SuccessTicket from '../components/registration/SuccessTicket';
import Loader from '../components/common/Loader';
import Button from '../components/common/Button';

export default function SuccessPage() {
  const { ticketCode } = useParams();
  const location = useLocation();
  const [registration, setRegistration] = useState(location.state?.registration || null);
  const [loading, setLoading] = useState(!location.state?.registration);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (registration && registration.ticketCode === ticketCode) return;
    let active = true;
    const load = async () => {
      setLoading(true);
      try {
        const { data } = await publicApi.getRegistrationByCode(ticketCode);
        if (active) setRegistration(data.data);
      } catch (err) {
        if (active) setError(err.response?.data?.message || 'Ticket could not be found.');
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [ticketCode]);

  return (
    <div className="ev-success-page">
      <Helmet>
        <title>Ticket Confirmed — {ticketCode}</title>
      </Helmet>

      <div className="container ev-success-page__container">
        <div className="ev-success-page__top">
          <Link to="/" className="ev-success-page__back">
            <ArrowLeft size={16} />
            <span>Back to Event Page</span>
          </Link>
        </div>

        {loading ? (
          <Loader fullScreen label="Loading your e-ticket..." />
        ) : error || !registration ? (
          <div className="state-card">
            <div className="state-card-icon">
              <AlertCircle size={24} />
            </div>
            <h1 className="state-card-title">Ticket Not Found</h1>
            <p className="state-card-desc">{error}</p>
            <Link to="/">
              <Button variant="gradient">Return to Event</Button>
            </Link>
          </div>
        ) : (
          <div className="ev-success-page__card-wrap">
            <SuccessTicket registration={registration} />
          </div>
        )}
      </div>
    </div>
  );
}

