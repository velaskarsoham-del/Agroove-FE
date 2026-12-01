import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Feedback from "../components/Feedback";
import { changePassword, getErrorMessage } from "../services/api";

function ChangePassword() {
  const navigate = useNavigate();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (newPassword !== confirmPassword) {
      setError("New passwords do not match.");
      return;
    }

    if (newPassword.length < 8 || !/^(?=.*[a-zA-Z])(?=.*\d)/.test(newPassword)) {
      setError("New password must be at least 8 characters and include a letter and a number.");
      return;
    }

    setLoading(true);
    try {
      await changePassword({ currentPassword, newPassword });
      navigate("/profile");
    } catch (err) {
      setError(getErrorMessage(err, "Unable to update password."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="change-password-page">
      {/* HEADER */}
      <section className="change-password-header">
        <div>
          <div className="change-password-label">
            CHANGE PASSWORD
          </div>

          <h1>
            Keep your account
            <span>secure.</span>
          </h1>

          <p>
            Create a new password to keep your
            Agrove account secure.
          </p>
        </div>

        <button
          className="back-profile-button"
          onClick={() => navigate("/profile")}
        >
          ← My Profile
        </button>
      </section>

      {/* FORM */}
      <section className="change-password-content">
        <div className="password-form-intro">
          <span>ACCOUNT SECURITY</span>
          <h2>Update your password</h2>
        </div>

        <Feedback error={error} />

        <form
          className="change-password-form"
          onSubmit={handleSubmit}
        >
          <div className="password-form-field">
            <label htmlFor="currentPassword">
              Current Password
            </label>

            <input
              id="currentPassword"
              type="password"
              placeholder="Enter current password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              required
            />
          </div>

          <div className="password-form-field">
            <label htmlFor="newPassword">
              New Password
            </label>

            <input
              id="newPassword"
              type="password"
              placeholder="Min 8 chars, include a letter & number"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
            />
          </div>

          <div className="password-form-field">
            <label htmlFor="confirmPassword">
              Confirm New Password
            </label>

            <input
              id="confirmPassword"
              type="password"
              placeholder="Enter new password again"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          </div>

          <div className="password-note">
            <strong>Password security</strong>
            <p>
              Use a password that is difficult to guess
              and avoid sharing it with anyone.
            </p>
          </div>

          <div className="change-password-actions">
            <button
              type="button"
              className="cancel-profile-button"
              onClick={() => navigate("/profile")}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="save-profile-button"
              disabled={loading}
            >
              {loading ? "Updating..." : "Update Password →"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

export default ChangePassword;
