/\*\*

- Example: How to use the API in Frontend Components
  \*/

import { useEffect, useState } from 'react';
import { servicesApi, bookingsApi, authApi, usersApi } from '@/lib/api';

/\*\*

- Example 1: Fetch and Display Services
  \*/
  export function ServicesList() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

useEffect(() => {
const fetchServices = async () => {
try {
const response = await servicesApi.getAll();
setServices(response.services);
} catch (err) {
setError((err as Error).message);
} finally {
setLoading(false);
}
};

    fetchServices();

}, []);

if (loading) return <div>Loading services...</div>;
if (error) return <div>Error: {error}</div>;

return (
<div className="grid grid-cols-1 md:grid-cols-3 gap-4">
{services.map((service) => (
<div
key={service.id}
className={`p-4 rounded-lg ${service.bg_color}`} >
<h3 className="font-bold text-lg">{service.name}</h3>
<p className="text-sm text-gray-600">{service.description}</p>
<p className="text-xl font-semibold mt-2">
₹{(service.price_cents / 100).toFixed(0)}
</p>
{service.image_url && (
<img
              src={service.image_url}
              alt={service.name}
              className="mt-2 w-full h-32 object-cover rounded"
            />
)}
<p className="text-sm mt-2">
{service.provider_count} providers • ⭐ {service.avg_rating}
</p>
</div>
))}
</div>
);
}

/\*\*

- Example 2: User Registration
  \*/
  export function RegisterForm() {
  const [formData, setFormData] = useState({
  name: '',
  email: '',
  password: '',
  role: 'user', // or 'helper'
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

const handleSubmit = async (e: React.FormEvent) => {
e.preventDefault();
setLoading(true);

    try {
      const response = await authApi.register(formData);
      // Save token to localStorage
      localStorage.setItem('auth_token', response.token);
      // Redirect to dashboard
      window.location.href = '/dashboard';
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }

};

return (
<form onSubmit={handleSubmit} className="max-w-md mx-auto p-4">
<input
type="text"
placeholder="Full Name"
value={formData.name}
onChange={(e) => setFormData({ ...formData, name: e.target.value })}
className="w-full mb-3 p-2 border rounded"
required
/>
<input
type="email"
placeholder="Email"
value={formData.email}
onChange={(e) => setFormData({ ...formData, email: e.target.value })}
className="w-full mb-3 p-2 border rounded"
required
/>
<input
type="password"
placeholder="Password"
value={formData.password}
onChange={(e) => setFormData({ ...formData, password: e.target.value })}
className="w-full mb-3 p-2 border rounded"
required
/>
<select
value={formData.role}
onChange={(e) => setFormData({ ...formData, role: e.target.value })}
className="w-full mb-3 p-2 border rounded" >
<option value="user">User (Book Services)</option>
<option value="helper">Helper (Provide Services)</option>
</select>
<button
        type="submit"
        disabled={loading}
        className="w-full p-2 bg-blue-600 text-white rounded hover:bg-blue-700"
      >
{loading ? 'Registering...' : 'Register'}
</button>
{error && <p className="text-red-600 mt-2">{error}</p>}
</form>
);
}

/\*\*

- Example 3: User Profile
  \*/
  export function UserProfile() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

useEffect(() => {
const fetchUser = async () => {
try {
const response = await usersApi.getMe();
setUser(response.user);
} catch (err) {
console.error('Failed to fetch user:', err);
} finally {
setLoading(false);
}
};

    fetchUser();

}, []);

if (loading) return <div>Loading...</div>;
if (!user) return <div>Please log in</div>;

return (
<div className="max-w-md mx-auto p-4 border rounded">
<h2 className="text-2xl font-bold mb-4">My Profile</h2>
<p><strong>Name:</strong> {user.name}</p>
<p><strong>Email:</strong> {user.email}</p>
<p><strong>Role:</strong> {user.role}</p>
<p><strong>Address:</strong> {user.address || 'Not set'}</p>
{user.location_lat && (
<p><strong>Location:</strong> {user.location_lat}, {user.location_lng}</p>
)}
</div>
);
}

/\*\*

- Example 4: Create Booking
  \*/
  export function BookingForm({ serviceId, helperId }: { serviceId: number; helperId: number }) {
  const [scheduledAt, setScheduledAt] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');

const handleSubmit = async (e: React.FormEvent) => {
e.preventDefault();
setLoading(true);

    try {
      const booking = await bookingsApi.create({
        service_id: serviceId,
        helper_id: helperId,
        scheduled_at: scheduledAt,
        notes: notes || undefined,
      });
      setSuccess(`Booking created! ID: ${booking.booking.id}`);
      setScheduledAt('');
      setNotes('');
    } catch (err) {
      console.error('Booking failed:', err);
    } finally {
      setLoading(false);
    }

};

return (
<form onSubmit={handleSubmit} className="max-w-md mx-auto p-4">
<input
type="datetime-local"
value={scheduledAt}
onChange={(e) => setScheduledAt(e.target.value)}
className="w-full mb-3 p-2 border rounded"
required
/>
<textarea
placeholder="Additional notes"
value={notes}
onChange={(e) => setNotes(e.target.value)}
className="w-full mb-3 p-2 border rounded"
/>
<button
        type="submit"
        disabled={loading}
        className="w-full p-2 bg-green-600 text-white rounded hover:bg-green-700"
      >
{loading ? 'Booking...' : 'Book Now'}
</button>
{success && <p className="text-green-600 mt-2">{success}</p>}
</form>
);
}

/\*\*

- Example 5: User Bookings List
  \*/
  export function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

useEffect(() => {
const fetchBookings = async () => {
try {
const response = await bookingsApi.getAll();
setBookings(response.bookings);
} catch (err) {
console.error('Failed to fetch bookings:', err);
} finally {
setLoading(false);
}
};

    fetchBookings();

}, []);

if (loading) return <div>Loading bookings...</div>;

return (
<div className="max-w-4xl mx-auto p-4">
<h2 className="text-2xl font-bold mb-4">My Bookings</h2>
{bookings.length === 0 ? (
<p>No bookings yet</p>
) : (
<div className="space-y-4">
{bookings.map((booking) => (
<div
              key={booking.id}
              className="p-4 border rounded-lg bg-white shadow"
            >
<h3 className="font-semibold">{booking.service_name}</h3>
<p className="text-gray-600">Helper: {booking.helper_name}</p>
<p>Status: <span className="font-semibold">{booking.status}</span></p>
<p>Scheduled: {new Date(booking.scheduled_at).toLocaleString()}</p>
{booking.notes && <p className="text-gray-600 text-sm mt-2">{booking.notes}</p>}
</div>
))}
</div>
)}
</div>
);
}
