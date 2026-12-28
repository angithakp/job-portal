# Job Portal

A full-stack job portal with candidate and recruiter roles, built with the MERN stack and TypeScript.

**Live demo:** https://job-portal-theta-lime.vercel.app

> The API runs on a free Render instance, so the first request after a quiet period can take up to a minute while it wakes up.

## Demo logins

| Role | Email | Password |
|---|---|---|
| Recruiter | demo.recruiter@example.com | Demo@2026 |
| Candidate | demo.candidate@example.com | Demo@2026 |

These accounts hold sample data only. Please don't upload personal information.

## Screenshots

| Home | Job details |
|---|---|
| ![Home](screenshots/home.png) | ![Job details](screenshots/job-details.png) |

| Kanban board | Analytics |
|---|---|
| ![Kanban](screenshots/kanban.png) | ![Analytics](screenshots/analytics.png) |

| My applications | Mobile |
|---|---|
| ![Applications](screenshots/applications.png) | ![Mobile home](screenshots/mobile-home.png) ![Mobile jobs](screenshots/mobile-jobs.png) |

## Features

**Candidates**
- Register and log in with JWT authentication
- Search jobs by keyword, location, type and experience, with pagination
- Build a profile (skills, education, experience) and upload a PDF resume
- Apply to jobs, bookmark jobs, and track application status

**Recruiters**
- Create a company profile
- Post, edit, close and delete jobs
- Review applicants on a drag-and-drop Kanban board (Applied, Shortlisted, Rejected, Hired)
- View resumes and cover letters
- Analytics dashboard with charts for applicants by status, by job and over time

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React, TypeScript, Vite, Tailwind CSS, React Router, Axios, Recharts |
| Backend | Node.js, Express, TypeScript |
| Database | MongoDB Atlas with Mongoose |
| Auth | JWT, bcrypt, role-based access control |
| Validation | Zod |
| File upload | Multer, Cloudinary |
| Deployment | Vercel (client), Render (API), MongoDB Atlas |

## Run locally

Requirements: Node.js 20+, a MongoDB Atlas database, a Cloudinary account.

    git clone https://github.com/angithakp/job-portal.git
    cd job-portal

    # API
    cd server
    cp .env.example .env     # then fill in the values
    npm install
    npm run dev

    # Client (new terminal)
    cd client
    cp .env.example .env
    npm install
    npm run dev

The client runs on http://localhost:5173 and the API on http://localhost:5000.

## API overview

| Area | Endpoints |
|---|---|
| Auth | `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me` |
| Jobs (public) | `GET /api/jobs`, `GET /api/jobs/:id` |
| Candidate | `GET/PUT /api/candidate/profile`, `POST /api/candidate/resume`, `GET /api/candidate/applications`, `GET /api/candidate/saved`, `POST /api/jobs/:id/apply`, `POST/DELETE /api/jobs/:id/save` |
| Recruiter | `POST/GET /api/recruiter/jobs`, `PUT/DELETE /api/recruiter/jobs/:id`, `GET /api/recruiter/jobs/:id/applicants`, `GET /api/recruiter/stats` |
| Company | `POST /api/company`, `GET/PUT /api/company/me` |
| Applications | `PATCH /api/applications/:id/status` |

## What I learned

- Designing role-based access control with JWT and middleware
- Ownership checks, so a recruiter can only manage their own jobs and applicants
- Validating requests with Zod on the server
- Uploading files with Multer and Cloudinary
- Building a drag-and-drop board with optimistic UI updates
- Aggregating data in MongoDB for charts