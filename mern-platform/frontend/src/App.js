import React, { useMemo } from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Registration from './pages/Registration';
import ServiceListing from './pages/ServiceListing';
import Profile from './pages/Profile';

const serviceCards = [
  {
    name: 'Full Home Cleaning',
    type: 'cleaning',
    price: 'From $120',
    image: 'https://images.unsplash.com/photo-1503389152951-9f343605f61e?auto=format&fit=crop&w=800&q=60'
  },
  {
    name: 'Indoor Plant Styling',
    type: 'gardening',
    price: 'From $90',
    image: 'https://images.unsplash.com/photo-1501004318641-b39e6451bec6?auto=format&fit=crop&w=800&q=60'
  },
  {
    name: 'Airbnb Turnover',
    type: 'airbnb',
    price: 'From $150',
    image: 'https://images.unsplash.com/photo-1470246973918-29a93221c455?auto=format&fit=crop&w=800&q=60'
  }
];

const HomeGrid = () => {
  const navigate = useNavigate();
  const cards = useMemo(() => serviceCards, []);

  return (
    <main className="home-grid">
      {cards.map((service) => (
        <article key={service.type} className="service-card">
          <img src={service.image} alt={`${service.name} visual`} />
          <div>
            <p className="tag">{service.price}</p>
            <h3>{service.name}</h3>
            <p>Book curated professionals in minutes.</p>
          </div>
          <button onClick={() => navigate(`/service/${service.type}`)}>Plan now</button>
        </article>
      ))}
    </main>
  );
};

const HomePage = () => (
  <div className="home-wrapper">
    <section className="home-hero">
      <p className="eyebrow">Hassle-free household help</p>
      <h1>Get pros for your space, on your schedule.</h1>
      <p className="sub">Browse trusted helpers, compare reviews, and handle payments in one place.</p>
    </section>
    <HomeGrid />
  </div>
);

const App = () => (
  <Router>
    <div className="app-shell">
      <Navbar />
      <Routes>
        <Route index element={<HomePage />} />
        <Route path="/register" element={<Registration />} />
        <Route path="/service/:serviceType" element={<ServiceListing />} />
        <Route path="/profile" element={<Profile />} />
      </Routes>
    </div>
  </Router>
);

export default App;
