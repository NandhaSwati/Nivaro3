import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import dotenv from 'dotenv';
import pool, { initDb } from './db.js';
import axios from 'axios';

dotenv.config();
const app = express();
const PORT = process.env.PORT || 4002;
const NOTIFICATION_URL = process.env.NOTIFICATION_URL || 'http://localhost:4003/notify';
const PROXIMITY_THRESHOLD_METERS = Number(process.env.PROXIMITY_THRESHOLD_METERS || 120);
const EARTH_RADIUS_METERS = 6371000;
const BOOKING_RETURNING_FIELDS = `id, user_id, user_email, user_name, user_phone, user_address_text,
  service_id, helper_id, scheduled_at, notes, status,
  created_at, service_status, payment_status, payment_method, amount_cents, completed_at,
  user_lat, user_lng, helper_lat, helper_lng, helper_location_updated_at`;
const BOOKING_WITH_RELATIONS = `
  SELECT b.id,
         b.service_id,
         s.name AS service_name,
         b.helper_id,
         h.name AS helper_name,
         h.rating AS helper_rating,
         COALESCE(b.amount_cents, s.price_cents, s.base_price_cents) AS service_price_cents,
         b.scheduled_at,
         b.notes,
         b.status,
         b.created_at,
         b.user_id,
         b.user_email,
         b.user_name,
         b.user_phone,
         b.user_address_text,
         b.service_status,
         b.payment_status,
         b.payment_method,
         b.amount_cents,
         b.completed_at,
         b.user_lat,
         b.user_lng,
         b.helper_lat,
         b.helper_lng,
         b.helper_location_updated_at,
         h.user_id AS helper_user_id
    FROM bookings b
    JOIN services s ON s.id=b.service_id
    LEFT JOIN helpers h ON h.id=b.helper_id`;

const toRadians = (deg) => (deg * Math.PI) / 180;
const isFiniteCoord = (value) => typeof value === 'number' && Number.isFinite(value);
function distanceMeters(lat1, lng1, lat2, lng2) {
  if (![lat1, lng1, lat2, lng2].every(isFiniteCoord)) return null;
  const dLat = toRadians(lat2 - lat1);
  const dLng = toRadians(lng2 - lng1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) * Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return EARTH_RADIUS_METERS * c;
}
const distanceFromBooking = (booking) =>
  distanceMeters(
    Number(booking?.user_lat),
    Number(booking?.user_lng),
    Number(booking?.helper_lat),
    Number(booking?.helper_lng)
  );

app.use(cors({ origin: process.env.CORS_ORIGIN || 'http://localhost:5173', credentials: true }));
app.use(express.json());
app.use(morgan('dev'));

app.get('/health', (_req, res) => res.json({ ok: true }));

// Helper to get user from headers (set by gateway)
function getUser(req) {
  const id = req.headers['x-user-id'];
  const email = req.headers['x-user-email'];
  const name = req.headers['x-user-name'];
  const phone = req.headers['x-user-phone'];
  const address = req.headers['x-user-address'];
  if (id) return { id: parseInt(id, 10), email: email || null, name: name || null, phone: phone || null, address: address || null };
  // Fallback: decode JWT payload (without verify) to extract user id/email/name
  const auth = req.headers['authorization'] || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : null;
  if (token) {
    try {
      const payload = JSON.parse(Buffer.from((token.split('.')[1] || ''), 'base64').toString('utf8')) || {};
      if (payload.sub) return { id: parseInt(payload.sub, 10), email: payload.email || null, name: payload.name || null, phone: payload.phone || null, address: payload.address || null };
    } catch (_) {}
  }
  return null;
}

// Services catalog with extended details
app.get('/services', async (_req, res) => {
  try {
    const { rows } = await pool.query(`
      SELECT 
        s.id, 
        s.name,
        COALESCE(s.description, '') as description,
        COALESCE(s.price_cents, 15000) as price_cents,
        COALESCE(s.base_price_cents, 15000) as base_price_cents,
        COALESCE(s.icon, '') as icon,
        COALESCE(s.image_url, '') as image_url,
        COALESCE(s.gradient, '') as gradient,
        COALESCE(s.bg_color, '') as bg_color,
        COALESCE(s.icon_color, '') as icon_color,
        COUNT(DISTINCT h.id) as provider_count,
        COALESCE(AVG(h.rating), 4.5) as avg_rating
      FROM services s
      LEFT JOIN helpers h ON h.service_id = s.id
      GROUP BY s.id, s.name, s.description, s.price_cents, s.base_price_cents, s.icon, s.image_url, s.gradient, s.bg_color, s.icon_color
      ORDER BY s.name
    `);
    res.json({ services: rows });
  } catch (e) {
    console.error('Services error:', e);
    res.status(500).json({ error: 'Server error' });
  }
});

