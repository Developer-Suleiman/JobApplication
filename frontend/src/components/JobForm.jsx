import { useState } from "react";

const blankJob = {
    jobTitle: "",
    location: "",
    latitude: "",
    longitude: "",
    applicationUrl: "",
    description: ""
};

// Form used both to post a new job and to edit an existing one
function JobForm({ initialJob, onSubmit, onCancel }) {

    const [form, setForm] = useState(() => (
        initialJob
            ? {
                jobTitle: initialJob.jobTitle,
                location: initialJob.location,
                latitude: String(initialJob.latitude),
                longitude: String(initialJob.longitude),
                applicationUrl: initialJob.applicationUrl,
                description: initialJob.description
            }
            : blankJob
    ));
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const updateField = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        const latitude = Number(form.latitude);
        const longitude = Number(form.longitude);

        if (form.latitude === "" || !Number.isFinite(latitude) || latitude < -90 || latitude > 90) {
            return setError("Latitude must be a number between -90 and 90.");
        }

        if (form.longitude === "" || !Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
            return setError("Longitude must be a number between -180 and 180.");
        }

        setSubmitting(true);

        try {
            await onSubmit({
                jobTitle: form.jobTitle.trim(),
                location: form.location.trim(),
                applicationUrl: form.applicationUrl.trim(),
                description: form.description.trim(),
                latitude,
                longitude
            });
        } catch (err) {
            setError(err.message);
            setSubmitting(false);
        }
    };

    return (
        <form className="job-form" onSubmit={handleSubmit}>

            <h2>{initialJob ? "Edit job" : "Post a new job"}</h2>

            <div className="form-row">
                <label>
                    Job title
                    <input name="jobTitle" value={form.jobTitle} onChange={updateField} required />
                </label>
                <label>
                    Location
                    <input name="location" value={form.location} onChange={updateField} placeholder="e.g. Dublin, Ireland" required />
                </label>
            </div>

            <div className="form-row">
                <label>
                    Latitude
                    <input name="latitude" type="number" step="any" value={form.latitude} onChange={updateField} placeholder="53.3498" required />
                </label>
                <label>
                    Longitude
                    <input name="longitude" type="number" step="any" value={form.longitude} onChange={updateField} placeholder="-6.2603" required />
                </label>
            </div>

            <label>
                Application link
                <input name="applicationUrl" type="url" value={form.applicationUrl} onChange={updateField} placeholder="https://" required />
            </label>

            <label>
                Description
                <textarea name="description" rows="6" value={form.description} onChange={updateField} required />
            </label>

            {error && <div className="form-error">{error}</div>}

            <div className="form-buttons">
                <button type="button" className="secondary-button" onClick={onCancel}>
                    Cancel
                </button>
                <button type="submit" className="primary-button" disabled={submitting}>
                    {submitting ? "Saving..." : initialJob ? "Save changes" : "Post job"}
                </button>
            </div>

        </form>
    );
}

export default JobForm;
