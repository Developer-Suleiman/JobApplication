import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import {
    ArrowLeft,
    MapPin,
    Building2,
    CalendarDays,
    ExternalLink,
    BriefcaseBusiness,
    Bookmark,
    BookmarkCheck,
    CircleCheck
} from "lucide-react";

import {
    applyToJob,
    getApplications,
    getErrorMessage,
    getJobById,
    getSavedJobs,
    removeSavedJob,
    saveJob
} from "../services/api";
import { useAuth } from "../context/AuthContext";

function JobDetailsPage() {

    const { jobId } = useParams();
    const { user } = useAuth();
    const isJobSeeker = user?.role === "user";

    const [isSaved, setIsSaved] = useState(false);
    const [application, setApplication] = useState(null);
    const [actionError, setActionError] = useState("");
    const [busy, setBusy] = useState(false);

    const [job, setJob] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {

        const fetchJob = async () => {
            try {
                setLoading(true);
                setError("");

                const data = await getJobById(jobId);

                setJob(data);

            } catch (err) {
                console.error(err);

                setError(
                    err.response?.data?.error ||
                    "Unable to load job details."
                );

            } finally {
                setLoading(false);
            }
        };

        fetchJob();

    }, [jobId]);

    // For logged-in job seekers, check whether this job is already saved or applied to
    useEffect(() => {

        if (!isJobSeeker) {
            return;
        }

        let cancelled = false;

        Promise.all([getSavedJobs(), getApplications()])
            .then(([saved, applications]) => {
                if (cancelled) return;
                setIsSaved(saved.some((s) => s.jobId === Number(jobId)));
                setApplication(applications.find((a) => a.jobId === Number(jobId)) || null);
            })
            .catch((err) => console.error(err));

        return () => {
            cancelled = true;
        };

    }, [jobId, isJobSeeker]);

    const toggleSave = async () => {
        setBusy(true);
        setActionError("");

        try {
            if (isSaved) {
                await removeSavedJob(jobId);
                setIsSaved(false);
            } else {
                await saveJob(jobId);
                setIsSaved(true);
            }
        } catch (err) {
            if (err.response?.status === 409) {
                setIsSaved(true);
            } else {
                setActionError(getErrorMessage(err));
            }
        } finally {
            setBusy(false);
        }
    };

    const markApplied = async () => {
        setBusy(true);
        setActionError("");

        try {
            await applyToJob(jobId);
            setApplication({ status: "Applied", appliedAt: new Date().toISOString() });
        } catch (err) {
            if (err.response?.status === 409) {
                setApplication({ status: "Applied" });
            } else {
                setActionError(getErrorMessage(err));
            }
        } finally {
            setBusy(false);
        }
    };

    if (loading) {
        return (
            <div className="details-status">
                Loading job details...
            </div>
        );
    }

    if (error) {
        return (
            <div className="details-status">
                <h2>{error}</h2>
                <Link to="/jobs">Back to jobs</Link>
            </div>
        );
    }

    if (!job) {
        return null;
    }

    return (

        <main className="details-page">

            <Link to="/jobs" className="back-link">
                <ArrowLeft size={18} />
                Back to opportunities
            </Link>

            <section className="details-header">

                <div className="details-company-icon">
                    <Building2 size={30} />
                </div>

                <div className="details-title">
                    <h1>{job.jobTitle}</h1>

                    <p>{job.name}</p>

                    <div className="details-meta">

                        <span>
                            <MapPin size={16} />
                            {job.location}
                        </span>

                        <span>
                            <CalendarDays size={16} />
                            {job.postedAt
                                ? new Date(job.postedAt)
                                    .toLocaleDateString()
                                : "Recently posted"}
                        </span>

                    </div>
                </div>

            </section>

            <div className="details-layout">

                <section className="description-card">

                    <h2>About this opportunity</h2>

                    <div className="full-description">
                        {job.description}
                    </div>

                </section>

                <aside className="application-card">

                    <BriefcaseBusiness size={25} />

                    <h2>Interested in this role?</h2>

                    <p>
                        Explore the application opportunity
                        provided by {job.name}.
                    </p>

                    <a
                        href={job.applicationUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="apply-button"
                    >
                        Apply for this job
                        <ExternalLink size={17} />
                    </a>

                    <p className="application-note">
                        You will be redirected to the
                        company's application page.
                    </p>

                    {isJobSeeker && (
                        <div className="job-actions">

                            {application ? (
                                <div className="applied-badge">
                                    <CircleCheck size={18} />
                                    Applied · status: {application.status}
                                </div>
                            ) : (
                                <button className="secondary-button" onClick={markApplied} disabled={busy}>
                                    <CircleCheck size={17} />
                                    I've applied, track it
                                </button>
                            )}

                            <button className="secondary-button" onClick={toggleSave} disabled={busy}>
                                {isSaved ? <BookmarkCheck size={17} /> : <Bookmark size={17} />}
                                {isSaved ? "Saved" : "Save job"}
                            </button>

                            {actionError && <div className="form-error">{actionError}</div>}
                        </div>
                    )}

                    {!user && (
                        <p className="application-note">
                            <Link to="/login">Log in</Link> to save this job and track your application.
                        </p>
                    )}

                </aside>

            </div>

        </main>
    );
}

export default JobDetailsPage;