app.post('/services', async (req, res) => {
  try {
    const user = getUser(req);
    if (!user) return res.status(401).json({ error: 'Unauthorized' });
    const {
      name,
      description,
      price_cents,
      base_price_cents,
      icon,
      image_url,
      gradient,
      bg_color,
      icon_color,
    } = req.body || {};
    const cleanName = typeof name === 'string' ? name.trim() : '';
    if (!cleanName) return res.status(400).json({ error: 'Service name is required' });
    const price = Number.isFinite(Number(price_cents)) ? Math.max(0, Math.round(Number(price_cents))) : 15000;
    const basePrice = Number.isFinite(Number(base_price_cents)) ? Math.max(0, Math.round(Number(base_price_cents))) : price;
    const desc = typeof description === 'string' && description.trim() ? description.trim() : null;
    const { rows } = await pool.query(
      `INSERT INTO services (name, description, price_cents, base_price_cents, icon, image_url, gradient, bg_color, icon_color)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
       ON CONFLICT (name) DO UPDATE
         SET description=COALESCE(EXCLUDED.description, services.description),
             price_cents=COALESCE(EXCLUDED.price_cents, services.price_cents),
             base_price_cents=COALESCE(EXCLUDED.base_price_cents, services.base_price_cents),
             icon=COALESCE(EXCLUDED.icon, services.icon),
             image_url=COALESCE(EXCLUDED.image_url, services.image_url),
             gradient=COALESCE(EXCLUDED.gradient, services.gradient),
             bg_color=COALESCE(EXCLUDED.bg_color, services.bg_color),
             icon_color=COALESCE(EXCLUDED.icon_color, services.icon_color)
       RETURNING id, name, description, price_cents, base_price_cents, icon, image_url, gradient, bg_color, icon_color`,
      [
        cleanName,
        desc,
        price,
        basePrice,
        icon || null,
        image_url || null,
        gradient || null,
        bg_color || null,
        icon_color || null,
      ]
    );
    res.status(201).json({ service: rows[0] });
  } catch (e) {
    console.error('Service create error:', e);
    res.status(500).json({ error: 'Server error' });
  }
});

// Service details
app.get('/services/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (!Number.isInteger(id)) return res.status(400).json({ error: 'Invalid id' });
    const svc = await pool.query(
      `SELECT s.id,
              s.name,
              COALESCE(s.description, '') AS description,
              COALESCE(s.price_cents, 0) AS price_cents,
              COALESCE(s.base_price_cents, 0) AS base_price_cents,
              s.icon,
              s.image_url,
              s.gradient,
              s.bg_color,
              s.icon_color,
              COUNT(h.id)::int AS provider_count,
              COALESCE(AVG(h.rating), 4.8) AS avg_rating
         FROM services s
         LEFT JOIN helpers h ON h.service_id=s.id
        WHERE s.id=$1
        GROUP BY s.id`,
      [id]
    );
    if (!svc.rows[0]) return res.status(404).json({ error: 'Service not found' });
    res.json({ service: svc.rows[0] });
  } catch (e) {
    console.error('Service detail error:', e);
    res.status(500).json({ error: 'Server error' });
  }
});

// Helpers for a service
app.get('/services/:id/helpers', async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (!Number.isInteger(id)) return res.status(400).json({ error: 'Invalid id' });
    const { rows } = await pool.query(
      'SELECT id, name, bio, fee_cents, rating FROM helpers WHERE service_id=$1 ORDER BY rating DESC, name',
      [id]
    );
    res.json({ helpers: rows });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Server error' });
  }
});

// Listings feed (public)
app.get('/listings', async (_req, res) => {
  const { rows } = await pool.query(
    `SELECT l.id, l.title, l.description, l.price_cents, l.location_text, l.created_at, l.service_id,
            s.name AS service_name,
            h.id AS helper_id, h.name AS helper_name, h.rating
     FROM listings l
     JOIN services s ON s.id=l.service_id
     JOIN helpers h ON h.id=l.helper_id
     WHERE l.active=true
     ORDER BY l.created_at DESC`
  );
  res.json({ listings: rows });
});

