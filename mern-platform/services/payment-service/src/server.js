const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const { initiatePayment, getPayment } = require('./controllers/payment.controller');

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

app.post('/payments', initiatePayment);
app.get('/payments/:id', getPayment);

const PORT = process.env.PORT || 5004;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/payment-service';

mongoose
  .connect(MONGO_URI)
  .then(() => app.listen(PORT, () => console.log(`Payment service on ${PORT}`)))
  .catch((error) => {
    console.error('Mongo connection failed', error);
    process.exit(1);
  });
