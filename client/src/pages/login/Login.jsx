import { useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import FormField from "../../components/formField/FormField";
import useAuth from "../../hooks/useAuth";
import "../auth/Auth.css";

function Login() {
  const { user, loading, login } = useAuth();
  const location = useLocation();
  const [fields, setFields] = useState({ email: "", password: "" });
  const [formError, setFormError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const from = location.state?.from?.pathname || "/account";

  if (!loading && user) {
    return <Navigate to={from} replace />;
  }

  function handleChange(event) {
    const { name, value } = event.target;
    setFields((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setFormError(null);

    const result = await login(fields.email, fields.password);

    if (!result.ok) {
      setSubmitting(false);
      setFormError(result.error ?? "ورود ناموفق بود");
    }
  }

  return (
    <div className="auth">
      <div className="auth__card">
        <h1 className="auth__title">ورود</h1>

        <form className="auth__form" onSubmit={handleSubmit} noValidate>
          <FormField
            id="login-email"
            name="email"
            type="email"
            label="ایمیل"
            dir="ltr"
            autoComplete="email"
            value={fields.email}
            onChange={handleChange}
          />
          <FormField
            id="login-password"
            name="password"
            type="password"
            label="رمز عبور"
            dir="ltr"
            autoComplete="current-password"
            value={fields.password}
            onChange={handleChange}
          />

          {formError && (
            <p className="auth__error" role="alert">
              {formError}
            </p>
          )}

          <button type="submit" className="auth__submit" disabled={submitting}>
            {submitting ? "در حال ورود..." : "ورود"}
          </button>
        </form>

        <p className="auth__switch">
          حساب کاربری ندارید؟ <Link to="/register">ثبت‌نام</Link>
        </p>
      </div>
    </div>
  );
}

export default Login;