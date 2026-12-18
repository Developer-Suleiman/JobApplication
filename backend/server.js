require('dotenv').config();
const express = require('express');
const pool = require('./config/db');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const cors = require('cors');

const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
    console.error('JWT_SECRET is missing. Copy backend/.env.example to backend/.env and set it.');
    process.exit(1);
}

const PORT = Number(process.env.PORT) || 5000;

// True when the value is a string with something other than spaces in it
const isFilled = (value) => typeof value === 'string' && value.trim() !== '';



const app = express();


app.use(cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173'
}));

app.use(express.json());

// Users middleware for authentication can be added here if needed
function authenticateToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({
            error: "Access token required"
        });
    }

    try {
        const decoded = jwt.verify(token, JWT_SECRET);

        if (!decoded.userId) {
            return res.status(403).json({
                error: "User access required"
            });
        }

        req.user = decoded;
        next();
    } catch (error) {
        return res.status(401).json({
            error: "Invalid or expired token"
        });
    }
}


//companies middleware for authentication
function authenticateCompanyToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({
            error: "Company access token required"
        });
    }

    try {
        const decoded = jwt.verify(token, JWT_SECRET);

        if (decoded.role !== 'company' || !decoded.companyId) {
            return res.status(403).json({
                error: "Company access required"
            });
        }

        req.company = decoded;
        next();

    } catch (error) {
        return res.status(401).json({
            error: "Invalid or expired company token"
        });
    }
}



app.get('/jobs', async (req, res) => {

    try {

        const result = await pool.query(`
            SELECT
                jobs.jobId,
                jobs.companyId,
                jobs.jobTitle,
                jobs.description,
                jobs.applicationUrl,
                jobs.location,
                jobs.latitude,
                jobs.longitude,
                jobs.postedAt,
                companies.name
            FROM jobs
            INNER JOIN companies
                ON jobs.companyId = companies.companyId
        `);

        res.json(result);

    } catch (error) {

        console.log(error);

        res.status(500).json({
            error: 'Unable to fetch jobs'
        });

    }

});


// Get job by ID
app.get('/jobs/:jobId', async (req, res) => {
    const jobId = Number(req.params.jobId);

    if (!Number.isInteger(jobId) || jobId <= 0) {
        return res.status(400).json({
            error: "Invalid job ID"
        });
    }

    try {
        const result = await pool.query(`
            SELECT
                jobs.jobId,
                jobs.companyId,
                jobs.jobTitle,
                jobs.description,
                jobs.applicationUrl,
                jobs.location,
                jobs.latitude,
                jobs.longitude,
                jobs.postedAt,
                companies.name
            FROM jobs
            INNER JOIN companies
                ON jobs.companyId = companies.companyId
            WHERE jobs.jobId = ?
        `, [jobId]);

        if (result.length === 0) {
            return res.status(404).json({
                error: "Job not found"
            });
        }

        res.json(result[0]);

    } catch (error) {
        console.error("Error fetching job:", error);

        res.status(500).json({
            error: "Unable to fetch job"
        });
    }
});



app.post('/jobs', authenticateCompanyToken, async (req, res) => {

    const {
        jobTitle,
        description,
        applicationUrl,
        location,
        latitude,
        longitude
    } = req.body;

  if (
    !isFilled(jobTitle) ||
    !isFilled(description) ||
    !isFilled(applicationUrl) ||
    !isFilled(location) ||
    typeof latitude !== "number" ||
    typeof longitude !== "number"
) {
    return res.status(400).json({
        error: "All fields are required and must be valid"
    });
}

if (latitude < -90 || latitude > 90) {
    return res.status(400).json({
        error: "Invalid latitude"
    });
}

if (longitude < -180 || longitude > 180) {
    return res.status(400).json({
        error: "Invalid longitude"
    });
}

  

    try {
        const result = await pool.query(
            `INSERT INTO jobs (
                jobTitle,
                companyId,
                description,
                applicationUrl,
                location,
                latitude,
                longitude,
                postedAt
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, NOW())`,
            [
                jobTitle,
                req.company.companyId,
                description,
                applicationUrl,
                location,
                latitude,
                longitude
            ]
        );

        res.status(201).json({
            message: 'Job created successfully',
            jobId: Number(result.insertId)
        });

    } catch (error) {
        console.log(error);
        res.status(500).json({
            
            error: 'Unable to create job'
        });
    }
});



