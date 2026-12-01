import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Feedback from "../components/Feedback";
import {
  ensureDefaultFarmId,
  getErrorMessage,
  getFarmById,
  getProfile,
  logout,
  updateFarm,
} from "../services/api";
import { clearAuthSession, getStoredUser, updateStoredUser } from "../services/auth";
import { formatRoleLabel } from "../utils/format";

function Profile() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(() => getStoredUser());
  const [loading, setLoading] = useState(!profile);
  const [error, setError] = useState("");

  const isFarmer = (profile?.role || "farmer") === "farmer";

  // Farmer-only farm location state
  const [farmId, setFarmId] = useState("");
  const [city, setCity] = useState("");
  const [stateName, setStateName] = useState("");
  const [lat, setLat] = useState("");
  const [lng, setLng] = useState("");
  const [locLoading, setLocLoading] = useState(isFarmer);
  const [locSaving, setLocSaving] = useState(false);
  const [locError, setLocError] = useState("");
  const [locSuccess, setLocSuccess] = useState("");

  useEffect(() => {
    let active = true;
    getProfile()
      .then((res) => {
        if (!active) return;
        const user = res.data?.data?.user;
        if (user) {
          setProfile(user);
          updateStoredUser(user);
        }
      })
      .catch((err) => {
        if (!active) return;
        setError(getErrorMessage(err, "Unable to load profile details."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!isFarmer) return;
    let active = true;
    ensureDefaultFarmId()
      .then(async (id) => {
        if (!active || !id) return;
        setFarmId(id);
        const res = await getFarmById(id);
        if (!active) return;
        const farm = res.data?.data?.farm;
        if (farm?.location) {
          setCity(farm.location.city || "");
          setStateName(farm.location.state || "");
          const coords = farm.location.coordinates || {};
          if (coords.lat !== null && coords.lat !== undefined) {
            setLat(String(coords.lat));
          }
          if (coords.lng !== null && coords.lng !== undefined) {
            setLng(String(coords.lng));
          }
        }
      })
      .catch((err) => {
        if (!active) return;
        setLocError(getErrorMessage(err, "Unable to load farm location."));
      })
      .finally(() => {
        if (active) setLocLoading(false);
      });

    return () => {
      active = false;
    };
  }, [isFarmer]);

  const handleUseCurrentLocation = () => {
    setLocError("");
    setLocSuccess("");
    if (!navigator.geolocation) {
      setLocError("Geolocation is not supported by your browser.");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLat(pos.coords.latitude.toFixed(4));
        setLng(pos.coords.longitude.toFixed(4));
        setLocSuccess("Coordinates populated from device GPS. Click Save Location to persist.");
      },
      (geoErr) => {
        if (geoErr.code === 1) {
          setLocError("Location permission denied. Enter latitude and longitude manually.");
        } else {
          setLocError("Unable to determine current location. Please enter coordinates manually.");
        }
      },
      { timeout: 8000 }
    );
  };

  const handleSaveLocation = async (e) => {
    e.preventDefault();
    setLocError("");
    setLocSuccess("");

    const numLat = Number(lat);
    const numLng = Number(lng);
    if (lat === "" || lng === "" || Number.isNaN(numLat) || Number.isNaN(numLng)) {
      setLocError("Please provide valid numeric latitude and longitude.");
      return;
    }
    if (numLat < -90 || numLat > 90 || numLng < -180 || numLng > 180) {
      setLocError("Latitude must be between -90 and 90, and longitude between -180 and 180.");
      return;
    }

    setLocSaving(true);
    try {
      const targetFarmId = farmId || (await ensureDefaultFarmId());
      await updateFarm(targetFarmId, {
        location: {
          city: city.trim(),
          state: stateName.trim(),
          coordinates: { lat: numLat, lng: numLng },
        },
      });
      setLocSuccess("Farm location saved. Weather forecasts are now active on your Dashboard.");
    } catch (err) {
      setLocError(getErrorMessage(err, "Unable to save farm location."));
    } finally {
      setLocSaving(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
    } catch {
      // Proceed clearing local session even if request fails
    } finally {
      clearAuthSession();
      navigate("/login");
    }
  };

  return (
    <div className="profile-page">
      {/* HEADER */}
      <section className="profile-header">
        <div>
          <div className="profile-label">MY PROFILE</div>

          <h1>
            Your account,
            <span>your details.</span>
          </h1>

          <p>
            View and manage the information connected
            to your Agrove account.
          </p>
        </div>
      </section>

      {/* PROFILE MAIN */}
      <section className="profile-main">
        <Feedback loading={loading} error={error} />

        {/* PROFILE INTRO */}
        <div className="profile-main-heading">
          <div>
            <span>ACCOUNT INFORMATION</span>
            <h2>Profile details</h2>
          </div>

          <div className="profile-status">
            ACTIVE ACCOUNT
          </div>
        </div>

        {/* PROFILE INFORMATION */}
        <div className="profile-information">
          <div className="profile-info-box">
            <span>FULL NAME</span>
            <strong>{profile?.name || "—"}</strong>
          </div>

          <div className="profile-info-box">
            <span>EMAIL ADDRESS</span>
            <strong>{profile?.email || "—"}</strong>
          </div>

          <div className="profile-info-box">
            <span>PHONE NUMBER</span>
            <strong>{profile?.phone || "Not provided"}</strong>
          </div>

          <div className="profile-info-box">
            <span>ACCOUNT TYPE</span>
            <strong>{formatRoleLabel(profile?.role)}</strong>
          </div>
        </div>

        {/* FARM LOCATION (FARMER ONLY) */}
        {isFarmer && (
          <div className="profile-settings farm-location-card">
            <div className="profile-settings-heading">
              <div>
                <span>LOCAL WEATHER SETUP</span>
                <h2>Farm location</h2>
              </div>
              <button
                type="button"
                className="activity-edit-button"
                onClick={handleUseCurrentLocation}
                disabled={locLoading || locSaving}
              >
                Use my current location
              </button>
            </div>

            <Feedback loading={locLoading} error={locError} />
            {locSuccess && (
              <p className="feedback feedback-success" role="status">
                {locSuccess}
              </p>
            )}

            <form className="farm-location-form" onSubmit={handleSaveLocation}>
              <div className="form-field">
                <label htmlFor="farm-city">City / Town</label>
                <input
                  id="farm-city"
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="e.g. Nashik"
                />
              </div>

              <div className="form-field">
                <label htmlFor="farm-state">State / Region</label>
                <input
                  id="farm-state"
                  type="text"
                  value={stateName}
                  onChange={(e) => setStateName(e.target.value)}
                  placeholder="e.g. Maharashtra"
                />
              </div>

              <div className="form-field">
                <label htmlFor="farm-lat">Latitude</label>
                <input
                  id="farm-lat"
                  type="number"
                  step="any"
                  min="-90"
                  max="90"
                  value={lat}
                  onChange={(e) => setLat(e.target.value)}
                  placeholder="e.g. 19.9975"
                  required
                />
              </div>

              <div className="form-field">
                <label htmlFor="farm-lng">Longitude</label>
                <input
                  id="farm-lng"
                  type="number"
                  step="any"
                  min="-180"
                  max="180"
                  value={lng}
                  onChange={(e) => setLng(e.target.value)}
                  placeholder="e.g. 73.7898"
                  required
                />
              </div>

              <div className="farm-location-actions">
                <button
                  type="submit"
                  className="profile-action-button"
                  disabled={locSaving}
                >
                  {locSaving ? "Saving..." : "Save Farm Location →"}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ACCOUNT SETTINGS */}
        <div className="profile-settings">
          <div className="profile-settings-heading">
            <div>
              <span>ACCOUNT SETTINGS</span>
              <h2>Manage your account</h2>
            </div>
          </div>

          {/* EDIT PROFILE */}
          <div className="profile-setting-row">
            <div>
              <h3>Edit Profile</h3>

              <p>
                Update your personal account information.
              </p>
            </div>

            <button
              type="button"
              className="profile-action-button"
              onClick={() => navigate("/edit-profile")}
            >
              Edit Profile →
            </button>
          </div>

          {/* CHANGE PASSWORD */}
          <div className="profile-setting-row">
            <div>
              <h3>Change Password</h3>

              <p>
                Keep your account secure with a new password.
              </p>
            </div>

            <button
              type="button"
              className="profile-action-button"
              onClick={() => navigate("/change-password")}
            >
              Change Password →
            </button>
          </div>
        </div>

        {/* LOGOUT */}
        <div className="profile-logout-section">
          <div>
            <span>SESSION</span>

            <h2>Ready to leave?</h2>
          </div>

          <button
            type="button"
            className="profile-logout-button"
            onClick={handleLogout}
          >
            Log Out
          </button>
        </div>
      </section>
    </div>
  );
}

export default Profile;
