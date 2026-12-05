const User = require('../models/User');
const Company = require('../models/Company');
const Job = require('../models/Job');
const Application = require('../models/Application');

exports.getOverview = async (req, res) => {
  try {
    const [users, companies, jobs, applications] = await Promise.all([
      User.countDocuments(),
      Company.countDocuments(),
      Job.countDocuments(),
      Application.countDocuments(),
    ]);
    res.json({ users, companies, jobs, applications });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch stats' });
  }
};

exports.getUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: 'Failed to load users' });
  }
};

exports.toggleUserStatus = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (user.role === 'admin') {
      return res.status(400).json({ message: 'Cannot disable an admin account' });
    }

    user.isActive = !user.isActive;
    await user.save();
    res.json({ id: user._id, isActive: user.isActive });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update user' });
  }
};

exports.getCompanies = async (req, res) => {
  try {
    const companies = await Company.find()
      .populate('ownerId', 'name email')
      .sort({ createdAt: -1 });
    res.json(companies);
  } catch (err) {
    res.status(500).json({ message: 'Failed to load companies' });
  }
};

exports.updateCompanyVerification = async (req, res) => {
  try {
    const { verificationStatus } = req.body;
    const company = await Company.findByIdAndUpdate(
      req.params.id,
      { verificationStatus },
      { new: true }
    );
    if (!company) return res.status(404).json({ message: 'Company not found' });
    res.json(company);
  } catch (err) {
    res.status(500).json({ message: 'Failed to update company' });
  }
};

exports.getAllJobsAdmin = async (req, res) => {
  try {
    const jobs = await Job.find()
      .populate('companyId', 'name')
      .sort({ reportedCount: -1, createdAt: -1 });
    res.json(jobs);
  } catch (err) {
    res.status(500).json({ message: 'Failed to load jobs' });
  }
};