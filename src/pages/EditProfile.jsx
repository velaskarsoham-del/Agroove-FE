import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Feedback from "../components/Feedback";
import { getErrorMessage, getProfile, updateProfile } from "../services/api";
import { getStoredUser, updateStoredUser } from "../services/auth";
import { formatRoleLabel } from "../utils/format";

function EditProfile() {
  const navigate = useNavigate();
  const cached = getStoredUser();

  const [name, setName] = useState(cached?.name || "");
  const [email, setEmail] = useState(cached?.email || "");
  const [phone, setPhone] = useState(cached?.phone || "");
  const [role, setRole] = useState(cached?.role || "farmer");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    getProfile()
      .then((res) => {
        const user = res.data?.data?.user;
        if (user) {
          setName(user.name || "");
          setEmail(user.email || "");
          setPhone(user.phone || "");
          setRole(user.role || "farmer");
          updateStoredUser(user);
        }
      })
      .catch(() => {
        // Use cached user if fetch fails
      });
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await updateProfile({
        name: name.trim(),
        phone: phone.trim(),
      });
      const updatedUser = res.data?.data?.user;
      if (updatedUser) {
        updateStoredUser(updatedUser);
      }
      navigate("/profile");
    } catch (err) {
      setError(getErrorMessage(err, "Unable to update profile."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="edit-profile-page">
      {/* HEADER */}
      <section className="edit-profile-header">
        <div>
          <div className="edit-profile-label">
            EDIT PROFILE
          </div>

          <h1>
            Update your
            <span>profile.</span>
          </h1>

          <p>
            Update your personal information connected
            to your Agrove account.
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
      <section className="edit-profile-content">
        <div className="profile-form-intro">
          <span>ACCOUNT INFORMATION</span>
          <h2>Update your details</h2>
        </div>

        <Feedback error={error} />

        <form
          className="edit-profile-form"
          onSubmit={handleSubmit}
        >
          <div className="profile-form-field">
            <label htmlFor="fullName">
              Full Name
            </label>

            <input
              id="fullName"
              type="text"
              placeholder="e.g. Your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="profile-form-field">
            <label htmlFor="email">
              Email Address
            </label>

            <input
              id="email"
              type="email"
              value={email}
              readOnly
            />
          </div>

          <div className="profile-form-field">
            <label htmlFor="phone">
              Phone Number
            </label>

            <input
              id="phone"
              type="tel"
              placeholder="e.g. +91 98765 43210"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>

          <div className="profile-form-field">
            <label htmlFor="accountType">
              Account Type
            </label>

            <input
              id="accountType"
              type="text"
              value={formatRoleLabel(role)}
              readOnly
            />
          </div>

          <div className="edit-profile-actions">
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
              {loading ? "Saving..." : "Save Changes →"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

export default EditProfile;
