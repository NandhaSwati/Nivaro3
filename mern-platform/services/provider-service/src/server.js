const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const { createProfile, getProvidersByService, updateRating } = require('./controllers/provider.controller');

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

app.post('/providers', createProfile);
app.get('/providers/service/:serviceType', getProvidersByService);
app.patch('/providers/:id', updateRating);

const PORT = process.env.PORT || 5002;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/provider-service';

mongoose
  .connect(MONGO_URI)
  .then(() => {
    app.listen(PORT, () => console.log(`Provider service on ${PORT}`));
  })
  .catch((error) => {
    console.error('Mongo connection failed', error);
    process.exit(1);
  });
