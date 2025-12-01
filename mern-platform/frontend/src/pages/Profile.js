import React, { useEffect, useMemo, useState } from 'react';

const BOOKING_API = process.env.REACT_APP_BOOKING_API || 'http://localhost:5003';

const Profile = () => {
  const [bookings, setBookings] = useState([]);
  const [activeTab, setActiveTab] = useState('upcoming');
  const user = useMemo(() => JSON.parse(localStorage.getItem('sbp:user') || '{}'), []);

  useEffect(() => {
    const load = async () => {
      const token = localStorage.getItem('sbp:token');
      const endpoint = user?.role === 'helper' ? `${BOOKING_API}/bookings/helper/${user._id}` : `${BOOKING_API}/bookings/user/${user._id}`;

      try {
        const response = await fetch(endpoint, {
          headers: {
            Authorization: token ? `Bearer ${token}` : undefined
          }
        });
        const payload = await response.json();
        setBookings(payload.bookings || []);
      } catch (error) {
        console.error('Failed to load bookings', error);
      }
    };

    if (user?._id) {
      load();
    }
  }, [user]);

  const filtered = useMemo(() => bookings.filter((booking) => booking.status === activeTab || (activeTab === 'upcoming' && booking.status === 'pending')), [bookings, activeTab]);

  return (
    <section className="profile-page">
      <header>
        <p>{user?.role === 'helper' ? 'Helper dashboard' : 'Welcome back'}</p>
        <h1>{user?.name}</h1>
        <p>{user?.email}</p>
      </header>

      <div className="tabs">
        <button className={activeTab === 'upcoming' ? 'active' : ''} onClick={() => setActiveTab('upcoming')}>
          Upcoming
        </button>
        <button className={activeTab === 'completed' ? 'active' : ''} onClick={() => setActiveTab('completed')}>
          Completed
        </button>
        <button className={activeTab === 'cancelled' ? 'active' : ''} onClick={() => setActiveTab('cancelled')}>
          Cancelled
        </button>
      </div>

      <div className="booking-list">
        {filtered.map((booking) => (
          <article key={booking._id}>
            <div>
              <h3>{booking.serviceType}</h3>
              <p>{user?.role === 'helper' ? booking.user?.name : booking.helper?.name}</p>
            </div>
            <p>{booking.scheduleType === 'ASAP' ? 'ASAP' : new Date(booking.scheduledAt).toLocaleString()}</p>
            <span className={`status ${booking.status}`}>{booking.status}</span>
          </article>
        ))}
      </div>
    </section>
  );
};

export default Profile;
