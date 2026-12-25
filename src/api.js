import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:8080/api",
});

// Auth APIs
export const registerUser = (data) => api.post("/auth/register", data);
export const verifyOtp = (data) => api.post("/auth/verify", data);
export const loginUser = (data) => api.post("/auth/login", data);

// Job APIs
export const getOpenJobs = () => api.get("/jobs/open");
export const getRecruiterJobs = (recruiterId) => api.get(`/jobs/recruiter/${recruiterId}`);
export const createJob = (data) => api.post("/jobs/create", data);

// Application APIs
export const applyForJob = (data) => api.post("/applications/apply", data);
export const getApplicationsByJob = (jobId) => api.get(`/applications/job/${jobId}`);
export const getApplicationsByCandidate = (candidateId) => api.get(`/applications/candidate/${candidateId}`);
export const updateApplicationStatus = (applicationId, status) =>
api.patch(`/applications/${applicationId}/status?status=${status}`);

export default api;