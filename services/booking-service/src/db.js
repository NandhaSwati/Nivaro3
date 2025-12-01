import pg from 'pg';
const { Pool } = pg;

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: +(process.env.DB_PORT || 5432),
  user: process.env.DB_USER || 'booker',
  password: process.env.DB_PASSWORD || 'pass',
  database: process.env.DB_NAME || 'bookings_db',
});

async function waitForDb(retries = 30, delayMs = 1000) {
  for (let i = 0; i < retries; i++) {
    try {
      await pool.query('SELECT 1');
      return;
    } catch (e) {
      if (i === retries - 1) throw e;
      await new Promise(r => setTimeout(r, delayMs));
    }
  }
}

export async function initDb() {
  await waitForDb();
  await pool.query(`
    CREATE TABLE IF NOT EXISTS services (
      id SERIAL PRIMARY KEY,
      name TEXT UNIQUE NOT NULL,
      description TEXT,
      price_cents INTEGER DEFAULT 15000,
      base_price_cents INTEGER DEFAULT 15000,
      icon TEXT,
      image_url TEXT,
      gradient TEXT,
      bg_color TEXT,
      icon_color TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS helpers (
      id SERIAL PRIMARY KEY,
      service_id INTEGER NOT NULL REFERENCES services(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      bio TEXT,
      fee_cents INTEGER NOT NULL DEFAULT 2500,
      rating REAL NOT NULL DEFAULT 4.5,
      experience_years INTEGER NOT NULL DEFAULT 3,
      location_text TEXT,
      user_id INTEGER UNIQUE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
  await pool.query(`
    DO $$
    BEGIN
      IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns WHERE table_name='helpers' AND column_name='experience_years'
      ) THEN
        ALTER TABLE helpers ADD COLUMN experience_years INTEGER NOT NULL DEFAULT 3;
      END IF;
      IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns WHERE table_name='helpers' AND column_name='location_text'
      ) THEN
        ALTER TABLE helpers ADD COLUMN location_text TEXT;
      END IF;
      IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns WHERE table_name='helpers' AND column_name='user_id'
      ) THEN
        ALTER TABLE helpers ADD COLUMN user_id INTEGER UNIQUE;
      END IF;
    END$$;
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS bookings (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL,
      user_email TEXT,
      user_name TEXT,
      user_phone TEXT,
      user_address_text TEXT,
      service_id INTEGER NOT NULL REFERENCES services(id) ON DELETE RESTRICT,
      helper_id INTEGER REFERENCES helpers(id) ON DELETE SET NULL,
      scheduled_at TIMESTAMPTZ NULL,
      notes TEXT,
      status TEXT NOT NULL DEFAULT 'Booked',
      service_status TEXT NOT NULL DEFAULT 'Pending',
      payment_status TEXT NOT NULL DEFAULT 'Pending',
      payment_method TEXT,
      amount_cents INTEGER,
      completed_at TIMESTAMPTZ,
        user_lat DOUBLE PRECISION,
        user_lng DOUBLE PRECISION,
        helper_lat DOUBLE PRECISION,
        helper_lng DOUBLE PRECISION,
        helper_location_updated_at TIMESTAMPTZ,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  // Ensure helper_id column exists (for upgraded deployments)
  await pool.query(`
    DO $$
    BEGIN
      IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name='bookings' AND column_name='helper_id'
      ) THEN
        ALTER TABLE bookings ADD COLUMN helper_id INTEGER REFERENCES helpers(id) ON DELETE SET NULL;
      END IF;
      IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns WHERE table_name='bookings' AND column_name='user_name'
      ) THEN
        ALTER TABLE bookings ADD COLUMN user_name TEXT;
      END IF;
      IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns WHERE table_name='bookings' AND column_name='user_phone'
      ) THEN
        ALTER TABLE bookings ADD COLUMN user_phone TEXT;
      END IF;
      IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns WHERE table_name='bookings' AND column_name='user_address_text'
      ) THEN
        ALTER TABLE bookings ADD COLUMN user_address_text TEXT;
      END IF;
      IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns WHERE table_name='bookings' AND column_name='service_status'
      ) THEN
        ALTER TABLE bookings ADD COLUMN service_status TEXT NOT NULL DEFAULT 'Pending';
      END IF;
      IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns WHERE table_name='bookings' AND column_name='payment_status'
      ) THEN
        ALTER TABLE bookings ADD COLUMN payment_status TEXT NOT NULL DEFAULT 'Pending';
      END IF;
      IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns WHERE table_name='bookings' AND column_name='payment_method'
      ) THEN
        ALTER TABLE bookings ADD COLUMN payment_method TEXT;
      END IF;
      IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns WHERE table_name='bookings' AND column_name='amount_cents'
      ) THEN
        ALTER TABLE bookings ADD COLUMN amount_cents INTEGER;
      END IF;
      IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns WHERE table_name='bookings' AND column_name='completed_at'
      ) THEN
        ALTER TABLE bookings ADD COLUMN completed_at TIMESTAMPTZ;
      END IF;
    END$$;
  `);

  await pool.query(`
    DO $$
    BEGIN
      IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns WHERE table_name='bookings' AND column_name='user_lat'
      ) THEN
        ALTER TABLE bookings ADD COLUMN user_lat DOUBLE PRECISION;
      END IF;
      IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns WHERE table_name='bookings' AND column_name='user_lng'
      ) THEN
        ALTER TABLE bookings ADD COLUMN user_lng DOUBLE PRECISION;
      END IF;
      IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns WHERE table_name='bookings' AND column_name='helper_lat'
      ) THEN
        ALTER TABLE bookings ADD COLUMN helper_lat DOUBLE PRECISION;
      END IF;
      IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns WHERE table_name='bookings' AND column_name='helper_lng'
      ) THEN
        ALTER TABLE bookings ADD COLUMN helper_lng DOUBLE PRECISION;
      END IF;
      IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns WHERE table_name='bookings' AND column_name='helper_location_updated_at'
      ) THEN
        ALTER TABLE bookings ADD COLUMN helper_location_updated_at TIMESTAMPTZ;
      END IF;
    END$$;
  `);

  // Add indexes for common queries (user bookings and scheduled lookups)
  await pool.query(`
    DO $$
    BEGIN
      IF NOT EXISTS (
        SELECT 1 FROM pg_indexes WHERE tablename='bookings' AND indexname='bookings_user_id_idx'
      ) THEN
        CREATE INDEX bookings_user_id_idx ON bookings (user_id);
      END IF;
      IF NOT EXISTS (
        SELECT 1 FROM pg_indexes WHERE tablename='bookings' AND indexname='bookings_scheduled_at_idx'
      ) THEN
        CREATE INDEX bookings_scheduled_at_idx ON bookings (scheduled_at);
      END IF;
    END$$;
  `);

  // Listings posted by helpers (job feed)
  await pool.query(`
    CREATE TABLE IF NOT EXISTS listings (
      id SERIAL PRIMARY KEY,
      helper_id INTEGER NOT NULL REFERENCES helpers(id) ON DELETE CASCADE,
      service_id INTEGER NOT NULL REFERENCES services(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      description TEXT,
      price_cents INTEGER NOT NULL,
      location_text TEXT,
      active BOOLEAN NOT NULL DEFAULT true,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  // Migrate services table to add missing columns
  await pool.query(`
    DO $$
    BEGIN
      IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='services' AND column_name='description') THEN
        ALTER TABLE services ADD COLUMN description TEXT;
      END IF;
      IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='services' AND column_name='price_cents') THEN
        ALTER TABLE services ADD COLUMN price_cents INTEGER DEFAULT 15000;
      END IF;
      IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='services' AND column_name='base_price_cents') THEN
        ALTER TABLE services ADD COLUMN base_price_cents INTEGER DEFAULT 15000;
      END IF;
      IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='services' AND column_name='icon') THEN
        ALTER TABLE services ADD COLUMN icon TEXT;
      END IF;
      IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='services' AND column_name='image_url') THEN
        ALTER TABLE services ADD COLUMN image_url TEXT;
      END IF;
      IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='services' AND column_name='gradient') THEN
        ALTER TABLE services ADD COLUMN gradient TEXT;
      END IF;
      IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='services' AND column_name='bg_color') THEN
        ALTER TABLE services ADD COLUMN bg_color TEXT;
      END IF;
      IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='services' AND column_name='icon_color') THEN
        ALTER TABLE services ADD COLUMN icon_color TEXT;
      END IF;
    END$$;
  `);

  // ensure core services exist with details (idempotent)
  const coreServices = [
    { name: 'Electrician', description: 'Wiring, switches, electrical repairs', price: 15000, icon: 'Zap', gradient: 'from-yellow-400 to-orange-500', bgColor: 'bg-yellow-50', iconColor: 'text-yellow-600', image: 'https://images.unsplash.com/photo-1583954964358-1bd7215b6f7a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxlbGVjdHJpY2lhbiUyMHRvb2xzJTIwd29ya3xlbnwxfHx8fDE3NTY2ODIyNzZ8MA&ixlib=rb-4.1.0&q=80&w=1080' },
    { name: 'Plumber', description: 'Pipes, taps, drainage issues', price: 15000, icon: 'Wrench', gradient: 'from-blue-400 to-cyan-500', bgColor: 'bg-blue-50', iconColor: 'text-blue-600', image: 'https://images.unsplash.com/photo-1599463698367-11cb72775b67?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwbHVtYmVyJTIwcmVwYWlyJTIwd29ya3xlbnwxfHx8fDE3NTY3MDY4NTB8MA&ixlib=rb-4.1.0&q=80&w=1080' },
    { name: 'Carpenter', description: 'Furniture, doors, wooden repairs', price: 20000, icon: 'Hammer', gradient: 'from-amber-400 to-orange-600', bgColor: 'bg-amber-50', iconColor: 'text-amber-700', image: 'https://images.unsplash.com/photo-1618373012585-ae012fc350e8?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjYXJwZW50ZXIlMjB0b29scyUyMHdvcmt8ZW58MXx8fHwxNzU2NzU2NDgyfDA&ixlib=rb-4.1.0&q=80&w=1080' },
    { name: 'Cleaner', description: 'House cleaning and maintenance', price: 12000, icon: 'Leaf', gradient: 'from-green-400 to-emerald-500', bgColor: 'bg-green-50', iconColor: 'text-green-600', image: 'https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?crop=entropy&cs=tinysrgb&fit=max&fm=jpg' },
    { name: 'Cook', description: 'Cooking and meal preparation', price: 25000, icon: 'Flame', gradient: 'from-orange-400 to-red-500', bgColor: 'bg-orange-50', iconColor: 'text-orange-600', image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg' },
    { name: 'Painter', description: 'Wall painting and decoration', price: 18000, icon: 'Palette', gradient: 'from-pink-400 to-red-500', bgColor: 'bg-pink-50', iconColor: 'text-pink-600', image: 'https://images.unsplash.com/photo-1589939705882-aaaa260ecd45?crop=entropy&cs=tinysrgb&fit=max&fm=jpg' },
    { name: 'Taxi Driver', description: 'Transportation and rides', price: 15000, icon: 'Car', gradient: 'from-indigo-400 to-blue-500', bgColor: 'bg-indigo-50', iconColor: 'text-indigo-600', image: 'https://images.unsplash.com/photo-1449824913935-59a10b8d2000?crop=entropy&cs=tinysrgb&fit=max&fm=jpg' },
  ];
  
  for (const svc of coreServices) {
    await pool.query(
      `INSERT INTO services (name, description, price_cents, base_price_cents, icon, image_url, gradient, bg_color, icon_color) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) 
       ON CONFLICT (name) DO UPDATE SET 
       description = $2, 
       price_cents = $3, 
       base_price_cents = $4,
       icon = $5,
       image_url = $6,
       gradient = $7,
       bg_color = $8,
       icon_color = $9`,
      [svc.name, svc.description, svc.price, svc.price, svc.icon, svc.image, svc.gradient, svc.bgColor, svc.iconColor]
    );
  }

  // seed helpers if empty
  const hcount = await pool.query('SELECT COUNT(*)::int AS count FROM helpers');
  if (hcount.rows[0].count === 0) {
    const svc = await pool.query('SELECT id, name FROM services');
    for (const s of svc.rows) {
      const base = s.name;
      const helpers = [
        { name: `${base} Pro A`, bio: `Experienced ${base.toLowerCase()} with 5+ years.`, fee: 3000, rating: 4.6 },
        { name: `${base} Pro B`, bio: `Certified ${base.toLowerCase()} specialist.`, fee: 3500, rating: 4.8 },
      ];
      for (const h of helpers) {
        await pool.query(
          'INSERT INTO helpers (service_id, name, bio, fee_cents, rating, experience_years, location_text) VALUES ($1,$2,$3,$4,$5,$6,$7)',
          [s.id, h.name, h.bio, h.fee, h.rating, 3, 'Local City']
        );
      }
    }
  }
}

export default pool;