//post endpoint for saving jobs
app.post('/saved-jobs', authenticateToken, async (req, res) => {

    const { jobId } = req.body || {};

    const userId = req.user.userId;

    if (!Number.isInteger(jobId) || jobId <= 0) {
        return res.status(400).json({
            error: "Invalid jobId"
        });
    }
    try {
        await pool.query(
            `INSERT INTO saved_jobs (userId, jobId)
             VALUES (?, ?)`,
            [userId, jobId]
        );

        res.status(201).json({
            message: "Job saved successfully"
        });

    } catch (error) {

    console.log(error);

    if (error.code === "ER_DUP_ENTRY") {
        return res.status(409).json({
            error: "Job already saved"
        });
    }

    res.status(500).json({
        error: "Unable to save job"
    });

}

});


//get endpoint for retrieving saved jobs
app.get('/saved-jobs', authenticateToken, async (req, res) => {

    const userId = req.user.userId;

    try {

        const result = await pool.query(`
            SELECT
                jobs.jobId,
                jobs.jobTitle,
                jobs.description,
                jobs.applicationUrl,
                jobs.location,
                jobs.latitude,
                jobs.longitude,
                jobs.postedAt,
                companies.name
            FROM saved_jobs
            INNER JOIN jobs
                ON saved_jobs.jobId = jobs.jobId
            INNER JOIN companies
                ON jobs.companyId = companies.companyId
            WHERE saved_jobs.userId = ?
        `, [userId]);

        res.json(result);

    } catch (error) {

        console.log(error);

        res.status(500).json({
            error: "Unable to fetch saved jobs"
        });

    }

});

//delete endpoint for removing saved jobs
app.delete('/saved-jobs/:jobId', authenticateToken, async (req, res) => {

    const { jobId } = req.params;

    const userId = req.user.userId;

    try {

        const result = await pool.query(
            `DELETE FROM saved_jobs
             WHERE userId = ?
             AND jobId = ?`,
            [userId, Number(jobId)]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                error: "Saved job not found"
            });
        }

        res.json({
            message: "Job removed from saved jobs"
        });

    } catch (error) {

        console.log(error);

        res.status(500).json({
            error: "Unable to remove saved job"
        });

    }

});



//post application endpoint
app.post('/applications', authenticateToken, async (req, res) => {

    const { jobId } = req.body || {};

    const userId = req.user.userId;

    if (!Number.isInteger(jobId) || jobId <= 0) {
        return res.status(400).json({
            error: "Invalid jobId"
        });
    }

    try {
        const jobs = await pool.query(
        'SELECT jobId FROM jobs WHERE jobId = ?',
        [jobId]
);

if (jobs.length === 0) {
    return res.status(404).json({
        error: "Job not found"
    });
}

        await pool.query(
            
            `INSERT INTO applications (
                userId,
                jobId,
                appliedAt,
                status
            )
            VALUES (?, ?, NOW(), 'Applied')`,
            [userId, jobId]
        );

        res.status(201).json({
            message: "Application submitted successfully"
        });

    } catch (error) {

        console.log(error);

        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                error: "Already applied to this job"
            });
        }

        res.status(500).json({
            error: "Unable to submit application"
        });

    }

});


//GET endpoint for fetching user applications
app.get('/applications', authenticateToken, async (req, res) => {

    const userId = req.user.userId;

    try {

        const result = await pool.query(`
            SELECT
                applications.applicationId,
                applications.jobId,
                applications.appliedAt,
                applications.status,
                jobs.jobTitle,
                jobs.description,
                jobs.applicationUrl,
                jobs.location,
                companies.name
            FROM applications
            INNER JOIN jobs
                ON applications.jobId = jobs.jobId
            INNER JOIN companies
                ON jobs.companyId = companies.companyId
            WHERE applications.userId = ?
        `, [userId]);

        res.json(result);

    } catch (error) {

        console.log(error);

        res.status(500).json({
            error: "Unable to fetch applications"
        });

    }

});



