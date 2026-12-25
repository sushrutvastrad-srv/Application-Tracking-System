import { useEffect, useState } from "react";
import { getOpenJobs, applyForJob, getApplicationsByCandidate } from "./api";

function CandidateDashboard() {
  // Temporary candidate ID for testing (matches your DB user ID)
  const [candidateId, setCandidateId] = useState(1);
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [skillsInput, setSkillsInput] = useState("");
  const [message, setMessage] = useState("");

  // Load open jobs and the candidate's applications when the page opens
  useEffect(() => {
    fetchData();
  }, [candidateId]);

  const fetchData = async () => {
    try {
      const jobsRes = await getOpenJobs();
      setJobs(jobsRes.data);

      const appsRes = await getApplicationsByCandidate(candidateId);
      setApplications(appsRes.data);
    } catch (error) {
      console.error(error);
      setMessage("Could not load data. Make sure Spring Boot is running.");
    }
  };

  const handleApply = async (jobId) => {
    if (!skillsInput.trim()) {
      setMessage("Please enter your skills before applying.");
      return;
    }

    try {
      const response = await applyForJob({
        jobId,
        candidateId: Number(candidateId),
        candidateSkills: skillsInput,
      });
      setMessage(
        `Applied successfully! Match Score: ${response.data.matchScore}%`
      );
      setSkillsInput("");
      fetchData(); // Refresh the applications list
    } catch (error) {
      setMessage("Failed to apply (you may have already applied for this job).");
      console.error(error);
    }
  };

  return (
    <div style={{ maxWidth: "800px", margin: "30px auto", fontFamily: "sans-serif" }}>
      <h2>Candidate Dashboard</h2>

      <div style={{ marginBottom: "15px" }}>
        <label>Candidate ID (for testing): </label>
        <input
          type="number"
          value={candidateId}
          onChange={(e) => setCandidateId(e.target.value)}
          style={{ width: "60px" }}
        />
      </div>

      <div style={{ marginBottom: "15px" }}>
        <label>Your Skills (comma-separated): </label>
        <input
          type="text"
          placeholder="e.g. Java, Spring Boot, MySQL"
          value={skillsInput}
          onChange={(e) => setSkillsInput(e.target.value)}
          style={{ width: "300px" }}
        />
      </div>

      {message && <p style={{ fontWeight: "bold" }}>{message}</p>}

      <hr />
      <h3>Open Jobs</h3>
      {jobs.length === 0 ? (
        <p>No open jobs found.</p>
      ) : (
        jobs.map((job) => (
          <div
            key={job.id}
            style={{
              border: "1px solid #ccc",
              padding: "12px",
              marginBottom: "10px",
              borderRadius: "6px",
            }}
          >
            <h4>{job.title} — {job.company}</h4>
            <p><strong>Location:</strong> {job.location}</p>
            <p><strong>Required Skills:</strong> {job.requiredSkills}</p>
            <button onClick={() => handleApply(job.id)}>Apply</button>
          </div>
        ))
      )}

      <hr />
      <h3>My Applications</h3>
      {applications.length === 0 ? (
        <p>You have not applied to any jobs yet.</p>
      ) : (
        <table border="1" cellPadding="8" style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th>Job Title</th>
              <th>Company</th>
              <th>Match Score</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {applications.map((app) => (
              <tr key={app.id}>
                <td>{app.job.title}</td>
                <td>{app.job.company}</td>
                <td>{app.matchScore}%</td>
                <td>{app.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default CandidateDashboard;