require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');
const CandidateProfile = require('./models/CandidateProfile');
const Company = require('./models/Company');
const Job = require('./models/Job');
const Application = require('./models/Application');
const Notification = require('./models/Notification');

const seedData = async () => {
  try {
    await connectDB();

    await Promise.all([
      User.deleteMany(),
      CandidateProfile.deleteMany(),
      Company.deleteMany(),
      Job.deleteMany(),
      Application.deleteMany(),
      Notification.deleteMany(),
    ]);

    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@interndesk.in',
      password: 'password123',
      role: 'admin',
    });

    const recruiter1 = await User.create({
      name: 'Priya Nair',
      email: 'priya@finledger.in',
      password: 'password123',
      role: 'recruiter',
    });

    const recruiter2 = await User.create({
      name: 'Kunal Mehta',
      email: 'kunal@gridworks.in',
      password: 'password123',
      role: 'recruiter',
    });

    const candidate1 = await User.create({
      name: 'Rohan Verma',
      email: 'rohan@student.edu',
      password: 'password123',
      role: 'candidate',
    });

    const candidate2 = await User.create({
      name: 'Ananya Sharma',
      email: 'ananya@student.edu',
      password: 'password123',
      role: 'candidate',
    });

    await CandidateProfile.create([
      {
        userId: candidate1._id,
        phone: '9876543210',
        location: 'Delhi NCR',
        bio: '2nd-year B.Tech CSE student interested in backend systems and databases.',
        education: 'B.Tech Computer Science (2025 - 2029)',
        experience: 'Built a courier routing app in Python and REST APIs with Express.',
        skills: ['Node.js', 'Express', 'MongoDB', 'Python', 'React'],
        githubUrl: 'https://github.com/rohanverma-dev',
        linkedinUrl: 'https://linkedin.com/in/rohanverma-dev',
      },
      {
        userId: candidate2._id,
        phone: '9811223344',
        location: 'Bengaluru',
        bio: 'Frontend developer focused on clean React interfaces and Tailwind CSS.',
        education: 'B.Tech Information Technology (2024 - 2028)',
        experience: 'College coding club web lead.',
        skills: ['React', 'JavaScript', 'Tailwind CSS', 'Figma', 'Git'],
        githubUrl: 'https://github.com/ananyasharma',
      },
    ]);

    const company1 = await Company.create({
      ownerId: recruiter1._id,
      name: 'FinLedger Tech',
      description: 'B2B invoicing and GST reconciliation software for Indian SMBs.',
      industry: 'FinTech',
      location: 'Gurgaon, Haryana',
      website: 'https://finledger.in',
      verificationStatus: 'verified',
    });

    const company2 = await Company.create({
      ownerId: recruiter2._id,
      name: 'GridWorks Labs',
      description: 'Building telemetry dashboards and edge tooling for energy fleets.',
      industry: 'CleanTech / IoT',
      location: 'Bengaluru, Karnataka',
      website: 'https://gridworks.in',
      verificationStatus: 'verified',
    });

    const nextMonth = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

    const jobs = await Job.create([
      {
        companyId: company1._id,
        postedBy: recruiter1._id,
        title: 'Backend Developer Intern (Node.js)',
        description:
          'Work with our core API team to build endpoints, write MongoDB aggregations, and improve webhook reliability.',
        type: 'Internship',
        workMode: 'Hybrid',
        location: 'Gurgaon',
        compensation: '₹18,000 / month',
        experienceLevel: 'Fresher / Student',
        eligibility: '2nd or 3rd year B.Tech/BCA students',
        skills: ['Node.js', 'Express', 'MongoDB', 'REST API'],
        deadline: nextMonth,
      },
      {
        companyId: company1._id,
        postedBy: recruiter1._id,
        title: 'Frontend React Intern',
        description:
          'Build responsive dashboard tables, invoice previews, and form validations using React and Tailwind CSS.',
        type: 'Internship',
        workMode: 'Remote',
        location: 'Remote',
        compensation: '₹15,000 / month',
        experienceLevel: 'Fresher / Student',
        eligibility: 'Strong React basics and at least 1 deployed project',
        skills: ['React', 'JavaScript', 'Tailwind CSS'],
        deadline: nextMonth,
      },
      {
        companyId: company2._id,
        postedBy: recruiter2._id,
        title: 'Junior Full-Stack Engineer',
        description:
          'Own features end-to-end across our telemetry portal (MERN stack) and internal admin tools.',
        type: 'Full-time',
        workMode: 'On-site',
        location: 'Bengaluru',
        compensation: '₹7.5 LPA',
        experienceLevel: '0 - 1 years',
        eligibility: 'Final year students or recent graduates',
        skills: ['React', 'Node.js', 'MongoDB', 'Git'],
        deadline: nextMonth,
      },
      {
        companyId: company2._id,
        postedBy: recruiter2._id,
        title: 'Python & Data Tooling Intern',
        description:
          'Write clean Python scripts to validate sensor logs, automate CSV exports, and support QA benchmarks.',
        type: 'Internship',
        workMode: 'Remote',
        location: 'Remote',
        compensation: '₹20,000 / month',
        experienceLevel: 'Fresher / Student',
        eligibility: 'Comfortable with Python data structures and APIs',
        skills: ['Python', 'SQL', 'Linux'],
        deadline: nextMonth,
      },
      {
        companyId: company1._id,
        postedBy: recruiter1._id,
        title: 'QA & API Testing Intern',
        description:
          'Test REST endpoints using Postman, report edge cases, and maintain regression checklists before releases.',
        type: 'Part-time',
        workMode: 'Remote',
        location: 'Remote',
        compensation: '₹10,000 / month',
        experienceLevel: 'Fresher / Student',
        eligibility: 'Good eye for detail and basic HTTP knowledge',
        skills: ['Postman', 'REST API', 'JavaScript'],
        deadline: nextMonth,
      },
    ]);

    await Application.create({
      jobId: jobs[0]._id,
      candidateId: candidate1._id,
      coverLetter: 'I have built Express + MongoDB backends and would love to contribute to FinLedger.',
      status: 'Shortlisted',
    });

    await Notification.create({
      userId: candidate1._id,
      message: `Your application for "${jobs[0].title}" was updated to Shortlisted.`,
    });

    console.log('Seed complete.');
    console.log('Demo accounts (password for all: password123):');
    console.log(`- Admin:     ${admin.email}`);
    console.log(`- Recruiter: ${recruiter1.email}`);
    console.log(`- Candidate: ${candidate1.email}`);
    process.exit(0);
  } catch (err) {
    console.error('Seed failed:', err);
    process.exit(1);
  }
};

seedData();