//GET endpoint for a company's own jobs
app.get('/companies/jobs', authenticateCompanyToken, async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT
                jobs.jobId,
                jobs.jobTitle,
                jobs.description,
                jobs.applicationUrl,
                jobs.location,
                jobs.latitude,
                jobs.longitude,
                jobs.postedAt,
                (SELECT COUNT(*) FROM applications
                 WHERE applications.jobId = jobs.jobId) AS applicationCount
            FROM jobs
            WHERE jobs.companyId = ?
            ORDER BY jobs.postedAt DESC
        `, [req.company.companyId]);

        // COUNT() comes back as a BigInt, which JSON can't send
        res.json(result.map((job) => ({ ...job, applicationCount: Number(job.applicationCount) })));
    } catch (error) {
        console.log(error);
        res.status(500).json({ error: "Unable to fetch company jobs" });
    }
});

//GET endpoint for applications to a company's jobs
app.get('/companies/applications', authenticateCompanyToken, async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT
                applications.applicationId,
                applications.jobId,
                applications.appliedAt,
                applications.status,
                jobs.jobTitle,
                users.firstName,
                users.lastName,
                users.email
            FROM applications
            INNER JOIN jobs
                ON applications.jobId = jobs.jobId
            INNER JOIN users
                ON applications.userId = users.userId
            WHERE jobs.companyId = ?
            ORDER BY applications.appliedAt DESC
        `, [req.company.companyId]);

        res.json(result);
    } catch (error) {
        console.log(error);
        res.status(500).json({ error: "Unable to fetch applications" });
    }
});

//UPDATE endpoint for updating application status
app.put('/applications/:applicationId/status', authenticateCompanyToken, async (req, res) => {

    const { applicationId } = req.params;
    const { status } = req.body;

    const companyId = req.company.companyId;

    const validStatuses = [
        "Applied",
        "Review",
        "Invite",
        "Interview",
        "Accepted",
        "Rejected"
    ];

    if (!validStatuses.includes(status)) {
        return res.status(400).json({
            error: "Invalid application status"
        });
    }

    try {

        const result = await pool.query(
            `UPDATE applications
             JOIN jobs
                 ON applications.jobId = jobs.jobId
             SET applications.status = ?
             WHERE applications.applicationId = ?
             AND jobs.companyId = ?`,
            [status, Number(applicationId), companyId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                error: "Application not found or not owned by company"
            });
        }

        res.json({
            message: "Application status updated successfully"
        });

    } catch (error) {

        console.log(error);

        res.status(500).json({
            error: "Unable to update application status"
        });

    }

});


//update endpoint for the company to update job details
app.put('/jobs/:jobId', authenticateCompanyToken, async (req, res) => {

    const { jobId } = req.params;

    const {
        jobTitle,
        description,
        applicationUrl,
        location,
        latitude,
        longitude
    } = req.body;

    const companyId = req.company.companyId;

    if (
        !isFilled(jobTitle) ||
        !isFilled(description) ||
        !isFilled(applicationUrl) ||
        !isFilled(location) ||
        typeof latitude !== "number" ||
        typeof longitude !== "number"
    ) {
        return res.status(400).json({
            error: "All fields are required and must be valid"
        });
    }

    if (latitude < -90 || latitude > 90) {
        return res.status(400).json({
            error: "Invalid latitude"
        });
    }

    if (longitude < -180 || longitude > 180) {
        return res.status(400).json({
            error: "Invalid longitude"
        });
    }

    try {

        const result = await pool.query(
            `UPDATE jobs
             SET jobTitle = ?,
                 description = ?,
                 applicationUrl = ?,
                 location = ?,
                 latitude = ?,
                 longitude = ?
             WHERE jobId = ?
             AND companyId = ?`,
            [
                jobTitle,
                description,
                applicationUrl,
                location,
                latitude,
                longitude,
                Number(jobId),
                companyId
            ]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                error: "Job not found or not owned by company"
            });
        }

        res.json({
            message: "Job updated successfully"
        });

    } catch (error) {

        console.log(error);

        res.status(500).json({
            error: "Unable to update job"
        });

    }

});


//delete endpoint for the company to delete a job
app.delete('/jobs/:jobId', authenticateCompanyToken, async (req, res) => {

    const { jobId } = req.params;

    const companyId = req.company.companyId;

    try {

        const result = await pool.query(
            `DELETE FROM jobs
             WHERE jobId = ?
             AND companyId = ?`,
            [Number(jobId), companyId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                error: "Job not found or not owned by company"
            });
        }

        res.status(200).json({
            message: "Job deleted successfully"
        });

    } catch (error) {
    console.log(error);

    if (error.code === "ER_ROW_IS_REFERENCED_2") {
        return res.status(409).json({
            error: "This job has applications, so it can't be deleted. You can still edit it."
        });
    }

    res.status(500).json({
        error: "Unable to delete job"
    });

}
});


