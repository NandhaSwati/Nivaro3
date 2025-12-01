const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const { register, login } = require('./controllers/auth.controller');

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

app.post('/auth/register', register);
app.post('/auth/login', login);

const PORT = process.env.PORT || 5001;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/auth-service';

mongoose
  .connect(MONGO_URI)
  .then(() => {
    app.listen(PORT, () => console.log(`Auth service listening on ${PORT}`));
  })
  .catch((error) => {
    console.error('Mongo connection failed', error);
    process.exit(1);
  });
