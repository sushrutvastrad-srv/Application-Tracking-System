import { Link } from "react-router-dom";

function Navbar() {
  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand">
        ATS Portal
      </Link>
      <div className="navbar-links">
        <Link to="/register" className="nav-link">Register</Link>
        <Link to="/verify-otp" className="nav-link">Verify OTP</Link>
        <Link to="/login" className="nav-link">Login</Link>
        <Link to="/candidate" className="nav-link">Candidate</Link>
        <Link to="/recruiter" className="nav-link">Recruiter</Link>
      </div>
    </nav>
  );
}

export default Navbar;