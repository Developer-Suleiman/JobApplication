
import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { getJobs } from "../services/api";
import {
    Search,
    MapPin,
    Building2,
    BriefcaseBusiness,
    RefreshCw
} from "lucide-react";

function JobsPage() {

    // Store all jobs returned by the backend
    const [jobs, setJobs] = useState([]);

    // Store the search input
    const [search, setSearch] = useState("");

    // Store loading status
    const [loading, setLoading] = useState(true);

    // Store errors
    const [error, setError] = useState("");

    // Fetch jobs when the component loads
    useEffect(() => {

        const fetchJobs = async () => {

            try {
                setLoading(true);
                setError("");

                const data = await getJobs();

                setJobs(data);

            } catch (err) {

                console.error("Error fetching jobs:", err);

                setError(
                    err.response?.data?.error ||
                    "Unable to load jobs. Please try again."
                );

            } finally {
                setLoading(false);
            }
        };

        fetchJobs();

    }, []);

    // Filter jobs based on title, company or location
    const filteredJobs = jobs.filter((job) => {

        const searchTerm = search.toLowerCase();

        return (
            job.jobTitle?.toLowerCase().includes(searchTerm) ||
            job.name?.toLowerCase().includes(searchTerm) ||
            job.location?.toLowerCase().includes(searchTerm)
        );

    });

    return (

        <div className="jobs-page">

            <header className="jobs-header">

                <div>
                    <h1>Find your next opportunity</h1>

                    <p>
                        Discover opportunities and take
                        the next step in your career
                    </p>
                </div>

                <div className="jobs-count">
                    <BriefcaseBusiness size={20} />
                    {jobs.length} available
                </div>

            </header>

            <div className="search-container">

                <Search size={21} />

                <input
                    type="text"
                    placeholder="Search job title, company or location..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />

            </div>

            {loading && (

                <div className="status-message">
                    <RefreshCw className="spin" />
                    <p>Loading jobs...</p>
                </div>

            )}

            {!loading && error && (

                <div className="error-message">
                    {error}
                    <button onClick={() => window.location.reload()}>
                        Try again
                    </button>
                </div>

            )}

            {!loading && !error && (

                <section className="jobs-section">

                    <div className="section-heading">
                        <h2>Available jobs</h2>

                        <span>
                            {filteredJobs.length} jobs found
                        </span>
                    </div>

                    {filteredJobs.length === 0 ? (

                        <div className="empty-message">
                            <BriefcaseBusiness size={36} />

                            <h3>No jobs found</h3>

                            <p>
                                Try searching with a different keyword
                            </p>
                        </div>

                    ) : (

                        <div className="jobs-grid">

                            {filteredJobs.map((job) => (

                                <article
                                    className="job-card"
                                    key={job.jobId}
                                >

                                    <div className="job-card-top">

                                        <div className="company-icon">
                                            <Building2 size={24} />
                                        </div>

                                        <span className="job-label">
                                            Jobs
                                        </span>

                                    </div>

                                    <h3>{job.jobTitle}</h3>

                                    <p className="company-name">
                                        {job.name}
                                    </p>

                                    <div className="job-location">
                                        <MapPin size={16} />
                                        {job.location}
                                    </div>

                                    <p className="job-description">
                                        {job.description}
                                    </p>

                                    <div className="job-card-footer">

                                        <span>
                                            {job.postedAt
                                                ? new Date(job.postedAt)
                                                    .toLocaleDateString()
                                                : "Recently posted"}
                                        </span>

                                        <Link
                                            to={`/jobs/${job.jobId}`}
                                            className="view-job"
                                        >
                                            View details →
                                        </Link>

                                    </div>

                                </article>

                            ))}

                        </div>

                    )}

                </section>

            )}

        </div>

    );
}

export default JobsPage;
