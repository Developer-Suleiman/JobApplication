import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Only shows the page when someone with the right role is logged in
function ProtectedRoute({ role, children }) {

    const { user } = useAuth();
    const location = useLocation();

    if (!user) {
        return <Navigate to="/login" replace state={{ from: location.pathname }} />;
    }

    if (role && user.role !== role) {
        return <Navigate to={user.role === "company" ? "/company" : "/jobs"} replace />;
    }

    return children;
}

export default ProtectedRoute;
