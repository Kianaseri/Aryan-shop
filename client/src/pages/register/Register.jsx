import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import FormField from "../../components/formField/FormField";
import useAuth from "../../hooks/useAuth";
import "../auth/Auth.css";

function Register() {
  const { user, loading, register } = useAuth();
  const [fields, setFields] = useState({
    full_name: "",
    phone: "",
    email: "",
    password: "",
  });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  if (!loading && user) {
    return <Navigate to="/account" replace />;
  }

  function handleChange(event) {
    const { name, value } = event.target;
    setFields((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setErrors({});
    setFormError(null);

    const result = await register(fields);

    if (!result.ok) {
      setSubmitting(false);
      setErrors(result.errors);
      setFormError(result.error);
    }
  }

  return (
    <div className="auth">
      <div className="auth__card">
        <h1 className="auth__title">ثبت‌نام</h1>

        <form className="auth__form" onSubmit={handleSubmit} noValidate>
          <FormField
            id="register-name"
            name="full_name"
            label="نام و نام خانوادگی"
            autoComplete="name"
            value={fields.full_name}
            onChange={handleChange}
            error={errors.full_name}
          />
          <FormField
            id="register-phone"
            name="phone"
            type="tel"
            inputMode="tel"
            label="شماره‌ی موبایل"
            hint="مثال: ۰۹۱۲۳۴۵۶۷۸۹"
            dir="ltr"
            autoComplete="tel"
            value={fields.phone}
            onChange={handleChange}
            error={errors.phone}
          />
          <FormField
            id="register-email"
            name="email"
            type="email"
            label="ایمیل (اختیاری)"
            dir="ltr"
            autoComplete="email"
            value={fields.email}
            onChange={handleChange}
            error={errors.email}
          />
          <FormField
            id="register-password"
            name="password"
            type="password"
            label="رمز عبور"
            hint="حداقل ۸ کاراکتر"
            dir="ltr"
            autoComplete="new-password"
            value={fields.password}
            onChange={handleChange}
            error={errors.password}
          />

          {formError && (
            <p className="auth__error" role="alert">
              {formError}
            </p>
          )}

          <button type="submit" className="auth__submit" disabled={submitting}>
            {submitting ? "در حال ثبت‌نام..." : "ثبت‌نام"}
          </button>
        </form>

        <p className="auth__switch">
          قبلاً ثبت‌نام کرده‌اید؟ <Link to="/login">ورود</Link>
        </p>
      </div>
    </div>
  );
}

export default Register;