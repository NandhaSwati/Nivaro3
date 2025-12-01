const Provider = require('../models/provider.model');

exports.createProfile = async (req, res) => {
  try {
    const provider = await Provider.create(req.body);
    res.status(201).json({ provider });
  } catch (error) {
    console.error('Provider create failed', error);
    res.status(500).json({ message: 'Unable to create provider' });
  }
};

exports.getProvidersByService = async (req, res) => {
  try {
    const providers = await Provider.find({ serviceType: req.params.serviceType });
    res.json({ providers });
  } catch (error) {
    res.status(500).json({ message: 'Unable to fetch providers' });
  }
};

exports.updateRating = async (req, res) => {
  try {
    const provider = await Provider.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ provider });
  } catch (error) {
    res.status(500).json({ message: 'Unable to update provider' });
  }
};
