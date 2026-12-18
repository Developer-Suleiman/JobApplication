import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ClipboardList, MapPin, RefreshCw } from "lucide-react";
import { getApplications, getErrorMessage } from "../services/api";
import StatusBadge from "../components/StatusBadge";

function ApplicationsPage() {

    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        getApplications()
            .then((data) => setApplications(
                [...data].sort((a, b) => new Date(b.appliedAt) - new Date(a.appliedAt))
            ))
            .catch((err) => setError(getErrorMessage(err, "Unable to load your applications.")))
            .finally(() => setLoading(false));
    }, []);

    return (
        <main className="jobs-page">

            <header className="jobs-header">
                <div>
                    <h1>My applications</h1>
                    <p>Every job you've applied to and where it's at.</p>
                </div>
                <div className="jobs-count">
                    <ClipboardList size={20} />
                    {applications.length} total
                </div>
            </header>

            {loading && (
                <div className="status-message">
                    <RefreshCw className="spin" />
                    <p>Loading applications...</p>
                </div>
            )}

            {error && <div className="error-message">{error}</div>}

            {!loading && !error && applications.length === 0 && (
                <div className="empty-message">
                    <ClipboardList size={36} />
                    <h3>No applications yet</h3>
                    <p>
                        When you apply for a job, press <strong>I've applied</strong> on its page to track it here.{" "}
                        <Link to="/jobs">Browse jobs</Link>
                    </p>
                </div>
            )}

            {applications.length > 0 && (
                <div className="list">
                    {applications.map((app) => (
                        <article className="list-row" key={app.applicationId}>
                            <div>
                                <Link to={`/jobs/${app.jobId}`} className="list-title">{app.jobTitle}</Link>
                                <p className="list-meta">
                                    {app.name} · <MapPin size={14} /> {app.location} · applied{" "}
                                    {new Date(app.appliedAt).toLocaleDateString()}
                                </p>
                            </div>
                            <StatusBadge status={app.status} />
                        </article>
                    ))}
                </div>
            )}

        </main>
    );
}

export default ApplicationsPage;
