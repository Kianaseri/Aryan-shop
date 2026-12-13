import { useState } from "react";
import FormField from "../formField/FormField";
import { apiRequest } from "../../utils/apiRequest";
import "./ChangePasswordForm.css";

const EMPTY_FIELDS = {
  current_password: "",
  new_password: "",
  confirm_password: "",
};

function ChangePasswordForm() {
  const [fields, setFields] = useState(EMPTY_FIELDS);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;
    setFields((prev) => ({ ...prev, [name]: value }));
    setSuccess(false);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setErrors({});
    setFormError(null);
    setSuccess(false);

    if (fields.new_password !== fields.confirm_password) {
      setErrors({ confirm_password: "تکرار رمز با رمز جدید یکی نیست" });
      return;
    }

    setSubmitting(true);

    try {
      const { ok, status, data } = await apiRequest("change_password.php", {
        method: "POST",
        body: {
          current_password: fields.current_password,
          new_password: fields.new_password,
        },
      });

      if (ok) {
        setFields(EMPTY_FIELDS);
        setSuccess(true);
      } else if (status === 422 && data?.errors) {
        setErrors(data.errors);
      } else if (status === 429) {
        setFormError(data?.error ?? "تلاش‌های ناموفق زیاد بود.");
      } else if (status === 401) {
        setFormError("نشست شما منقضی شده است. دوباره وارد شوید.");
      } else {
        setFormError("تغییر رمز انجام نشد. لطفاً دوباره تلاش کنید.");
      }
    } catch (err) {
      console.error(err);
      setFormError("ارتباط با سرور برقرار نشد لطفا دوباره تلاش کنید");
    }

    setSubmitting(false);
  }

  return (
    <form className="change-password" onSubmit={handleSubmit} noValidate>
      <h2 className="change-password__title">تغییر رمز عبور</h2>

      <FormField
        id="current-password"
        name="current_password"
        type="password"
        label="رمز عبور فعلی"
        dir="ltr"
        autoComplete="current-password"
        value={fields.current_password}
        onChange={handleChange}
        error={errors.current_password}
      />
      <FormField
        id="new-password"
        name="new_password"
        type="password"
        label="رمز عبور جدید"
        hint="حداقل ۸ کاراکتر"
        dir="ltr"
        autoComplete="new-password"
        value={fields.new_password}
        onChange={handleChange}
        error={errors.new_password}
      />
      <FormField
        id="confirm-password"
        name="confirm_password"
        type="password"
        label="تکرار رمز عبور جدید"
        dir="ltr"
        autoComplete="new-password"
        value={fields.confirm_password}
        onChange={handleChange}
        error={errors.confirm_password}
      />

      {formError && (
        <p className="change-password__error" role="alert">
          {formError}
        </p>
      )}

      {success && (
        <p className="change-password__success" role="status">
          رمز عبور شما با موفقیت تغییر کرد.
        </p>
      )}

      <button
        type="submit"
        className="change-password__submit"
        disabled={submitting}
      >
        {submitting ? "در حال ذخیره..." : "تغییر رمز عبور"}
      </button>
    </form>
  );
}

export default ChangePasswordForm;
