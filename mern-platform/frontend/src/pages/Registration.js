import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const AUTH_API = process.env.REACT_APP_AUTH_API || 'http://localhost:5001';
const PROVIDER_API = process.env.REACT_APP_PROVIDER_API || 'http://localhost:5002';

const roles = [
  { value: 'user', label: 'I need help' },
  { value: 'helper', label: 'I want to earn' }
];

const Registration = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    address: '',
    role: 'user',
    serviceType: ''
  });
  const [status, setStatus] = useState({ type: 'idle', message: '' });

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setStatus({ type: 'loading', message: 'Creating your account…' });

    try {
      const authResponse = await fetch(`${AUTH_API}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      });

      if (!authResponse.ok) {
        throw new Error('Unable to create credentials');
      }

      const authData = await authResponse.json();
      const token = authData?.token;
      const user = authData?.user;

      if (!token || !user?._id) {
        throw new Error('Malformed response from auth service');
      }

      localStorage.setItem('sbp:token', token);
      localStorage.setItem('sbp:user', JSON.stringify(user));
      window.dispatchEvent(new Event('sbp-auth-change'));

      if (form.role === 'helper') {
        const providerResponse = await fetch(`${PROVIDER_API}/providers`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            userId: user._id,
            name: form.name,
            serviceType: form.serviceType,
            hourlyRate: 45,
            description: `${form.name} offers reliable ${form.serviceType} services`
          })
        });

        if (!providerResponse.ok) {
          throw new Error('Profile creation failed');
        }
      }

      setStatus({ type: 'success', message: 'All set! Redirecting…' });
      setTimeout(() => navigate('/profile'), 900);
    } catch (error) {
      setStatus({ type: 'error', message: error.message });
    }
  };

  return (
    <section className="register-page">
      <div className="hero">
        <p>Join in minutes</p>
        <h1>Connect with curated household talent.</h1>
        <p>Whether you want recurring cleanups or one-off help, build your network of trusted helpers.</p>
      </div>

      <form className="register-form" onSubmit={handleSubmit}>
        <label>
          Full name
          <input name="name" value={form.name} onChange={handleChange} required />
        </label>

        <label>
          Email
          <input type="email" name="email" value={form.email} onChange={handleChange} required />
        </label>

        <label>
          Password
          <input type="password" name="password" value={form.password} onChange={handleChange} required />
        </label>

        <label>
          Address
          <input name="address" value={form.address} onChange={handleChange} required />
        </label>

        <label>
          Account type
          <select name="role" value={form.role} onChange={handleChange}>
            {roles.map((role) => (
              <option key={role.value} value={role.value}>
                {role.label}
              </option>
            ))}
          </select>
        </label>

        {form.role === 'helper' && (
          <label>
            Service type
            <input
              name="serviceType"
              placeholder="e.g. cleaning"
              value={form.serviceType}
              onChange={handleChange}
              required
            />
          </label>
        )}

        <button type="submit" disabled={status.type === 'loading'}>
          {status.type === 'loading' ? 'Submitting…' : 'Create account'}
        </button>

        {status.message && <p className={status.type}>{status.message}</p>}
      </form>
    </section>
  );
};

export default Registration;
