const express = require('express')
const router = express.Router()
const validateToken = require('./middleware/validateToken')
const { createBooking, getUsersBookings } = require('./booking.controller')

// All routes are protected
router.post('/', validateToken, createBooking)
router.get('/user', validateToken, getUsersBookings)

module.exports = router
