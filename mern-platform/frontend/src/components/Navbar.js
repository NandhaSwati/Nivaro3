import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

const serviceLinks = [
  { path: '/service/cleaning', label: 'Cleaning' },
  { path: '/service/gardening', label: 'Gardening' },
  { path: '/service/airbnb', label: 'Airbnb prep' }
];

const Navbar = () => {
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [avatarMenu, setAvatarMenu] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const stored = localStorage.getItem('sbp:user');
    setUser(stored ? JSON.parse(stored) : null);

    const sync = () => {
      const updated = localStorage.getItem('sbp:user');
      setUser(updated ? JSON.parse(updated) : null);
    };
    window.addEventListener('sbp-auth-change', sync);
    return () => window.removeEventListener('sbp-auth-change', sync);
  }, []);

  const serviceItems = useMemo(() => serviceLinks, []);

  const handleLogout = () => {
    localStorage.removeItem('sbp:token');
    localStorage.removeItem('sbp:user');
    setAvatarMenu(false);
    setUser(null);
    window.dispatchEvent(new Event('sbp-auth-change'));
    navigate('/');
  };

  return (
    <header className="navbar">
      <Link to="/" className="brand" onClick={() => setIsMenuOpen(false)}>
        <span>Service</span>Bridge
      </Link>

      <nav className={isMenuOpen ? 'nav-links open' : 'nav-links'}>
        <Link to="/" onClick={() => setIsMenuOpen(false)}>Home</Link>
        {serviceItems.map((item) => (
          <Link key={item.path} to={item.path} onClick={() => setIsMenuOpen(false)}>
            {item.label}
          </Link>
        ))}
        <Link to="/register" onClick={() => setIsMenuOpen(false)}>Become a helper</Link>
      </nav>

      <div className="nav-actions">
        {!user && (
          <button className="primary" onClick={() => navigate('/register')}>
            Get started
          </button>
        )}
        {user && (
          <div className="avatar" onClick={() => setAvatarMenu((val) => !val)}>
            {user?.name?.charAt(0)?.toUpperCase() || 'U'}
            {avatarMenu && (
              <div className="avatar-menu">
                <button onClick={() => navigate('/profile')}>Profile</button>
                <button onClick={handleLogout}>Logout</button>
              </div>
            )}
          </div>
        )}
        <button className="burger" onClick={() => setIsMenuOpen((prev) => !prev)}>
          <span />
          <span />
          <span />
        </button>
      </div>
    </header>
  );
};

export default Navbar;
