const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const { createBooking, getBookingsForHelper, getBookingsForUser, updateStatus } = require('./controllers/booking.controller');

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

app.post('/bookings', createBooking);
app.get('/bookings/user/:userId', getBookingsForUser);
app.get('/bookings/helper/:helperId', getBookingsForHelper);
app.patch('/bookings/:id', updateStatus);

const PORT = process.env.PORT || 5003;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/booking-service';

mongoose
  .connect(MONGO_URI)
  .then(() => app.listen(PORT, () => console.log(`Booking service on ${PORT}`)))
  .catch((error) => {
    console.error('Mongo connection failed', error);
    process.exit(1);
  });
