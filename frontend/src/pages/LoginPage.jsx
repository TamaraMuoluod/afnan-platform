import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useLanguage } from "../context/LanguageContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";

const inputClass =
  "w-full rounded-xl border border-green-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-4 py-2.5 text-gray-800 dark:text-gray-100 outline-none focus:border-green-600";

const KNOWN_ERRORS = ["INVALID_CREDENTIALS", "TOO_MANY_ATTEMPTS", "ACCOUNT_SUSPENDED"];

export default function LoginPage() {
  const { t } = useLanguage();
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorCode, setErrorCode] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setErrorCode("");
    setLoading(true);
    try {
      const user = await login(email, password);
      navigate(user.role === "client" ? "/engineers" : "/dashboard", {
        replace: true,
      });
    } catch (err) {
      setErrorCode(KNOWN_ERRORS.includes(err.code) ? err.code : "SERVER_ERROR");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="max-w-md mx-auto px-4 py-10 flex flex-col gap-6">
      <img src="/logo-mark.png" alt="Afnan" className="h-20 w-auto mx-auto" />

      <h1 className="text-2xl md:text-3xl font-bold text-center text-green-700 dark:text-green-400">
        {t("nav.login")}
      </h1>

      <form
        onSubmit={onSubmit}
        className="flex flex-col gap-4 rounded-2xl border border-green-200 dark:border-gray-700 bg-white/70 dark:bg-gray-800/70 backdrop-blur p-5 md:p-6"
      >
        <label className="flex flex-col gap-1">
          <span className="text-sm text-gray-700 dark:text-gray-300">
            {t("form.email")}
          </span>
          <input
            type="email"
            autoComplete="username"
            className={inputClass}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </label>

        <label className="flex flex-col gap-1">
          <span className="text-sm text-gray-700 dark:text-gray-300">
            {t("form.password")}
          </span>
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              className={`${inputClass} pe-12`}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword((s) => !s)}
              className="absolute end-3 top-1/2 -translate-y-1/2 text-lg"
            >
              {showPassword ? "🙈" : "👁"}
            </button>
          </div>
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
          {t("nav.login")}
        </button>
      </form>
    </section>
  );
}