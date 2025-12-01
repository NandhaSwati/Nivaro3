const Payment = require('../models/payment.model');

exports.initiatePayment = async (req, res) => {
  try {
    const payment = await Payment.create(req.body);
    res.status(201).json({ payment });
  } catch (error) {
    console.error('Payment failed', error);
    res.status(500).json({ message: 'Unable to process payment' });
  }
};

exports.getPayment = async (req, res) => {
  try {
    const payment = await Payment.findById(req.params.id);
    if (!payment) {
      return res.status(404).json({ message: 'Payment not found' });
    }
    res.json({ payment });
  } catch (error) {
    res.status(500).json({ message: 'Unable to fetch payment' });
  }
};