// Create listing (helper only)
app.post('/listings', async (req, res) => {
  const user = getUser(req);
  if (!user) return res.status(401).json({ error: 'Unauthorized' });
  const { service_id, title, description, price_cents, location_text } = req.body || {};
  if (!service_id || !title || !price_cents) return res.status(400).json({ error: 'Missing fields' });
  let h = await pool.query('SELECT id FROM helpers WHERE user_id=$1', [user.id]);
  if (!h.rowCount) {
    // auto-create helper profile for this user if missing
    const created = await pool.query(
      `INSERT INTO helpers (service_id, name, bio, fee_cents, rating, experience_years, location_text, user_id)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
       RETURNING id`,
      [service_id, user.name || 'Provider', null, price_cents, 4.7, 3, location_text || null, user.id]
    );
    h = { rows: [{ id: created.rows[0].id }] };
  }
  const helper_id = h.rows[0].id;
  const ins = await pool.query(
    `INSERT INTO listings (helper_id, service_id, title, description, price_cents, location_text)
     VALUES ($1,$2,$3,$4,$5,$6)
     RETURNING id, helper_id, service_id, title, description, price_cents, location_text, active, created_at`,
    [helper_id, service_id, title, description || null, price_cents, location_text || null]
  );
  res.status(201).json({ listing: ins.rows[0] });
});

// Helper details
app.get('/helpers/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (!Number.isInteger(id)) return res.status(400).json({ error: 'Invalid id' });
    const { rows } = await pool.query(
      `SELECT h.id, h.name, h.bio, h.fee_cents, h.rating, h.experience_years, h.location_text, h.user_id, h.service_id, s.name AS service_name
       FROM helpers h JOIN services s ON s.id=h.service_id WHERE h.id=$1`,
      [id]
    );
    if (!rows[0]) return res.status(404).json({ error: 'Helper not found' });
    res.json({ helper: rows[0] });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Server error' });
  }
});

// Helper profile (for authenticated helper user)
app.get('/helpers/me', async (req, res) => {
  const user = getUser(req);
  if (!user) return res.status(401).json({ error: 'Unauthorized' });
  const { rows } = await pool.query(
    `SELECT h.id, h.name, h.bio, h.fee_cents, h.rating, h.experience_years, h.location_text, h.user_id, h.service_id
     FROM helpers h WHERE user_id=$1`,
    [user.id]
  );
  res.json({ helper: rows[0] || null });
});

