const Application = require('../models/Application');
const Job = require('../models/Job');
const CandidateProfile = require('../models/CandidateProfile');
const Notification = require('../models/Notification');

exports.applyToJob = async (req, res) => {
  try {
    const { jobId, coverLetter, resumeUrl } = req.body;

    const job = await Job.findById(jobId);
    if (!job || job.status !== 'open') {
      return res.status(400).json({ message: 'This job is no longer accepting applications' });
    }

    const alreadyApplied = await Application.findOne({
      jobId,
      candidateId: req.user._id,
    });
    if (alreadyApplied) {
      return res.status(400).json({ message: 'You have already applied to this job' });
    }

     
    const profile = await CandidateProfile.findOne({ userId: req.user._id });
    const resumeSnapshot = resumeUrl || profile?.resumeUrl || '';

    const application = await Application.create({
      jobId,
      candidateId: req.user._id,
      coverLetter: coverLetter || '',
      resumeSnapshot,
    });

    await Notification.create({
      userId: job.postedBy,
      message: `${req.user.name} applied for "${job.title}".`,
    });

    res.status(201).json(application);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ message: 'You have already applied to this job' });
    }
    res.status(500).json({ message: 'Failed to submit application' });
  }
};

exports.getMyApplications = async (req, res) => {
  try {
    const applications = await Application.find({ candidateId: req.user._id })
      .populate({
        path: 'jobId',
        select: 'title type workMode location compensation status',
        populate: { path: 'companyId', select: 'name' },
      })
      .sort({ createdAt: -1 });

    res.json(applications);
  } catch (err) {
    res.status(500).json({ message: 'Failed to load applications' });
  }
};

exports.getJobApplicants = async (req, res) => {
  try {
    const job = await Job.findById(req.params.jobId);
    if (!job) return res.status(404).json({ message: 'Job not found' });

    if (job.postedBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not allowed to view applicants for this job' });
    }

    const applications = await Application.find({ jobId: job._id })
      .populate('candidateId', 'name email')
      .sort({ createdAt: -1 });

    
    const enriched = await Promise.all(
      applications.map(async (app) => {
        const profile = await CandidateProfile.findOne({ userId: app.candidateId._id });
        return { ...app.toObject(), candidateProfile: profile };
      })
    );

    res.json({ job, applicants: enriched });
  } catch (err) {
    res.status(500).json({ message: 'Failed to load applicants' });
  }
};

exports.updateApplicationStatus = async (req, res) => {
  try {
    const { status, recruiterNotes } = req.body;
    const validStatuses = ['Applied', 'Shortlisted', 'Interview', 'Rejected'];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid status value' });
    }

    const application = await Application.findById(req.params.id).populate('jobId');
    if (!application) return res.status(404).json({ message: 'Application not found' });

    if (application.jobId.postedBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not allowed to update this application' });
    }

    application.status = status;
    if (recruiterNotes !== undefined) application.recruiterNotes = recruiterNotes;
    await application.save();

    await Notification.create({
      userId: application.candidateId,
      message: `Your application for "${application.jobId.title}" was updated to ${status}.`,
    });

    res.json(application);
  } catch (err) {
    res.status(500).json({ message: 'Failed to update status' });
  }
};