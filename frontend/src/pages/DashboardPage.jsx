import { useCallback, useEffect, useState } from "react";
import { useLanguage } from "../context/LanguageContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { api } from "../api.js";
import { toErrorCode } from "../errors.js";
import { anbarAreas } from "../data/options.js";

const TABS = ["pending", "approved", "suspended"];

function AdminDashboard() {
  const { t, lang } = useLanguage();
  const { token, logout } = useAuth();
  const [tab, setTab] = useState("pending");
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorCode, setErrorCode] = useState("");
  const [busyId, setBusyId] = useState(null);

  const areaName = (id) => {
    const a = anbarAreas.find((x) => x.id === id);
    return a ? (lang === "ar" ? a.ar : a.en) : id;
  };

  const load = useCallback(async () => {
    setLoading(true);
    setErrorCode("");
    try {
      const data = await api(`/admin/users?role=engineer&status=${tab}`, { token });
      setUsers(data.users);
    } catch (err) {
      if (err.status === 401) return logout();
      setErrorCode(toErrorCode(err));
    } finally {
      setLoading(false);
    }
  }, [tab, token]);

  useEffect(() => {
    load();
  }, [load]);

  const changeStatus = async (id, status) => {
    setBusyId(id);
    setErrorCode("");
    try {
      await api(`/admin/users/${id}/status`, {
        method: "PATCH",
        body: { status },
        token,
      });
      setUsers((list) => list.filter((u) => u._id !== id));
    } catch (err) {
      if (err.status === 401) return logout();
      setErrorCode(toErrorCode(err));
    } finally {
      setBusyId(null);
    }
  };

  const btn = "px-4 py-2 rounded-xl text-sm font-semibold text-white disabled:opacity-60";

  return (
    <section className="max-w-4xl mx-auto px-4 py-8 flex flex-col gap-6">
      <h1 className="text-2xl md:text-3xl font-bold text-center text-green-700 dark:text-green-400">
        {t("dashboard.adminTitle")}
      </h1>

      <div className="flex justify-center gap-2 flex-wrap">
        {TABS.map((s) => (
          <button
            key={s}
            onClick={() => setTab(s)}
            className={`px-4 py-2 rounded-xl text-sm font-semibold border ${
              tab === s
                ? "bg-green-600 text-white border-green-600"
                : "border-green-300 dark:border-gray-600 text-gray-700 dark:text-gray-200"
            }`}
          >
            {t(`dashboard.${s}`)}
          </button>
        ))}
      </div>

      {errorCode && (
        <p role="alert" className="text-center text-sm text-red-600 dark:text-red-400">
          {t(`errors.${errorCode}`)}
        </p>
      )}

      {!loading && users.length === 0 && !errorCode && (
        <p className="text-center text-gray-600 dark:text-gray-400 py-10">
          {t("dashboard.noEngineers")}
        </p>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {users.map((u) => (
          <div
            key={u._id}
            className="flex flex-col gap-3 rounded-2xl border border-green-200 dark:border-gray-700 bg-white/70 dark:bg-gray-800/70 backdrop-blur p-4"
          >
            <div className="flex flex-col">
              <span className="font-semibold text-gray-800 dark:text-gray-100">
                {u.fullName}
              </span>
              <span className="text-sm text-gray-600 dark:text-gray-400">
                {t(`specializations.${u.specialization}`)} ·{" "}
                {t(`subSpecializations.${u.subSpecialization}`)}
              </span>
            </div>

            <div className="text-sm text-gray-700 dark:text-gray-300 flex flex-col gap-1">
              <span dir="ltr" className="text-start">{u.phone}</span>
              <span dir="ltr" className="text-start break-all">{u.email}</span>
              <span>
                {t("form.area")}: {areaName(u.area)}
              </span>
              <span>
                {t("form.experience")}: {u.experience}
              </span>
              {u.about && <span className="whitespace-pre-wrap break-words">{u.about}</span>}
            </div>

            <div className="flex gap-2">
              {tab !== "approved" && (
                <button
                  disabled={busyId === u._id}
                  onClick={() => changeStatus(u._id, "approved")}
                  className={`${btn} bg-green-600 hover:bg-green-700`}
                >
                  {t("dashboard.approve")}
                </button>
              )}
              {tab !== "suspended" && (
                <button
                  disabled={busyId === u._id}
                  onClick={() => changeStatus(u._id, "suspended")}
                  className={`${btn} bg-red-600 hover:bg-red-700`}
                >
                  {t("dashboard.suspend")}
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function EngineerDashboard() {
  const { t } = useLanguage();
  const { token, user, logout } = useAuth();
  const [status, setStatus] = useState(user.status);

  useEffect(() => {
    let alive = true;
    api("/auth/me", { token })
      .then((d) => alive && setStatus(d.user.status))
      .catch((err) => {
        if (err.status === 401) logout();
      });
    return () => {
      alive = false;
    };
  }, [token]);

  const approved = status === "approved";

  return (
    <section className="max-w-xl mx-auto px-4 py-10 flex flex-col items-center gap-6 text-center">
      <h1 className="text-2xl md:text-3xl font-bold text-green-700 dark:text-green-400">
        {user.fullName}
      </h1>
      <p
        className={`rounded-2xl border p-4 text-lg ${
          approved
            ? "border-green-300 text-green-700 dark:text-green-400"
            : "border-amber-300 text-amber-700 dark:text-amber-400"
        }`}
      >
        {approved ? t("dashboard.engineerApproved") : t("dashboard.engineerPending")}
      </p>
    </section>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  return user.role === "admin" ? <AdminDashboard /> : <EngineerDashboard />;
}