//registration endpoint for the users
app.post('/register', async (req, res) => {

    const {
        firstName,
        lastName,
        email,
        password
    } = req.body || {};

    if (
        !isFilled(firstName) ||
        !isFilled(lastName) ||
        !isFilled(email) ||
        !isFilled(password)
    ) {
        return res.status(400).json({
            error: "All fields are required"
        });
    }

    if (password.length < 6) {
        return res.status(400).json({
            error: "Password must be at least 6 characters"
        });
    }

    try {
        const hashedPassword = await bcrypt.hash(password, 10);

        const result = await pool.query(
            `INSERT INTO users (
                firstName,
                lastName,
                email,
                hashedPassword
            )
            VALUES (?, ?, ?, ?)`,
            [firstName.trim(), lastName.trim(), email.trim().toLowerCase(), hashedPassword]
        );

        res.status(201).json({
            message: "User registered successfully",
            userId: Number(result.insertId)
        });

    } catch (error) {

        console.log(error);

        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                error: "Email already registered"
            });
        }

        res.status(500).json({
            error: "Unable to register user"
        });

    }

});

//login endpoint for the users
app.post('/login', async (req, res) => {

    const {
        email,
        password
    } = req.body;
    if (!email || !password) {
        return res.status(400).json({
            error: "Email and password are required"
        });
    }

    try {
        const result = await pool.query(
            `SELECT * FROM users WHERE email = ?`,
            [String(email).trim().toLowerCase()]
        );

        const user = result[0];

        if (!user) {
            return res.status(401).json({
                error: "Invalid email or password"
            });
        }

        const isPasswordValid = await bcrypt.compare(password, user.hashedPassword);

        if (!isPasswordValid) {
            return res.status(401).json({
                error: "Invalid email or password"
            });
        }

        const token = jwt.sign(
            { userId: Number(user.userId), role: 'user' },
            JWT_SECRET,
            { expiresIn: '1h' }
        );

        res.status(200).json({
            message: "Login successful",
            userId: Number(user.userId),
            token: token
        });

    } catch (error) {
        console.log(error);
        res.status(500).json({
            error: "Unable to login"
        });
    }
});



//post endpoint Company registration
app.post('/companies/register', async (req, res) => {

    const {
        name,
        email,
        password,
        websiteUrl,
        description
    } = req.body || {};

    if (
        typeof name !== 'string' ||
        typeof email !== 'string' ||
        typeof password !== 'string' ||
        !name.trim() ||
        !email.trim() ||
        !password
    ) {
        return res.status(400).json({
            error: "Name, email and password are required"
        });
    }

    try {
        const hashedPassword = await bcrypt.hash(password, 10);

        const result = await pool.query(
            `INSERT INTO companies (
                name,
                email,
                hashedPassword,
                websiteUrl,
                description
            )
            VALUES (?, ?, ?, ?, ?)`,
            [
                name.trim(),
                email.trim().toLowerCase(),
                hashedPassword,
                websiteUrl || null,
                description || null
            ]
        );

        res.status(201).json({
            message: "Company registered successfully",
            companyId: Number(result.insertId)
        });

    } catch (error) {
        console.log(error);

        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                error: "Email already registered"
            });
        }

        res.status(500).json({
            error: "Unable to register company"
        });
    }
});


// company login endpoint 
app.post('/companies/login', async (req, res) => {
    const { email, password } = req.body || {};

    if (!email || !password) {
        return res.status(400).json({
            error: "Email and password are required"
        });
    }

    try {
        const result = await pool.query(
            `SELECT * FROM companies WHERE email = ?`,
            [String(email).trim().toLowerCase()]
        );

        const company = result[0];

        if (!company) {
            return res.status(401).json({
                error: "Invalid email or password"
            });
        }

        const isPasswordValid = await bcrypt.compare(
            password,
            company.hashedPassword
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                error: "Invalid email or password"
            });
        }

        const token = jwt.sign(
            {
                companyId: Number(company.companyId),
                role: 'company'
            },
            JWT_SECRET,
            { expiresIn: '1h' }
        );

        res.status(200).json({
            message: "Company login successful",
            companyId: Number(company.companyId),
            token: token
        });

    } catch (error) {
        console.log(error);

        res.status(500).json({
            error: "Unable to log in company"
        });
    }
});





app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
}); 