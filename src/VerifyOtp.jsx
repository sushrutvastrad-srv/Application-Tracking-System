import { useState } from "react";
import { verifyOtp } from "./api";
import { useLocation, useNavigate } from "react-router-dom";

function VerifyOtp() {
  const location = useLocation();
  const navigate = useNavigate();

  // Pre-fills the email passed from Register.jsx (or stays empty if opened directly)
  const [email, setEmail] = useState(location.state?.email || "");
  const [otp, setOtp] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await verifyOtp({ email, otp });
      setMessage(response.data);

      // If verification succeeded, move to Login page after 1.5 seconds
      if (response.data.toLowerCase().includes("verified")) {
        setTimeout(() => navigate("/login"), 1500);
      }
    } catch (error) {
      setMessage("Verification failed. Please check your OTP and try again.");
      console.error(error);
    }
  };

  return (
    <div style={{ maxWidth: "400px", margin: "50px auto", fontFamily: "sans-serif" }}>
      <h2>Verify OTP</h2>
      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: "10px" }}>
          <label>Email:</label><br />
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <div style={{ marginBottom: "10px" }}>
          <label>6-Digit OTP:</label><br />
          <input
            type="text"
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            maxLength={6}
            required
          />
        </div>

        <button type="submit">Verify Email</button>
      </form>

      {message && <p>{message}</p>}
    </div>
  );
}

export default VerifyOtp;