app.put('/helpers/me', async (req, res) => {
  const user = getUser(req);
  if (!user) return res.status(401).json({ error: 'Unauthorized' });
  const { service_id, name, bio, fee_cents, experience_years, location_text } = req.body || {};
  if (!service_id || !name) return res.status(400).json({ error: 'Missing fields' });
  // ensure service exists
  const svc = await pool.query('SELECT 1 FROM services WHERE id=$1', [service_id]);
  if (!svc.rowCount) return res.status(400).json({ error: 'Invalid service' });
  const existing = await pool.query('SELECT id FROM helpers WHERE user_id=$1', [user.id]);
  if (existing.rowCount) {
    await pool.query(
      `UPDATE helpers SET service_id=$1, name=$2, bio=$3, fee_cents=$4, experience_years=$5, location_text=$6 WHERE user_id=$7`,
      [service_id, name, bio || null, fee_cents || 0, experience_years || 0, location_text || null, user.id]
    );
  } else {
    await pool.query(
      `INSERT INTO helpers (service_id, name, bio, fee_cents, rating, experience_years, location_text, user_id)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
      [service_id, name, bio || null, fee_cents || 0, 4.5, experience_years || 0, location_text || null, user.id]
    );
  }
  const { rows } = await pool.query(
    `SELECT id, service_id, name, bio, fee_cents, experience_years, location_text, user_id FROM helpers WHERE user_id=$1`,
    [user.id]
  );
  res.json({ helper: rows[0] });
});

// List my bookings
app.get('/bookings', async (req, res) => {
  const user = getUser(req);
  console.log('[bookings:list] headers:', { auth: req.headers['authorization'], xUser: req.headers['x-user-id'] });
  if (!user) {
    console.warn('[bookings:list] unauthorized request');
    return res.status(401).json({ error: 'Unauthorized' });
  }
  console.log('[bookings:list] user resolved:', user);
  const { rows } = await pool.query(
    `${BOOKING_WITH_RELATIONS}
     WHERE b.user_id=$1 OR h.user_id=$1
     ORDER BY b.created_at DESC`,
    [user.id]
  );
  res.json({ bookings: rows });
});

// Create booking (supports immediate and scheduled bookings)
app.post('/bookings', async (req, res) => {
  try {
    const user = getUser(req);
    console.log('[bookings:create] incoming headers:', { auth: req.headers['authorization'], xUser: req.headers['x-user-id'] });
    console.log('[bookings:create] body:', req.body);
    if (!user) {
      console.warn('[bookings:create] unauthorized request');
      return res.status(401).json({ error: 'Unauthorized' });
    }
    console.log('[bookings:create] user resolved:', user);
    const {
      service_id,
      helper_id,
      scheduled_at,
      notes,
      payment_method,
      payment_status,
      service_status,
      amount_cents,
      user_lat,
      user_lng,
    } = req.body || {};

    if (!service_id) return res.status(400).json({ error: 'Missing service_id' });

    // We'll support Uber-like flow for immediate bookings: create booking in 'Searching' state,
    // then attempt to assign a helper asynchronously and progress status to Assigned -> On The Way -> Arrived.
    const now = new Date();
    let status = 'Booked';
    if (scheduled_at) {
      const then = new Date(scheduled_at);
      if (then > now) status = 'Scheduled';
    } else {
      // immediate booking: start in Searching
      status = 'Searching';
    }

    const resolvedPaymentStatus = payment_status || (payment_method === 'cod' ? 'Pending' : 'Completed');
    const resolvedServiceStatus = service_status || 'Pending';
    const { rows } = await pool.query(
      `INSERT INTO bookings (user_id, user_email, user_name, user_phone, user_address_text, service_id, helper_id, scheduled_at, notes, status, payment_method, payment_status, service_status, amount_cents, user_lat, user_lng)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16)
       RETURNING ${BOOKING_RETURNING_FIELDS}`,
      [
        user.id,
        user.email,
        user.name || null,
        user.phone || null,
        user.address || null,
        service_id,
        helper_id || null,
        scheduled_at || null,
        notes || null,
        status,
        payment_method || null,
        resolvedPaymentStatus,
        resolvedServiceStatus,
        amount_cents || null,
        typeof user_lat === 'number' ? user_lat : null,
        typeof user_lng === 'number' ? user_lng : null,
      ]
    );
    const booking = rows[0];

    // If immediate, try to assign a helper after a short delay, and simulate lifecycle
    if (!scheduled_at) {
      (async () => {
        try {
          // small delay to simulate searching
          await new Promise(r => setTimeout(r, 1500));
          const h = await pool.query('SELECT id FROM helpers WHERE service_id=$1 ORDER BY rating DESC LIMIT 1', [service_id]);
          const chosen = h.rowCount ? h.rows[0].id : null;
          if (!chosen) {
            // no helper found -> mark as 'NoProviders'
            await pool.query('UPDATE bookings SET status=$1 WHERE id=$2', ['NoProviders', booking.id]);
            return;
          }

          // assign helper
          await pool.query('UPDATE bookings SET helper_id=$1, status=$2 WHERE id=$3', [chosen, 'Assigned', booking.id]);

          // notify user (best-effort)
          try {
            await axios.post(NOTIFICATION_URL, {
              to: user.email || 'test@example.com',
              subject: 'Helper assigned',
              text: `A provider has been assigned to your booking #${booking.id}.`
            }, { timeout: 2000 });
          } catch (e) {
            console.warn('Notification failed:', e.message);
          }

          // progress to On The Way after a short delay
          await new Promise(r => setTimeout(r, 2500));
          await pool.query("UPDATE bookings SET status='On The Way' WHERE id=$1", [booking.id]);

          // then Arrived
          await new Promise(r => setTimeout(r, 4000));
          await pool.query("UPDATE bookings SET status='Arrived' WHERE id=$1", [booking.id]);
        } catch (e) {
          console.error('Async booking lifecycle error', e);
        }
      })();
    }

    // Fire-and-forget notify for scheduled bookings or initial booking
    try {
      await axios.post(NOTIFICATION_URL, {
        to: user.email || 'test@example.com',
        subject: status === 'Scheduled' ? 'Booking scheduled' : 'Booking created',
        text: `Your booking #${booking.id} has been created ${scheduled_at ? 'for ' + scheduled_at : 'and is being processed'}.`
      }, { timeout: 2000 });
    } catch (e) {
      console.warn('Notification failed:', e.message);
    }

    res.status(201).json({ booking });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Server error' });
  }
});

