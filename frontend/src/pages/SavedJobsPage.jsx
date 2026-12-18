import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Bookmark, MapPin, RefreshCw, Trash2 } from "lucide-react";
import { getErrorMessage, getSavedJobs, removeSavedJob } from "../services/api";

function SavedJobsPage() {

    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        getSavedJobs()
            .then(setJobs)
            .catch((err) => setError(getErrorMessage(err, "Unable to load your saved jobs.")))
            .finally(() => setLoading(false));
    }, []);

    const handleRemove = async (jobId) => {
        try {
            await removeSavedJob(jobId);
            setJobs((current) => current.filter((job) => job.jobId !== jobId));
        } catch (err) {
            setError(getErrorMessage(err, "Unable to remove this job."));
        }
    };

    return (
        <main className="jobs-page">

            <header className="jobs-header">
                <div>
                    <h1>Saved jobs</h1>
                    <p>Jobs you've bookmarked to look at later.</p>
                </div>
            </header>

            {loading && (
                <div className="status-message">
                    <RefreshCw className="spin" />
                    <p>Loading saved jobs...</p>
                </div>
            )}

            {error && <div className="error-message">{error}</div>}

            {!loading && !error && jobs.length === 0 && (
                <div className="empty-message">
                    <Bookmark size={36} />
                    <h3>No saved jobs yet</h3>
                    <p>
                        Open a job and press <strong>Save job</strong> to keep it here.{" "}
                        <Link to="/jobs">Browse jobs</Link>
                    </p>
                </div>
            )}

            {jobs.length > 0 && (
                <div className="list">
                    {jobs.map((job) => (
                        <article className="list-row" key={job.jobId}>
                            <div>
                                <Link to={`/jobs/${job.jobId}`} className="list-title">{job.jobTitle}</Link>
                                <p className="list-meta">
                                    {job.name} · <MapPin size={14} /> {job.location}
                                </p>
                            </div>
                            <button className="icon-button" onClick={() => handleRemove(job.jobId)} aria-label={`Remove ${job.jobTitle}`}>
                                <Trash2 size={17} />
                                Remove
                            </button>
                        </article>
                    ))}
                </div>
            )}

        </main>
    );
}

export default SavedJobsPage;
