const CandidateProfile = require('../models/CandidateProfile');
const Notification = require('../models/Notification');

exports.getMyProfile = async (req, res) => {
  try {
    let profile = await CandidateProfile.findOne({ userId: req.user._id }).populate(
      'userId',
      'name email role'
    );

    if (!profile) {
      profile = await CandidateProfile.create({ userId: req.user._id });
    }

    res.json(profile);
  } catch (err) {
    res.status(500).json({ message: 'Failed to load profile' });
  }
};

exports.updateMyProfile = async (req, res) => {
  try {
    const {
      phone,
      location,
      bio,
      education,
      experience,
      skills,
      resumeUrl,
      githubUrl,
      linkedinUrl,
      portfolioUrl,
    } = req.body;

    const parsedSkills = Array.isArray(skills)
      ? skills
      : typeof skills === 'string'
      ? skills.split(',').map((s) => s.trim()).filter(Boolean)
      : [];

    const profile = await CandidateProfile.findOneAndUpdate(
      { userId: req.user._id },
      {
        phone,
        location,
        bio,
        education,
        experience,
        skills: parsedSkills,
        resumeUrl,
        githubUrl,
        linkedinUrl,
        portfolioUrl,
      },
      { new: true, upsert: true }
    );

    res.json(profile);
  } catch (err) {
    res.status(500).json({ message: 'Failed to update profile' });
  }
};

exports.uploadResumeFile = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Please select a PDF file to upload' });
    }

    const fileUrl = `/uploads/${req.file.filename}`;
    const profile = await CandidateProfile.findOneAndUpdate(
      { userId: req.user._id },
      { resumeUrl: fileUrl },
      { new: true, upsert: true }
    );

    res.json({ message: 'Resume uploaded', resumeUrl: fileUrl, profile });
  } catch (err) {
    res.status(500).json({ message: 'Resume upload failed' });
  }
};

exports.getNotifications = async (req, res) => {
  try {
    const items = await Notification.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(20);
    res.json(items);
  } catch (err) {
    res.status(500).json({ message: 'Failed to load notifications' });
  }
};

exports.markNotificationRead = async (req, res) => {
  try {
    await Notification.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { readAt: new Date() }
    );
    res.json({ message: 'Marked as read' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update notification' });
  }
};