-- Database for the Job Application tracker (MariaDB / MySQL)
CREATE DATABASE IF NOT EXISTS job_tracker;
USE job_tracker;

CREATE TABLE IF NOT EXISTS users (
    userId INT AUTO_INCREMENT PRIMARY KEY,
    firstName VARCHAR(100) NOT NULL,
    lastName VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    hashedPassword VARCHAR(255) NOT NULL,
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS companies (
    companyId INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    hashedPassword VARCHAR(255) NOT NULL,
    websiteUrl VARCHAR(255),
    description TEXT,
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS jobs (
    jobId INT AUTO_INCREMENT PRIMARY KEY,
    companyId INT NOT NULL,
    jobTitle VARCHAR(150) NOT NULL,
    description TEXT NOT NULL,
    applicationUrl VARCHAR(255) NOT NULL,
    location VARCHAR(150) NOT NULL,
    latitude DECIMAL(9, 6) NOT NULL,
    longitude DECIMAL(9, 6) NOT NULL,
    postedAt DATETIME NOT NULL,
    FOREIGN KEY (companyId) REFERENCES companies(companyId) ON DELETE CASCADE
);

-- Saved jobs disappear with the job. A job with applications can't be deleted (the API returns 409).
CREATE TABLE IF NOT EXISTS saved_jobs (
    userId INT NOT NULL,
    jobId INT NOT NULL,
    savedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (userId, jobId),
    FOREIGN KEY (userId) REFERENCES users(userId) ON DELETE CASCADE,
    FOREIGN KEY (jobId) REFERENCES jobs(jobId) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS applications (
    applicationId INT AUTO_INCREMENT PRIMARY KEY,
    userId INT NOT NULL,
    jobId INT NOT NULL,
    appliedAt DATETIME NOT NULL,
    status ENUM('Applied', 'Review', 'Invite', 'Interview', 'Accepted', 'Rejected') NOT NULL DEFAULT 'Applied',
    UNIQUE KEY one_application_per_job (userId, jobId),
    FOREIGN KEY (userId) REFERENCES users(userId) ON DELETE CASCADE,
    FOREIGN KEY (jobId) REFERENCES jobs(jobId)
);
