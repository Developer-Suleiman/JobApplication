import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { BriefcaseBusiness, MapPin, Pencil, Plus, RefreshCw, Trash2, Users } from "lucide-react";
import {
    createJob,
    deleteJob,
    getCompanyApplications,
    getCompanyJobs,
    getErrorMessage,
    updateApplicationStatus,
    updateJob
} from "../services/api";
import JobForm from "../components/JobForm";
import StatusBadge from "../components/StatusBadge";
import { APPLICATION_STATUSES } from "../constants";

function CompanyDashboard() {

    const [tab, setTab] = useState("jobs");
    const [jobs, setJobs] = useState([]);
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // null = no form open, "new" = posting a job, or the job being edited
    const [editing, setEditing] = useState(null);

    const loadData = useCallback(async () => {
        try {
            const [jobsData, applicationsData] = await Promise.all([
                getCompanyJobs(),
                getCompanyApplications()
            ]);
            setJobs(jobsData);
            setApplications(applicationsData);
            setError("");
        } catch (err) {
            setError(getErrorMessage(err, "Unable to load your dashboard."));
        } finally {
            setLoading(false);
        }
    }, []);

    // Load the dashboard once when it opens. State is only set after the requests finish.
    useEffect(() => {
        // eslint-disable-next-line react/set-state-in-effect
        loadData();
    }, [loadData]);

    const handleSaveJob = async (jobData) => {
        try {
            if (editing === "new") {
                await createJob(jobData);
            } else {
                await updateJob(editing.jobId, jobData);
            }
        } catch (err) {
            // JobForm shows this message under the form
            throw new Error(getErrorMessage(err, "Unable to save the job."));
        }

        setEditing(null);
        await loadData();
    };

    const handleDeleteJob = async (job) => {
        if (!window.confirm(`Delete "${job.jobTitle}"? This can't be undone.`)) {
            return;
        }

        try {
            await deleteJob(job.jobId);
            setJobs((current) => current.filter((j) => j.jobId !== job.jobId));
        } catch (err) {
            setError(getErrorMessage(err, "Unable to delete the job."));
        }
    };

    const handleStatusChange = async (applicationId, status) => {
        const previous = applications;

        // Update the screen straight away, and undo it if the server says no
        setApplications((current) => current.map((a) => (
            a.applicationId === applicationId ? { ...a, status } : a
        )));

        try {
            await updateApplicationStatus(applicationId, status);
        } catch (err) {
            setApplications(previous);
            setError(getErrorMessage(err, "Unable to update the status."));
        }
    };

    return (
        <main className="jobs-page">

            <header className="jobs-header">
                <div>
                    <h1>Company dashboard</h1>
                    <p>Manage your job posts and the people who apply.</p>
                </div>
                {!editing && (
                    <button className="primary-button" onClick={() => setEditing("new")}>
                        <Plus size={18} />
                        Post a job
                    </button>
                )}
            </header>

            {editing && (
                <JobForm
                    key={editing === "new" ? "new" : editing.jobId}
                    initialJob={editing === "new" ? null : editing}
                    onSubmit={handleSaveJob}
                    onCancel={() => setEditing(null)}
                />
            )}

            {error && <div className="error-message">{error}</div>}

            <div className="tabs">
                <button className={tab === "jobs" ? "active" : ""} onClick={() => setTab("jobs")}>
                    <BriefcaseBusiness size={17} /> My jobs ({jobs.length})
                </button>
                <button className={tab === "applications" ? "active" : ""} onClick={() => setTab("applications")}>
                    <Users size={17} /> Applications ({applications.length})
                </button>
            </div>

            {loading && (
                <div className="status-message">
                    <RefreshCw className="spin" />
                    <p>Loading...</p>
                </div>
            )}

            {!loading && tab === "jobs" && (
                jobs.length === 0 ? (
                    <div className="empty-message">
                        <BriefcaseBusiness size={36} />
                        <h3>You haven't posted any jobs yet</h3>
                        <p>Press <strong>Post a job</strong> to add your first one.</p>
                    </div>
                ) : (
                    <div className="list">
                        {jobs.map((job) => (
                            <article className="list-row" key={job.jobId}>
                                <div>
                                    <Link to={`/jobs/${job.jobId}`} className="list-title">{job.jobTitle}</Link>
                                    <p className="list-meta">
                                        <MapPin size={14} /> {job.location} · posted{" "}
                                        {new Date(job.postedAt).toLocaleDateString()} ·{" "}
                                        {job.applicationCount} {job.applicationCount === 1 ? "applicant" : "applicants"}
                                    </p>
                                </div>
                                <div className="row-actions">
                                    <button className="icon-button" onClick={() => setEditing(job)}>
                                        <Pencil size={16} /> Edit
                                    </button>
                                    <button className="icon-button danger" onClick={() => handleDeleteJob(job)}>
                                        <Trash2 size={16} /> Delete
                                    </button>
                                </div>
                            </article>
                        ))}
                    </div>
                )
            )}

            {!loading && tab === "applications" && (
                applications.length === 0 ? (
                    <div className="empty-message">
                        <Users size={36} />
                        <h3>No applications yet</h3>
                        <p>When someone applies to one of your jobs, they'll show up here.</p>
                    </div>
                ) : (
                    <div className="list">
                        {applications.map((app) => (
                            <article className="list-row" key={app.applicationId}>
                                <div>
                                    <p className="list-title">{app.firstName} {app.lastName}</p>
                                    <p className="list-meta">
                                        <a href={`mailto:${app.email}`}>{app.email}</a> · {app.jobTitle} · applied{" "}
                                        {new Date(app.appliedAt).toLocaleDateString()}
                                    </p>
                                </div>
                                <div className="row-actions">
                                    <StatusBadge status={app.status} />
                                    <select
                                        value={app.status}
                                        onChange={(e) => handleStatusChange(app.applicationId, e.target.value)}
                                        aria-label={`Status for ${app.firstName} ${app.lastName}`}
                                    >
                                        {APPLICATION_STATUSES.map((status) => (
                                            <option key={status} value={status}>{status}</option>
                                        ))}
                                    </select>
                                </div>
                            </article>
                        ))}
                    </div>
                )
            )}

        </main>
    );
}

export default CompanyDashboard;
