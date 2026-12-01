import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getErrorMessage, login } from "../services/api";
import { getHomePath, isAuthenticated, setAuthSession } from "../services/auth";

function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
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
    setLoading(true);
    try {
      const res = await login({ email: email.trim(), password });
      const { user, token } = res.data.data;
      setAuthSession({ token, user });
      navigate(getHomePath(user?.role), { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, "Unable to sign in. Please check your credentials."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-brand">
        <div className="auth-logo">AGROVE</div>
        <p>Your land. Your records.</p>
      </div>

      <div className="auth-layout">
        <div className="auth-intro">
          <div className="auth-label">WELCOME BACK</div>

          <h1>
            Your farm
            <span>is waiting.</span>
          </h1>

          <p>
            Sign in to continue managing your fields and keeping
            your farming activities organized.
          </p>
        </div>

        <div className="auth-form-box">
          <h2>Sign In</h2>

          <p className="auth-form-subtitle">
            Enter your details to access your farm space.
          </p>

          {error && (
            <p className="feedback feedback-error" role="alert">
              {error}
            </p>
          )}

          <form onSubmit={handleSubmit}>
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
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="auth-submit" disabled={loading}>
              {loading ? "Signing In..." : "Sign In"}
              <span>→</span>
            </button>
          </form>

          <div className="auth-switch">
            <span>Don't have an account?</span>

            <button type="button" onClick={() => navigate("/signup")}>
              Create Account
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

export default Login;
