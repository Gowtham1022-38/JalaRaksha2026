
import { useState } from "react";
import { Droplets, Mail, LockKeyhole } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { api } from "../services/api";
import { useLanguage } from "../contexts/LanguageContext";

export default function Login() {
  const navigate = useNavigate();
  const { language, setLanguage, t } = useLanguage();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const data = await api("/auth/login", {
        method: "POST",
        body: JSON.stringify(form),
      });

      localStorage.setItem("jalaraksha_token", data.token);
      localStorage.setItem("jalaraksha_user", JSON.stringify(data.user));

      navigate("/", { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <form className="login-card" onSubmit={submit}>
        <div className="login-brand">
          <Droplets />
          <div>
            <strong>JalaRaksha</strong>
            <span>{t("brand.tagline")}</span>
          </div>
        </div>

        <label className="language-control login-language"><span>{t("login.language")}</span><select value={language} onChange={(event) => setLanguage(event.target.value)} aria-label={t("login.language")}><option value="en">English</option><option value="te">తెలుగు</option></select></label>

        <h1>{t("login.welcome")}</h1>
        <p>{t("login.description")}</p>

        <label className="login-field">
          {t("login.email")}
          <div className="login-input-wrap">
            <Mail aria-hidden="true" />
            <input
              type="email"
              value={form.email}
              onChange={(e) =>
                setForm({ ...form, email: e.target.value })
              }
              required
            />
          </div>
        </label>

        <label className="login-field">
          {t("login.password")}
          <div className="login-input-wrap">
            <LockKeyhole aria-hidden="true" />
            <input
              type="password"
              value={form.password}
              onChange={(e) =>
                setForm({ ...form, password: e.target.value })
              }
              required
            />
          </div>
        </label>

        {error && <div className="analysis-error" role="alert">{error}</div>}

        <button className="primary-button" disabled={loading}>
          {loading ? t("login.signingIn") : t("login.signIn")}
        </button>
      </form>
    </div>
  );
}
