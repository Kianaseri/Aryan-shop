import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import FormField from "../../components/formField/FormField";
import OrderDetails from "../../components/orderDetails/OrderDetails";
import { apiRequest } from "../../utils/apiRequest";
import "../auth/Auth.css";
import "./TrackOrder.css";

function TrackOrder() {
  const [searchParams] = useSearchParams();
  const [fields, setFields] = useState({
    code: searchParams.get("code") ?? "",
    phone: "",
  });
  const [order, setOrder] = useState(null);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;
    setFields((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    setOrder(null);

    try {
      const params = new URLSearchParams({
        code: fields.code.trim(),
        phone: fields.phone.trim(),
      });
      const { ok, status, data } = await apiRequest(
        `order.php?${params.toString()}`,
      );

      if (ok) {
        setOrder(data.order);
      } else if (status === 404) {
        setError(
          "سفارشی با این مشخصات پیدا نشد. کد و شماره‌ی موبایل را دوباره بررسی کنید.",
        );
      } else {
        setError("دریافت اطلاعات سفارش انجام نشد. لطفاً دوباره تلاش کنید.");
      }
    } catch (err) {
      console.error(err);
      setError("ارتباط با سرور برقرار نشد لطفا دوباره تلاش کنید");
    }

    setSubmitting(false);
  }

  return (
    <div className="auth track-order">
      <div className="auth__card">
        <h1 className="auth__title">پیگیری سفارش</h1>

        <form className="auth__form" onSubmit={handleSubmit} noValidate>
          <FormField
            id="track-code"
            name="code"
            label="کد پیگیری"
            hint="مثال: AR-1A2B3C4D"
            dir="ltr"
            value={fields.code}
            onChange={handleChange}
          />
          <FormField
            id="track-phone"
            name="phone"
            type="tel"
            inputMode="tel"
            label="شماره‌ی موبایل"
            hint="همان شماره‌ای که هنگام سفارش وارد کردید"
            dir="ltr"
            autoComplete="tel"
            value={fields.phone}
            onChange={handleChange}
          />

          {error && (
            <p className="auth__error" role="alert">
              {error}
            </p>
          )}

          <button type="submit" className="auth__submit" disabled={submitting}>
            {submitting ? "در حال جستجو..." : "پیگیری"}
          </button>
        </form>
      </div>

      {order && <OrderDetails order={order} />}
    </div>
  );
}

export default TrackOrder;
