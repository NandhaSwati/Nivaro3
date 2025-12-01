const Booking = require('../models/booking.model');

exports.createBooking = async (req, res) => {
  try {
    const booking = await Booking.create(req.body);
    res.status(201).json({ booking });
  } catch (error) {
    console.error('Booking create failed', error);
    res.status(500).json({ message: 'Booking could not be created' });
  }
};

exports.getBookingsForUser = async (req, res) => {
  try {
    const bookings = await Booking.find({ userId: req.params.userId });
    res.json({ bookings });
  } catch (error) {
    res.status(500).json({ message: 'Unable to load bookings' });
  }
};

exports.getBookingsForHelper = async (req, res) => {
  try {
    const bookings = await Booking.find({ helperId: req.params.helperId });
    res.json({ bookings });
  } catch (error) {
    res.status(500).json({ message: 'Unable to load helper bookings' });
  }
};

exports.updateStatus = async (req, res) => {
  try {
    const booking = await Booking.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ booking });
  } catch (error) {
    res.status(500).json({ message: 'Unable to update booking' });
  }
};
