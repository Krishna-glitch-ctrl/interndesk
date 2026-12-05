const Job = require('../models/Job');
const Company = require('../models/Company');
const Application = require('../models/Application');

exports.getJobs = async (req, res) => {
  try {
    const { keyword, type, workMode, location, skill } = req.query;
    const filter = { status: 'open' };

    if (keyword) {
      filter.$or = [
        { title: { $regex: keyword, $options: 'i' } },
        { description: { $regex: keyword, $options: 'i' } },
      ];
    }
    if (type && type !== 'All') filter.type = type;
    if (workMode && workMode !== 'All') filter.workMode = workMode;
    if (location) filter.location = { $regex: location, $options: 'i' };
    if (skill) filter.skills = { $regex: skill, $options: 'i' };

    const jobs = await Job.find(filter)
      .populate('companyId', 'name location industry verificationStatus')
      .sort({ createdAt: -1 });

    res.json(jobs);
  } catch (err) {
    res.status(500).json({ message: 'Failed to load jobs' });
  }
};

exports.getJobById = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id).populate(
      'companyId',
      'name description industry location website verificationStatus'
    );
    if (!job) return res.status(404).json({ message: 'Job not found' });
    res.json(job);
  } catch (err) {
    res.status(404).json({ message: 'Invalid job ID' });
  }
};

exports.getMyJobs = async (req, res) => {
  try {
    const jobs = await Job.find({ postedBy: req.user._id })
      .populate('companyId', 'name')
      .sort({ createdAt: -1 });

    
    const jobsWithCounts = await Promise.all(
      jobs.map(async (job) => {
        const count = await Application.countDocuments({ jobId: job._id });
        return { ...job.toObject(), applicantCount: count };
      })
    );

    res.json(jobsWithCounts);
  } catch (err) {
    res.status(500).json({ message: 'Failed to load your posted jobs' });
  }
};

exports.createJob = async (req, res) => {
  try {
    const company = await Company.findOne({ ownerId: req.user._id });
    if (!company) {
      return res.status(400).json({ message: 'Please create your company profile before posting a job' });
    }

    const {
      title,
      description,
      type,
      workMode,
      location,
      compensation,
      experienceLevel,
      eligibility,
      skills,
      deadline,
    } = req.body;

    if (!title || !description || !location || !compensation || !deadline) {
      return res.status(400).json({ message: 'Please fill in all required fields' });
    }

    const parsedSkills = Array.isArray(skills)
      ? skills
      : typeof skills === 'string'
      ? skills.split(',').map((s) => s.trim()).filter(Boolean)
      : [];

    const job = await Job.create({
      companyId: company._id,
      postedBy: req.user._id,
      title,
      description,
      type,
      workMode,
      location,
      compensation,
      experienceLevel,
      eligibility,
      skills: parsedSkills,
      deadline,
    });

    res.status(201).json(job);
  } catch (err) {
    res.status(500).json({ message: 'Failed to create job', error: err.message });
  }
};

exports.updateJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: 'Job not found' });

    if (job.postedBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not allowed to edit this job' });
    }

    const updates = { ...req.body };
    if (typeof updates.skills === 'string') {
      updates.skills = updates.skills.split(',').map((s) => s.trim()).filter(Boolean);
    }

    const updated = await Job.findByIdAndUpdate(req.params.id, updates, { new: true });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: 'Failed to update job' });
  }
};

exports.deleteJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: 'Job not found' });

    if (job.postedBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not allowed to delete this job' });
    }

    await Application.deleteMany({ jobId: job._id });
    await job.deleteOne();
    res.json({ message: 'Job deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete job' });
  }
};

exports.reportJob = async (req, res) => {
  try {
    const job = await Job.findByIdAndUpdate(
      req.params.id,
      { $inc: { reportedCount: 1 } },
      { new: true }
    );
    if (!job) return res.status(404).json({ message: 'Job not found' });
    res.json({ message: 'Job reported to admin for review' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to report job' });
  }
};