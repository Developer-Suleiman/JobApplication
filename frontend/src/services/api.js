
import axios from "axios";

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
    headers: {
        "Content-Type": "application/json"
    }
});


api.interceptors.request.use((config) => {

    const token = localStorage.getItem("token");

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;

});


export const getJobs = async () => {
    const response = await api.get("/jobs");
    return response.data;
};

export const getJobById = async (jobId) => {
    const response = await api.get(`/jobs/${jobId}`);
    return response.data;
};



// job seeker auth 
export const registerUser = async (userData) => {
    const response = await api.post("/register", userData);
    return response.data;
};

export const loginUser = async (credentials) => {
    const response = await api.post("/login", credentials);
    return response.data;
};

// company auth 
export const registerCompany = async (companyData) => {
    const response = await api.post(
        "/companies/register",
        companyData
    );

    return response.data;
};

export const loginCompany = async (credentials) => {
    const response = await api.post(
        "/companies/login",
        credentials
    );

    return response.data;
};


// If a saved login has expired, clear it and send the person back to the login page
api.interceptors.response.use(
    (response) => response,
    (error) => {
        const hadToken = Boolean(localStorage.getItem("token"));

        if (error.response?.status === 401 && hadToken) {
            localStorage.removeItem("token");
            localStorage.removeItem("authUser");
            window.location.assign("/login?expired=1");
        }

        return Promise.reject(error);
    }
);

// Turns an Axios error into a message that can be shown to the user
export const getErrorMessage = (error, fallback = "Something went wrong. Please try again.") =>
    error.response?.data?.error || fallback;


// saved jobs (job seekers)
export const getSavedJobs = async () => {
    const response = await api.get("/saved-jobs");
    return response.data;
};

export const saveJob = async (jobId) => {
    const response = await api.post("/saved-jobs", { jobId: Number(jobId) });
    return response.data;
};

export const removeSavedJob = async (jobId) => {
    const response = await api.delete(`/saved-jobs/${jobId}`);
    return response.data;
};


// applications (job seekers)
export const getApplications = async () => {
    const response = await api.get("/applications");
    return response.data;
};

export const applyToJob = async (jobId) => {
    const response = await api.post("/applications", { jobId: Number(jobId) });
    return response.data;
};


// company dashboard
export const getCompanyJobs = async () => {
    const response = await api.get("/companies/jobs");
    return response.data;
};

export const getCompanyApplications = async () => {
    const response = await api.get("/companies/applications");
    return response.data;
};

export const createJob = async (jobData) => {
    const response = await api.post("/jobs", jobData);
    return response.data;
};

export const updateJob = async (jobId, jobData) => {
    const response = await api.put(`/jobs/${jobId}`, jobData);
    return response.data;
};

export const deleteJob = async (jobId) => {
    const response = await api.delete(`/jobs/${jobId}`);
    return response.data;
};

export const updateApplicationStatus = async (applicationId, status) => {
    const response = await api.put(`/applications/${applicationId}/status`, { status });
    return response.data;
};


export default api;
