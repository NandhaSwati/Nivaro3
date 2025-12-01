require('dotenv').config()
const express = require('express')
const mongoose = require('mongoose')
const bookingRouter = require('./booking.router')

const app = express()
app.use(express.json())

// health
app.get('/health', (req, res) => res.json({ status: 'ok', service: 'booking-service-mongo' }))

// Mount bookings router
app.use('/bookings', bookingRouter)

const PORT = process.env.PORT || 4002
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/nivaro_bookings'

async function start() {
  try {
    console.log('Connecting to MongoDB...', MONGO_URI)
    await mongoose.connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
    console.log('Connected to MongoDB')
    app.listen(PORT, () => console.log(`Booking Service listening on :${PORT}`))
  } catch (err) {
    console.error('Failed to start server', err)
    process.exit(1)
  }
}

start()
