import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getErrorMessage, registerCompany, registerUser } from "../services/api";
import RoleToggle from "../components/RoleToggle";

const emptyForm = {
    firstName: "",
    lastName: "",
    name: "",
    websiteUrl: "",
    description: "",
    email: "",
    password: "",
    confirmPassword: ""
};

function RegisterPage() {

    const { user, login } = useAuth();
    const navigate = useNavigate();

    const [role, setRole] = useState("user");
    const [form, setForm] = useState(emptyForm);
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    if (user) {
        return <Navigate to={user.role === "company" ? "/company" : "/jobs"} replace />;
    }

    const updateField = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        if (form.password.length < 6) {
            return setError("Password must be at least 6 characters.");
        }

        if (form.password !== form.confirmPassword) {
            return setError("Passwords do not match.");
        }

        setSubmitting(true);

        try {
            if (role === "company") {
                await registerCompany({
                    name: form.name,
                    email: form.email,
                    password: form.password,
                    websiteUrl: form.websiteUrl,
                    description: form.description
                });
            } else {
                await registerUser({
                    firstName: form.firstName,
                    lastName: form.lastName,
                    email: form.email,
                    password: form.password
                });
            }

            // Log straight in after signing up
            await login({ email: form.email, password: form.password }, role);
            navigate(role === "company" ? "/company" : "/jobs", { replace: true });

        } catch (err) {
            setError(getErrorMessage(err, "Unable to create your account. Please try again."));
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <main className="auth-page">
            <form className="auth-card" onSubmit={handleSubmit}>

                <h1>Create an account</h1>
                <p className="auth-subtitle">
                    {role === "company"
                        ? "Post jobs and manage the people who apply."
                        : "Save jobs you like and keep track of every application."}
                </p>

                <RoleToggle role={role} onChange={setRole} />

                {role === "user" ? (
                    <div className="form-row">
                        <label>
                            First name
                            <input name="firstName" value={form.firstName} onChange={updateField} autoComplete="given-name" required />
                        </label>
                        <label>
                            Last name
                            <input name="lastName" value={form.lastName} onChange={updateField} autoComplete="family-name" required />
                        </label>
                    </div>
                ) : (
                    <>
                        <label>
                            Company name
                            <input name="name" value={form.name} onChange={updateField} autoComplete="organization" required />
                        </label>
                        <label>
                            <span>Website <span className="optional">(optional)</span></span>
                            <input name="websiteUrl" type="url" value={form.websiteUrl} onChange={updateField} placeholder="https://" />
                        </label>
                        <label>
                            <span>About the company <span className="optional">(optional)</span></span>
                            <textarea name="description" rows="3" value={form.description} onChange={updateField} />
                        </label>
                    </>
                )}

                <label>
                    Email
                    <input name="email" type="email" value={form.email} onChange={updateField} autoComplete="email" required />
                </label>

                <div className="form-row">
                    <label>
                        Password
                        <input name="password" type="password" value={form.password} onChange={updateField} autoComplete="new-password" required />
                    </label>
                    <label>
                        Confirm password
                        <input name="confirmPassword" type="password" value={form.confirmPassword} onChange={updateField} autoComplete="new-password" required />
                    </label>
                </div>

                {error && <div className="form-error">{error}</div>}

                <button className="primary-button" type="submit" disabled={submitting}>
                    {submitting ? "Creating account..." : "Sign up"}
                </button>

                <p className="auth-switch">
                    Already have an account? <Link to="/login">Log in</Link>
                </p>

            </form>
        </main>
    );
}

export default RegisterPage;
