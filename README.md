# InternDesk – Job & Internship Portal

A full-stack MERN web application connecting students/candidates with recruiters. Built with role-based access control, persistent MongoDB storage, resume PDF uploads, and real-time application status tracking.

## Tech Stack
- **Frontend:** React.js (Vite), React Router, Tailwind CSS, Axios, Lucide Icons, React Hot Toast
- **Backend:** Node.js, Express.js, JWT, bcryptjs, Multer
- **Database:** MongoDB Atlas with Mongoose

## Features
- **Authentication & Authorization:** JWT-based auth, bcrypt password hashing, and protected routes for `candidate`, `recruiter`, and `admin` roles.
- **Candidate:** Profile & skills management, PDF resume upload, job search & multi-filter (type, work mode, location, keyword), one-click apply with duplicate prevention, application status tracking, and notifications.
- **Recruiter:** Company profile setup, post/edit/close/delete jobs, applicant review with skills/links/resume view, and status updates (`Applied`, `Shortlisted`, `Interview`, `Rejected`).
- **Admin:** Platform stats overview, enable/disable user accounts, verify/reject companies, and moderate reported job listings.

## Database Models
- `User` (name, email, password hash, role, isActive)
- `CandidateProfile` (userId, education, experience, skills, resumeUrl, social links)
- `Company` (ownerId, name, description, industry, location, website, verificationStatus)
- `Job` (companyId, postedBy, title, description, type, workMode, location, compensation, skills, deadline, status, reportedCount)
- `Application` (jobId, candidateId, resumeSnapshot, coverLetter, status, recruiterNotes) — unique compound index on `(jobId, candidateId)`
- `Notification` (userId, message, readAt)

## Key API Endpoints
- `POST /api/auth/register` | `POST /api/auth/login` | `GET /api/auth/me`
- `GET /api/jobs` | `GET /api/jobs/:id` | `POST /api/jobs` | `PUT /api/jobs/:id` | `DELETE /api/jobs/:id`
- `GET /api/profile/me` | `PUT /api/profile/me` | `POST /api/profile/resume`
- `GET /api/companies/me` | `PUT /api/companies/me`
- `POST /api/applications` | `GET /api/applications/mine` | `GET /api/applications/job/:jobId` | `PATCH /api/applications/:id/status`
- `GET /api/admin/overview` | `GET /api/admin/users` | `GET /api/admin/companies` | `GET /api/admin/jobs`

## Local Setup
1. Clone the repository.
2. **Backend:**
   ```bash
   cd server
   npm install
   cp .env.example .env # fill in MONGO_URI, JWT_SECRET, CLIENT_URL, PORT
   node seed.js         # optional: populate demo data
   npm run dev
   ```

 **Frontend:**
   ```bash
   cd client
   npm install
   # create .env with VITE_API_URL=http://localhost:5001
   npm run dev
   ```

## Demo Accounts (Password: `password123`)
- **Admin:** `admin@interndesk.in`
- **Recruiter:** `priya@finledger.in`
- **Candidate:** `rohan@student.edu`