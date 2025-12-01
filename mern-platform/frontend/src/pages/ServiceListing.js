import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

const PROVIDER_API = process.env.REACT_APP_PROVIDER_API || 'http://localhost:5002';
const BOOKING_API = process.env.REACT_APP_BOOKING_API || 'http://localhost:5003';
const PAYMENT_API = process.env.REACT_APP_PAYMENT_API || 'http://localhost:5004';

const scheduleOptions = [
  { value: 'ASAP', label: 'Right away (ASAP)' },
  { value: 'Scheduled', label: 'Schedule a specific time' }
];

const ServiceListing = () => {
  const { serviceType } = useParams();
  const navigate = useNavigate();
  const [providers, setProviders] = useState([]);
  const [selectedProvider, setSelectedProvider] = useState(null);
  const [scheduleType, setScheduleType] = useState('ASAP');
  const [scheduledAt, setScheduledAt] = useState('');
  const [status, setStatus] = useState('idle');
  const [paymentMethod, setPaymentMethod] = useState('card');

  useEffect(() => {
    const load = async () => {
      try {
        const response = await fetch(`${PROVIDER_API}/providers/service/${serviceType}`);
        const payload = await response.json();
        setProviders(payload.providers || []);
      } catch (error) {
        console.error('Provider fetch failed', error);
      }
    };

    load();
  }, [serviceType]);

  const helperCount = useMemo(() => providers?.length || 0, [providers]);

  const handleBooking = async () => {
    if (!selectedProvider) {
      return;
    }
    const token = localStorage.getItem('sbp:token');
    const user = JSON.parse(localStorage.getItem('sbp:user') || '{}');

    const bookingPayload = {
      userId: user?._id,
      helperId: selectedProvider.userId,
      serviceType,
      scheduleType,
      scheduledAt: scheduleType === 'Scheduled' ? scheduledAt : null,
      total: selectedProvider.hourlyRate || 0
    };

    try {
      setStatus('booking');
      const response = await fetch(`${BOOKING_API}/bookings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: token ? `Bearer ${token}` : undefined
        },
        body: JSON.stringify(bookingPayload)
      });

      if (!response.ok) {
        throw new Error('Booking could not be created');
      }

      const created = await response.json();
      await finalizePayment({ bookingId: created?.booking?._id, amount: bookingPayload.total });
      navigate('/profile');
    } catch (error) {
      setStatus(error.message);
    }
  };

  const finalizePayment = async ({ bookingId, amount }) => {
    const token = localStorage.getItem('sbp:token');
    setStatus('payment');

    const response = await fetch(`${PAYMENT_API}/payments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: token ? `Bearer ${token}` : undefined
      },
      body: JSON.stringify({ bookingId, amount, method: paymentMethod })
    });

    if (!response.ok) {
      throw new Error('Payment could not be completed');
    }

    setStatus('success');
  };

  return (
    <section className="service-page">
      <header>
        <p>{helperCount} helpers match “{serviceType}”</p>
        <h1>Choose a pro and lock in your schedule.</h1>
      </header>

      <div className="provider-grid">
        {providers.map((provider) => (
          <article key={provider._id} className={selectedProvider?._id === provider._id ? 'provider active' : 'provider'}>
            <div>
              <h3>{provider.name}</h3>
              <p>{provider.description}</p>
            </div>
            <p>${provider.hourlyRate}/hr</p>
            <button onClick={() => setSelectedProvider(provider)}>Book now</button>
          </article>
        ))}
      </div>

      {selectedProvider && (
        <div className="booking-flow">
          <h2>Finalize booking with {selectedProvider.name}</h2>
          <label>
            Scheduling preference
            <select value={scheduleType} onChange={(event) => setScheduleType(event.target.value)}>
              {scheduleOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          {scheduleType === 'Scheduled' && (
            <label>
              Pick a time
              <input type="datetime-local" value={scheduledAt} onChange={(event) => setScheduledAt(event.target.value)} />
            </label>
          )}

          <label>
            Payment method
            <select value={paymentMethod} onChange={(event) => setPaymentMethod(event.target.value)}>
              <option value="card">Card on file</option>
              <option value="wallet">Wallet balance</option>
            </select>
          </label>

          <button onClick={handleBooking} disabled={status === 'booking' || status === 'payment'}>
            {status === 'booking'
              ? 'Booking…'
              : status === 'payment'
              ? 'Processing payment…'
              : 'Confirm and pay'}
          </button>

          {typeof status === 'string' && !['idle', 'booking', 'payment', 'success'].includes(status) && (
            <p className="error">{status}</p>
          )}
        </div>
      )}
    </section>
  );
};

export default ServiceListing;
