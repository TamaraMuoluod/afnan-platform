import { useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { useLanguage } from "../context/LanguageContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { api } from "../api.js";
import { toErrorCode } from "../errors.js";

const inputClass =
  "w-full rounded-xl border border-green-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-4 py-2.5 text-gray-800 dark:text-gray-100 outline-none focus:border-green-600";

export default function RequestPage() {
  const { t } = useLanguage();
  const { token, logout } = useAuth();
  const { engineerId } = useParams();
  const { state } = useLocation();
  const engineerName = state && state.name;

  const [address, setAddress] = useState("");
  const [description, setDescription] = useState("");
  const [coords, setCoords] = useState(null);
  const [locationState, setLocationState] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorCode, setErrorCode] = useState("");
  const [done, setDone] = useState(false);

  const getLocation = () => {
    setLocationState("");
    if (!navigator.geolocation) {
      setLocationState("fail");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setLocationState("ok");
      },
      () => setLocationState("fail"),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setErrorCode("");
    setLoading(true);
    try {
      await api("/bookings", {
        method: "POST",
        token,
        body: {
          engineerId,
          address,
          description,
          ...(coords ? { location: coords } : {}),
        },
      });
      setDone(true);
    } catch (err) {
      if (err.status === 401) return logout();
      setErrorCode(toErrorCode(err));
    } finally {
      setLoading(false);
    }
  };

  if (done) {
    return (
      <section className="max-w-xl mx-auto px-4 py-12 flex flex-col items-center gap-6 text-center">
        <p className="text-xl text-green-700 dark:text-green-400">
          {t("request.sent")}
        </p>
        <Link
          to="/engineers"
          className="px-8 py-3 rounded-xl bg-green-600 text-white font-semibold hover:bg-green-700"
        >
          {t("nav.engineers")}
        </Link>
      </section>
    );
  }

  return (
    <section className="max-w-xl mx-auto px-4 py-8 flex flex-col gap-6">
      <div className="text-center flex flex-col gap-1">
        <h1 className="text-2xl md:text-3xl font-bold text-green-700 dark:text-green-400">
          {t("request.title")}
        </h1>
        {engineerName && (
          <p className="text-gray-700 dark:text-gray-300">{engineerName}</p>
        )}
      </div>

      <form
        onSubmit={onSubmit}
        className="flex flex-col gap-4 rounded-2xl border border-green-200 dark:border-gray-700 bg-white/70 dark:bg-gray-800/70 backdrop-blur p-5 md:p-6"
      >
        <label className="flex flex-col gap-1">
          <span className="text-sm text-gray-700 dark:text-gray-300">
            {t("form.address")}
          </span>
          <textarea
            rows="3"
            maxLength={300}
            className={inputClass}
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            required
          />
        </label>

        <div className="flex flex-col gap-2">
          <button
            type="button"
            onClick={getLocation}
            className="self-start px-4 py-2 rounded-xl border-2 border-green-400 dark:border-gray-500 text-green-700 dark:text-green-400 hover:bg-green-50 dark:hover:bg-gray-700"
          >
            📍 {t("request.useLocation")}
          </button>
          {locationState === "ok" && (
            <span className="text-sm text-green-700 dark:text-green-400">
              ✔ {t("request.locationOk")}
            </span>
          )}
          {locationState === "fail" && (
            <span className="text-sm text-red-600 dark:text-red-400">
              {t("request.locationFail")}
            </span>
          )}
        </div>

        <label className="flex flex-col gap-1">
          <span className="text-sm text-gray-700 dark:text-gray-300">
            {t("request.description")}
          </span>
          <textarea
            rows="4"
            maxLength={1000}
            className={inputClass}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
          />
        </label>

        {errorCode && (
          <p role="alert" className="text-sm text-red-600 dark:text-red-400">
            {t(`errors.${errorCode}`)}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="px-8 py-3 rounded-xl bg-green-600 text-white font-semibold hover:bg-green-700 disabled:opacity-60"
        >
          {t("request.send")}
        </button>
      </form>
    </section>
  );
}