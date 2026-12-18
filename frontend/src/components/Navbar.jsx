import { startTransition } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { BriefcaseBusiness, LogOut } from "lucide-react";
import { useAuth } from "../context/AuthContext";

function Navbar() {

    const { user, logout } = useAuth();
    const navigate = useNavigate();

    // React Router changes pages inside a transition, so log out in the same transition.
    // Otherwise a members-only page sees the logout first and bounces to the login screen.
    const handleLogout = () => {
        startTransition(() => {
            navigate("/jobs", { replace: true });
            logout();
        });
    };

    return (
        <nav className="navbar">

            <Link to="/jobs" className="navbar-brand">
                <BriefcaseBusiness size={22} />
                JobTrack
            </Link>

            <div className="navbar-links">

                <NavLink to="/jobs" end>Jobs</NavLink>

                {user?.role === "user" && (
                    <>
                        <NavLink to="/saved">Saved</NavLink>
                        <NavLink to="/applications">My applications</NavLink>
                    </>
                )}

                {user?.role === "company" && (
                    <NavLink to="/company">Company dashboard</NavLink>
                )}

                {user ? (
                    <button className="navbar-logout" onClick={handleLogout}>
                        <LogOut size={16} />
                        Log out
                    </button>
                ) : (
                    <>
                        <NavLink to="/login">Log in</NavLink>
                        <Link to="/register" className="navbar-cta">Sign up</Link>
                    </>
                )}

            </div>

        </nav>
    );
}

export default Navbar;
