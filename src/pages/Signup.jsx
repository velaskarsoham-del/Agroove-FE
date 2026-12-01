import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getErrorMessage, signup } from "../services/api";
import { getHomePath, isAuthenticated, setAuthSession } from "../services/auth";

function Signup() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isAuthenticated()) {
      navigate(getHomePath(), { replace: true });
    }
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (password.length < 8 || !/^(?=.*[a-zA-Z])(?=.*\d)/.test(password)) {
      setError("Password must be at least 8 characters and include a letter and a number.");
      return;
    }

    setLoading(true);
    try {
      const res = await signup({
        name: name.trim(),
        email: email.trim(),
        password,
      });
      const { user, token, farm } = res.data.data;
      setAuthSession({ token, user, farm });
      navigate(getHomePath(user?.role), { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, "Could not create account. Please try again."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page signup-page">
      <div className="auth-brand">
        <div className="auth-logo">AGROVE</div>
        <p>Your land. Your records.</p>
      </div>

      <div className="auth-layout">
        <div className="auth-intro">
          <div className="auth-label">CREATE YOUR SPACE</div>

          <h1>
            Start with
            <span>your farm.</span>
          </h1>

          <p>
            Create your Agrove account and bring your fields,
            activities and farm records together.
          </p>
        </div>

        <div className="auth-form-box signup-form-box">
          <h2>Create Account</h2>

          <p className="auth-form-subtitle">
            Set up your account to get started with Agrove.
          </p>

          {error && (
            <p className="feedback feedback-error" role="alert">
              {error}
            </p>
          )}

          <form onSubmit={handleSubmit}>
            <div className="auth-field">
              <label>Full Name</label>
              <input
                type="text"
                placeholder="Enter your full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="auth-field">
              <label>Email Address</label>
              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="auth-field">
              <label>Password</label>
              <input
                type="password"
                placeholder="Min 8 chars, include a letter & number"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <div className="auth-field">
              <label>Confirm Password</label>
              <input
                type="password"
                placeholder="Confirm your password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="auth-submit" disabled={loading}>
              {loading ? "Creating Account..." : "Create Account"}
              <span>→</span>
            </button>
          </form>

          <div className="auth-switch">
            <span>Already have an account?</span>

            <button type="button" onClick={() => navigate("/login")}>
              Sign In
            </button>
          </div>
        </div>
      </div>

      <button
        className="auth-back"
        onClick={() => navigate("/")}
      >
        ← Back to Agrove
      </button>
    </div>
  );
}

export default Signup;
