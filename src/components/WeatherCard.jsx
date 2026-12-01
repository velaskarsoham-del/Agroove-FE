import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ensureDefaultFarmId, getWeather } from "../services/api";

function WeatherIcon({ type }) {
  switch (type) {
    case "clear":
      return (
        <svg viewBox="0 0 24 24" className="weather-svg" aria-hidden="true">
          <circle cx="12" cy="12" r="5" fill="#d9822b" />
          <path
            d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9L17 7M7 17l-2.1 2.1"
            stroke="#d9822b"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      );
    case "rain":
    case "drizzle":
      return (
        <svg viewBox="0 0 24 24" className="weather-svg" aria-hidden="true">
          <path
            d="M6 15h11a4 4 0 0 0 .5-7.97A5.5 5.5 0 0 0 6.5 8.5 3.5 3.5 0 0 0 6 15z"
            fill="#8ba7b8"
          />
          <path
            d="M8 18l-1 3M12 18l-1 3M16 18l-1 3"
            stroke="#3b7aa1"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      );
    case "thunderstorm":
      return (
        <svg viewBox="0 0 24 24" className="weather-svg" aria-hidden="true">
          <path
            d="M6 14h11a4 4 0 0 0 .5-7.97A5.5 5.5 0 0 0 6.5 7.5 3.5 3.5 0 0 0 6 14z"
            fill="#6b7785"
          />
          <path d="M13 14l-3 5h3l-1 4 4-6h-3l1-3z" fill="#e0a23b" />
        </svg>
      );
    case "cloudy":
    case "fog":
      return (
        <svg viewBox="0 0 24 24" className="weather-svg" aria-hidden="true">
          <path
            d="M6 17h11a4 4 0 0 0 .5-7.97A5.5 5.5 0 0 0 6.5 10.5 3.5 3.5 0 0 0 6 17z"
            fill="#9aa69e"
          />
        </svg>
      );
    case "partly-cloudy":
    default:
      return (
        <svg viewBox="0 0 24 24" className="weather-svg" aria-hidden="true">
          <circle cx="9" cy="9" r="4" fill="#d9822b" />
          <path
            d="M8 17h9a3.5 3.5 0 0 0 .4-6.98 4.5 4.5 0 0 0-8.6 1.1A3 3 0 0 0 8 17z"
            fill="#b6c2ba"
          />
        </svg>
      );
  }
}

function formatUpdatedAgo(fetchedAt) {
  if (!fetchedAt) return "";
  const mins = Math.max(0, Math.floor((Date.now() - new Date(fetchedAt).getTime()) / 60000));
  if (mins < 1) return "Updated just now";
  return `Updated ${mins} min ago`;
}

function formatDayShort(isoDate) {
  const d = new Date(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return isoDate;
  return d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" });
}

function WeatherCard() {
  const [weather, setWeather] = useState(null);
  const [status, setStatus] = useState("loading"); // loading | ready | missing_location | unavailable
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let active = true;
    ensureDefaultFarmId()
      .then((farmId) => {
        if (!active) return null;
        if (!farmId) {
          setStatus("missing_location");
          return null;
        }
        return getWeather(farmId);
      })
      .then((res) => {
        if (!active || !res) return;
        setWeather(res.data?.data || null);
        setStatus("ready");
      })
      .catch((err) => {
        if (!active) return;
        const code = err?.response?.data?.code;
        if (err?.response?.status === 422 || code === "FARM_LOCATION_MISSING") {
          setStatus("missing_location");
        } else {
          setStatus("unavailable");
        }
      });

    return () => {
      active = false;
    };
  }, [retryCount]);

  const heavyRainSoon = Boolean(
    weather?.daily?.slice(0, 2).some((day) => Number(day.precipMm || 0) > 10)
  );

  return (
    <section className="dashboard-card weather-card" aria-label="Local farm weather">
      <div className="dashboard-card-heading">
        <div>
          <div className="card-label">FIELD WEATHER</div>
          <h2>{weather?.location?.name ? `${weather.location.name} Forecast` : "Local Forecast"}</h2>
        </div>

        {status === "ready" && weather?.fetchedAt && (
          <span className="weather-updated">{formatUpdatedAgo(weather.fetchedAt)}</span>
        )}
      </div>

      {status === "loading" && (
        <div className="weather-skeleton" aria-busy="true" aria-label="Loading weather forecast">
          <div className="weather-skeleton-bar" />
          <div className="weather-skeleton-row" />
        </div>
      )}

      {status === "missing_location" && (
        <div className="weather-notice">
          <p>Set your farm coordinates in Profile to view local weather and 5-day rain forecasts.</p>
          <Link to="/profile" className="yield-empty-cta">
            Set farm location →
          </Link>
        </div>
      )}

      {status === "unavailable" && (
        <div className="weather-notice weather-unavailable">
          <p>Weather unavailable right now.</p>
          <button
            type="button"
            className="activity-edit-button"
            onClick={() => {
              setStatus("loading");
              setRetryCount((c) => c + 1);
            }}
          >
            Retry
          </button>
        </div>
      )}

      {status === "ready" && weather && (
        <>
          <div className="weather-current">
            <div className="weather-current-main">
              <WeatherIcon type={weather.current.icon} />
              <div>
                <strong className="weather-temp">{weather.current.tempC}°C</strong>
                <span className="weather-cond">{weather.current.condition}</span>
              </div>
            </div>

            <div className="weather-metrics">
              <div>
                <span>HUMIDITY</span>
                <strong>{weather.current.humidity}%</strong>
              </div>
              <div>
                <span>WIND</span>
                <strong>{weather.current.windKph} km/h</strong>
              </div>
              <div>
                <span>PRECIP</span>
                <strong>{weather.current.precipMm} mm</strong>
              </div>
            </div>
          </div>

          {heavyRainSoon && (
            <p className="weather-hint" role="note">
              Rain &gt; 10 mm is forecast within 48 hours — consider postponing pesticide or fertiliser application.
            </p>
          )}

          <div className="weather-forecast-strip">
            {weather.daily.map((day) => (
              <div className="weather-day-tile" key={day.date}>
                <span className="weather-day-date">{formatDayShort(day.date)}</span>
                <WeatherIcon type={day.icon} />
                <strong className="weather-day-temps">
                  {day.minC}° / {day.maxC}°C
                </strong>
                <span className="weather-day-rain">{day.precipMm} mm</span>
              </div>
            ))}
          </div>
        </>
      )}
    </section>
  );
}

export default WeatherCard;
