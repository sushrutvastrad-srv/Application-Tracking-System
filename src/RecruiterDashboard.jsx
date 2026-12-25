import { useEffect, useState } from "react";
import {
  createJob,
  getRecruiterJobs,
  getApplicationsByJob,
  updateApplicationStatus,
} from "./api";

function RecruiterDashboard() {
  // Temporary recruiter ID for testing (matches your DB user ID)
  const [recruiterId, setRecruiterId] = useState(2);
  const [jobs, setJobs] = useState([]);
  const [selectedJob, setSelectedJob] = useState(null);
  const [applicants, setApplicants] = useState([]);
  const [message, setMessage] = useState("");

  const [jobForm, setJobForm] = useState({
    title: "",
    company: "",
    location: "",
    description: "",
    requiredSkills: "",
  });

  // Load the recruiter's posted jobs when the page opens or recruiterId changes
  useEffect(() => {
    fetchJobs();
  }, [recruiterId]);

  const fetchJobs = async () => {
    try {
      const response = await getRecruiterJobs(recruiterId);
      setJobs(response.data);
    } catch (error) {
      console.error(error);
      setMessage("Could not load recruiter jobs.");
    }
  };

  const handleFormChange = (e) => {
    setJobForm({ ...jobForm, [e.target.name]: e.target.value });
  };

  const handleCreateJob = async (e) => {
    e.preventDefault();
    try {
      await createJob({
        ...jobForm,
        postedById: Number(recruiterId), // Fixed: matches Spring Boot JobRequest DTO
      });
      setMessage("Job posted successfully!");
      setJobForm({
        title: "",
        company: "",
        location: "",
        description: "",
        requiredSkills: "",
      });
      fetchJobs(); // Refresh the list of posted jobs
    } catch (error) {
      console.error(error);
      setMessage("Failed to post job. Make sure the recruiterId belongs to a RECRUITER.");
    }
  };

  const handleViewApplicants = async (job) => {
    setSelectedJob(job);
    try {
      const response = await getApplicationsByJob(job.id);
      setApplicants(response.data);
    } catch (error) {
      console.error(error);
      setMessage("Failed to load applicants for this job.");
    }
  };

  const handleStatusChange = async (applicationId, newStatus) => {
    try {
      await updateApplicationStatus(applicationId, newStatus);
      setMessage(`Status updated to ${newStatus}! Email notification sent.`);
      // Refresh the applicants table to show the new status
      if (selectedJob) {
        handleViewApplicants(selectedJob);
      }
    } catch (error) {
      console.error(error);
      setMessage("Failed to update status.");
    }
  };

  return (
    <div className="page-container">
      <h2>Recruiter Dashboard</h2>

      <div className="form-group">
        <label>Recruiter ID (for testing):</label>
        <input
          type="number"
          value={recruiterId}
          onChange={(e) => setRecruiterId(e.target.value)}
          style={{ width: "80px" }}
        />
      </div>

      {message && <div className="message-box">{message}</div>}

      <hr />
      <h3>Post a New Job</h3>
      <form onSubmit={handleCreateJob} className="card">
        <div className="form-group">
          <input
            type="text"
            name="title"
            placeholder="Job Title (e.g. Java Backend Developer)"
            value={jobForm.title}
            onChange={handleFormChange}
            required
          />
        </div>
        <div className="form-group">
          <input
            type="text"
            name="company"
            placeholder="Company Name"
            value={jobForm.company}
            onChange={handleFormChange}
            required
          />
        </div>
        <div className="form-group">
          <input
            type="text"
            name="location"
            placeholder="Location (e.g. Bengaluru)"
            value={jobForm.location}
            onChange={handleFormChange}
            required
          />
        </div>
        <div className="form-group">
          <textarea
            name="description"
            placeholder="Job Description"
            value={jobForm.description}
            onChange={handleFormChange}
            required
            rows={3}
          />
        </div>
        <div className="form-group">
          <input
            type="text"
            name="requiredSkills"
            placeholder="Required Skills (e.g. Java, Spring Boot, MySQL)"
            value={jobForm.requiredSkills}
            onChange={handleFormChange}
            required
          />
        </div>
        <button type="submit">Post Job</button>
      </form>

      <hr />
      <h3>My Posted Jobs</h3>
      {jobs.length === 0 ? (
        <p>No jobs posted yet for Recruiter ID {recruiterId}.</p>
      ) : (
        jobs.map((job) => (
          <div key={job.id} className="card">
            <h4>
              {job.title} — {job.company}
            </h4>
            <p>
              <strong>Location:</strong> {job.location} |{" "}
              <strong>Skills:</strong> {job.requiredSkills}
            </p>
            <button onClick={() => handleViewApplicants(job)}>
              View Applicants
            </button>
          </div>
        ))
      )}

      {selectedJob && (
        <>
          <hr />
          <h3>Applicants for: {selectedJob.title}</h3>
          {applicants.length === 0 ? (
            <p>No one has applied for this job yet.</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Candidate Name</th>
                  <th>Email</th>
                  <th>Skills</th>
                  <th>Match Score</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {applicants.map((app) => (
                  <tr key={app.id}>
                    <td>{app.candidate.fullName}</td>
                    <td>{app.candidate.email}</td>
                    <td>{app.candidateSkills}</td>
                    <td>{app.matchScore}%</td>
                    <td>
                      <select
                        value={app.status}
                        onChange={(e) =>
                          handleStatusChange(app.id, e.target.value)
                        }
                      >
                        <option value="APPLIED">APPLIED</option>
                        <option value="SHORTLISTED">SHORTLISTED</option>
                        <option value="INTERVIEWING">INTERVIEWING</option>
                        <option value="REJECTED">REJECTED</option>
                        <option value="HIRED">HIRED</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </>
      )}
    </div>
  );
}

export default RecruiterDashboard;