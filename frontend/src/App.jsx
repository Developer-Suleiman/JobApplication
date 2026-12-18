import { Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import JobsPage from "./pages/JobsPage";
import JobDetailsPage from "./pages/JobDetailsPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import SavedJobsPage from "./pages/SavedJobsPage";
import ApplicationsPage from "./pages/ApplicationsPage";
import CompanyDashboard from "./pages/CompanyDashboard";

function App() {
    return (
        <>
            <Navbar />

            <Routes>
                <Route path="/" element={<Navigate to="/jobs" replace />} />
                <Route path="/jobs" element={<JobsPage />} />
                <Route path="/jobs/:jobId" element={<JobDetailsPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />

                <Route
                    path="/saved"
                    element={<ProtectedRoute role="user"><SavedJobsPage /></ProtectedRoute>}
                />
                <Route
                    path="/applications"
                    element={<ProtectedRoute role="user"><ApplicationsPage /></ProtectedRoute>}
                />
                <Route
                    path="/company"
                    element={<ProtectedRoute role="company"><CompanyDashboard /></ProtectedRoute>}
                />

                <Route path="*" element={<Navigate to="/jobs" replace />} />
            </Routes>
        </>
    );
}

export default App;
