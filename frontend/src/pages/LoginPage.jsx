import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getErrorMessage } from "../services/api";
import RoleToggle from "../components/RoleToggle";

function LoginPage() {

    const { user, login } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [searchParams] = useSearchParams();

    const [role, setRole] = useState("user");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    // Already logged in, so there is nothing to do here
    if (user) {
        return <Navigate to={user.role === "company" ? "/company" : "/jobs"} replace />;
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setSubmitting(true);

        try {
            const account = await login({ email, password }, role);
            const fallback = account.role === "company" ? "/company" : "/jobs";
            navigate(location.state?.from || fallback, { replace: true });
        } catch (err) {
            setError(getErrorMessage(err, "Unable to log in. Please try again."));
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <main className="auth-page">
            <form className="auth-card" onSubmit={handleSubmit}>

                <h1>Welcome back</h1>
                <p className="auth-subtitle">Log in to save jobs and track your applications.</p>

                {searchParams.get("expired") && (
                    <div className="form-notice">Your session expired. Please log in again.</div>
                )}

                <RoleToggle role={role} onChange={setRole} />

                <label>
                    Email
                    <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        autoComplete="email"
                        required
                    />
                </label>

                <label>
                    Password
                    <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        autoComplete="current-password"
                        required
                    />
                </label>

                {error && <div className="form-error">{error}</div>}

                <button className="primary-button" type="submit" disabled={submitting}>
                    {submitting ? "Logging in..." : "Log in"}
                </button>

                <p className="auth-switch">
                    No account yet? <Link to="/register">Sign up</Link>
                </p>

            </form>
        </main>
    );
}

export default LoginPage;
