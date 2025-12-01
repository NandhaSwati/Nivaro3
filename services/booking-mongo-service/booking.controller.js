const Booking = require('./booking.model')

/** Create a booking
 * Expects: serviceId, serviceName, scheduleType ('immediate'|'scheduled'), optional scheduledTime
 */
async function createBooking(req, res) {
  try {
    const { serviceId, serviceName, scheduleType, scheduledTime, totalCost } = req.body
    const userId = req.userId

    if (!userId) return res.status(401).json({ error: 'Unauthenticated' })
    if (!serviceId || !serviceName || !scheduleType) {
      return res.status(400).json({ error: 'Missing required fields: serviceId, serviceName, scheduleType' })
    }

    if (!['immediate', 'scheduled'].includes(scheduleType)) {
      return res.status(400).json({ error: "Invalid scheduleType. Must be 'immediate' or 'scheduled'" })
    }

    if (scheduleType === 'immediate') {
      if (scheduledTime) {
        return res.status(400).json({ error: 'scheduledTime must be absent for immediate bookings' })
      }
    }

    let scheduledDate = null
    if (scheduleType === 'scheduled') {
      if (!scheduledTime) return res.status(400).json({ error: 'scheduledTime is required for scheduled bookings' })
      scheduledDate = new Date(scheduledTime)
      if (isNaN(scheduledDate.getTime())) return res.status(400).json({ error: 'Invalid scheduledTime' })
      if (scheduledDate.getTime() <= Date.now()) return res.status(400).json({ error: 'scheduledTime must be in the future' })
    }

    const booking = new Booking({
      userId,
      serviceId,
      serviceName,
      scheduleType,
      scheduledTime: scheduledDate,
      bookingStatus: 'Pending',
      totalCost: typeof totalCost === 'number' ? totalCost : 0
    })

    const saved = await booking.save()
    return res.status(201).json({ booking: saved })
  } catch (err) {
    console.error('createBooking error', err)
    return res.status(500).json({ error: 'Failed to create booking', details: err.message })
  }
}

/** Get all bookings for the authenticated user */
async function getUsersBookings(req, res) {
  try {
    const userId = req.userId
    if (!userId) return res.status(401).json({ error: 'Unauthenticated' })
    const bookings = await Booking.find({ userId }).sort({ createdAt: -1 }).lean()
    return res.status(200).json({ bookings })
  } catch (err) {
    console.error('getUsersBookings error', err)
    return res.status(500).json({ error: 'Failed to fetch bookings', details: err.message })
  }
}

module.exports = {
  createBooking,
  getUsersBookings
}
