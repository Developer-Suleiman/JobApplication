# JobTrack - Job Application Tracker

A job board where companies post jobs and job seekers browse them, save the ones they like and keep track of every application.

## What it does

**Job seekers**
- Browse and search jobs by title, company or location
- Register and log in
- Save jobs and remove them again
- Mark a job as applied and follow the status of each application (Applied, Review, Invite, Interview, Accepted, Rejected)

**Companies**
- Register and log in with a separate company account
- Post, edit and delete their own jobs from a dashboard
- See who applied to each job and update the status of their application

## Tech

- **Frontend:** React, Vite, React Router, Axios, Lucide icons
- **Backend:** Node.js, Express 5, JWT authentication, bcrypt
- **Database:** MariaDB / MySQL

## Running it locally

You need Node.js 20 or newer and a MariaDB or MySQL server.

1. Create the database by running `backend/database/schema.sql`.
2. Copy `backend/.env.example` to `backend/.env` and fill in your values.
3. Copy `frontend/.env.example` to `frontend/.env`.
4. Install and start everything:
   ```
   npm install
   npm run install:all
   npm run dev
   ```
5. Open http://localhost:5173.

## API overview

| Method | Route | Who |
| --- | --- | --- |
| GET | `/jobs`, `/jobs/:jobId` | Anyone |
| POST | `/register`, `/login` | Job seekers |
| POST | `/companies/register`, `/companies/login` | Companies |
| GET, POST, DELETE | `/saved-jobs` | Logged-in job seeker |
| GET, POST | `/applications` | Logged-in job seeker |
| POST, PUT, DELETE | `/jobs` | Logged-in company (own jobs only) |
| GET | `/companies/jobs`, `/companies/applications` | Logged-in company |
| PUT | `/applications/:id/status` | Logged-in company (own jobs only) |

## Project structure

```
backend/
  server.js             Express API
  config/db.js          Database connection
  database/schema.sql   Tables
frontend/src/
  pages/                Jobs, job details, login, sign up, saved jobs, applications, company dashboard
  components/           Navbar, route guard, job form, status badge
  context/AuthContext   Keeps track of who is logged in
  services/api.js       All calls to the API
```
