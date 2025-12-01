const express = require('express')
const bodyParser = require('body-parser')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const cors = require('cors')
const { Pool } = require('pg')

const app = express()
app.use(cors())
app.use(bodyParser.json())

const PORT = process.env.PORT || 4004
const JWT_SECRET = process.env.JWT_SECRET || 'devsecret'

const pool = new Pool({
  host: process.env.DB_HOST || 'users-db',
  port: +(process.env.DB_PORT || 5432),
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  database: process.env.DB_NAME || 'users_db',
})

async function waitForDb(retries = 30, delayMs = 1000) {
  for (let i = 0; i < retries; i++) {
    try {
      await pool.query('SELECT 1')
      return
    } catch (e) {
      if (i === retries - 1) throw e
      await new Promise(r => setTimeout(r, delayMs))
    }
  }
}

async function initDb() {
  await waitForDb()
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      phone TEXT,
      address TEXT,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'user',
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    );
  `)
}

function generateToken(user) {
  const payload = { email: user.email, role: user.role, name: user.name, phone: user.phone, address: user.address }
  return jwt.sign(payload, JWT_SECRET, { subject: String(user.id), expiresIn: '7d' })
}

app.post('/api/auth/register', async (req, res) => {
  try {
    let { name, email, password, role = 'user', phone = null, address = null } = req.body || {}
    name = (name || '').trim()
    email = (email || '').trim().toLowerCase()
    password = (password || '').trim()
    phone = (phone || '').trim() || null
    address = (address || '').trim() || null
    if (!name || !email || !password) return res.status(400).json({ error: 'Missing fields' })
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return res.status(400).json({ error: 'Invalid email' })
    if (password.length < 6) return res.status(400).json({ error: 'Password too short' })
    const hash = await bcrypt.hash(password, 10)
    const { rows } = await pool.query(
      'INSERT INTO users (name, email, phone, address, password_hash, role) VALUES ($1,$2,$3,$4,$5,$6) RETURNING id,name,email,phone,address,role,created_at',
      [name, email, phone, address, hash, role]
    )
    const user = rows[0]
    const token = generateToken(user)
    res.status(201).json({ user, token })
  } catch (e) {
    if (e && e.code === '23505') return res.status(409).json({ error: 'Email already exists' })
    console.error(e)
    res.status(500).json({ error: 'Server error' })
  }
})

app.post('/api/auth/login', async (req, res) => {
  try {
    let { email, password } = req.body || {}
    email = (email || '').trim().toLowerCase()
    password = (password || '').trim()
    if (!email || !password) return res.status(400).json({ error: 'Missing fields' })
    const { rows } = await pool.query('SELECT * FROM users WHERE email=$1', [email])
    const user = rows[0]
    if (!user) return res.status(401).json({ error: 'Invalid credentials' })
    const ok = await bcrypt.compare(password, user.password_hash)
    if (!ok) return res.status(401).json({ error: 'Invalid credentials' })
    const token = generateToken(user)
    res.json({ user: { id: user.id, name: user.name, email: user.email, role: user.role, phone: user.phone, address: user.address }, token })
  } catch (e) {
    console.error(e)
    res.status(500).json({ error: 'Server error' })
  }
})

app.get('/api/auth/me', async (req, res) => {
  try {
    const auth = req.headers.authorization || ''
    const token = auth.startsWith('Bearer ') ? auth.slice(7) : null
    if (!token) return res.status(401).json({ error: 'Missing token' })
    const payload = jwt.verify(token, JWT_SECRET)
    const { rows } = await pool.query('SELECT id,name,email,role,phone,address,created_at FROM users WHERE id=$1', [payload.sub])
    const me = rows[0]
    if (!me) return res.status(404).json({ error: 'User not found' })
    res.json({ user: me })
  } catch (e) {
    res.status(401).json({ error: 'Invalid token' })
  }
})

initDb()
  .then(() => {
    app.listen(PORT, () => console.log(`Auth service listening on ${PORT}`))
  })
  .catch(err => {
    console.error('Failed to initialize DB', err)
    process.exit(1)
  })