// Cancel booking
app.post('/bookings/:id/cancel', async (req, res) => {
  try {
    const user = getUser(req);
    if (!user) return res.status(401).json({ error: 'Unauthorized' });
    const id = parseInt(req.params.id, 10);
    const { rows } = await pool.query(
      `UPDATE bookings SET status='cancelled' WHERE id=$1 AND user_id=$2 AND status<>'cancelled' RETURNING ${BOOKING_RETURNING_FIELDS}`,
      [id, user.id]
    );
    const booking = rows[0];
    if (!booking) return res.status(404).json({ error: 'Booking not found' });
    res.json({ booking });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Server error' });
  }
});

app.post('/bookings/:id/complete', async (req, res) => {
  try {
    const user = getUser(req);
    if (!user) return res.status(401).json({ error: 'Unauthorized' });
    const id = parseInt(req.params.id, 10);
    const { rows } = await pool.query(
      `UPDATE bookings
         SET service_status='Completed', status='Completed', completed_at=NOW(), payment_status=CASE
           WHEN payment_status='Pending' THEN 'Completed'
           ELSE payment_status
         END
       WHERE id=$1 AND user_id=$2
       RETURNING ${BOOKING_RETURNING_FIELDS}`,
      [id, user.id]
    );
    const booking = rows[0];
    if (!booking) return res.status(404).json({ error: 'Booking not found' });
    res.json({ booking });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Server error' });
  }
});

app.post('/bookings/:id/location', async (req, res) => {
  try {
    const user = getUser(req);
    if (!user) return res.status(401).json({ error: 'Unauthorized' });
    const id = parseInt(req.params.id, 10);
    if (!Number.isInteger(id)) return res.status(400).json({ error: 'Invalid id' });
    const lat = Number(req.body?.lat ?? req.body?.latitude);
    const lng = Number(req.body?.lng ?? req.body?.longitude);
    if (!isFiniteCoord(lat) || !isFiniteCoord(lng)) {
      return res.status(400).json({ error: 'Invalid coordinates' });
    }

    const lookups = await pool.query(
      `SELECT b.id, b.user_id, b.helper_id, b.user_lat, b.user_lng, b.service_status, b.status, b.payment_status,
              h.user_id AS helper_user_id
         FROM bookings b
         LEFT JOIN helpers h ON h.id=b.helper_id
        WHERE b.id=$1`,
      [id]
    );
    const current = lookups.rows[0];
    if (!current) return res.status(404).json({ error: 'Booking not found' });
    if (current.helper_user_id && current.helper_user_id !== user.id && current.user_id !== user.id) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    const updated = await pool.query(
      `UPDATE bookings
          SET helper_lat=$1,
              helper_lng=$2,
              helper_location_updated_at=NOW()
        WHERE id=$3
        RETURNING ${BOOKING_RETURNING_FIELDS}`,
      [lat, lng, id]
    );

    let booking = updated.rows[0];
    let distance = distanceFromBooking(booking);
    if (distance !== null && distance <= PROXIMITY_THRESHOLD_METERS && booking.service_status !== 'Completed') {
      const completed = await pool.query(
        `UPDATE bookings
            SET service_status='Completed',
                status='Completed',
                completed_at=COALESCE(completed_at, NOW()),
                payment_status=CASE
                  WHEN payment_status='Pending' THEN 'Completed'
                  ELSE payment_status
                END
          WHERE id=$1
          RETURNING ${BOOKING_RETURNING_FIELDS}`,
        [id]
      );
      booking = completed.rows[0];
      distance = distanceFromBooking(booking);
    }

    res.json({ booking, meta: { distance_meters: distance, threshold_meters: PROXIMITY_THRESHOLD_METERS } });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Server error' });
  }
});

initDb().then(() => {
  app.listen(PORT, () => console.log(`Booking Service listening on :${PORT}`));
});

// Get single booking by id for tracking (placed after init)
// (Moved to bottom so it's after other handlers)
// Note: This route may be used by frontend polling to show live status.
// (If you want it earlier, move above.)
app.get('/bookings/:id', async (req, res) => {
  try {
    const user = getUser(req);
    if (!user) return res.status(401).json({ error: 'Unauthorized' });
    const id = parseInt(req.params.id, 10);
    if (!Number.isInteger(id)) return res.status(400).json({ error: 'Invalid id' });
    const { rows } = await pool.query(
      `${BOOKING_WITH_RELATIONS}
       WHERE b.id=$1 AND (b.user_id=$2 OR h.user_id=$2)`,
      [id, user.id]
    );
    const booking = rows[0];
    if (!booking) return res.status(404).json({ error: 'Booking not found' });
    res.json({ booking });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Server error' });
  }
});
