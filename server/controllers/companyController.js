const Company = require('../models/Company');

exports.getMyCompany = async (req, res) => {
  try {
    const company = await Company.findOne({ ownerId: req.user._id });
    res.json(company || null);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch company profile' });
  }
};

exports.upsertCompany = async (req, res) => {
  try {
    const { name, description, industry, location, website, logoUrl } = req.body;

    if (!name) {
      return res.status(400).json({ message: 'Company name is required' });
    }

    const company = await Company.findOneAndUpdate(
      { ownerId: req.user._id },
      { name, description, industry, location, website, logoUrl },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );

    res.json(company);
  } catch (err) {
    res.status(500).json({ message: 'Failed to save company profile' });
  }
};

exports.getCompanyById = async (req, res) => {
  try {
    const company = await Company.findById(req.params.id);
    if (!company) return res.status(404).json({ message: 'Company not found' });
    res.json(company);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch company' });
  }
};