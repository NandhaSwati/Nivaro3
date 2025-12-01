const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    passwordHash: { type: String, required: true },
    address: { type: String, required: true },
    role: { type: String, enum: ['user', 'helper'], default: 'user' },
    serviceType: { type: String }
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', UserSchema);
