import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import FormField from "../../components/formField/FormField";
import useAuth from "../../hooks/useAuth";
import useCart from "../../hooks/useCart";
import { apiRequest } from "../../utils/apiRequest";
import { formatPrice } from "../../utils/formatPrice";
import { formatSize } from "../../utils/formatSize";
import "./Checkout.css";

function CheckoutForm({ user }) {
  const { items, totalPrice, clearCart, syncStock } = useCart();
  const navigate = useNavigate();
  const [fields, setFields] = useState({
    full_name: user?.full_name ?? "",
    phone: user?.phone ?? "",
    province: "",
    city: "",
    address: "",
    postal_code: "",
    note: "",
  });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  if (items.length === 0) {
    return (
      <div className="checkout">
        <h1 className="checkout__title">ثبت سفارش</h1>
        <div className="checkout__empty">
          <p>سبد خرید شما خالی است.</p>
          <Link to="/products" className="checkout__link-button">
            مشاهده‌ی محصولات
          </Link>
        </div>
      </div>
    );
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

    try {
      const { ok, status, data } = await apiRequest("create_order.php", {
        method: "POST",
        body: {
          customer: fields,
          items: items.map((item) => ({
            variant_id: item.variantId,
            quantity: item.quantity,
          })),
        },
      });

      if (ok) {
        navigate("/order/success", {
          replace: true,
          state: { code: data.order.code, total: data.order.total },
        });
        clearCart();
        return;
      }

      if (status === 422 && data?.errors) {
        setErrors(data.errors);
        setFormError("لطفاً خطاهای فرم را اصلاح کنید.");
      } else if (status === 409 && data?.items) {
        data.items.forEach((problem) =>
          syncStock(String(problem.variant_id), problem.available),
        );
        setFormError(
          "موجودی بعضی کالاها تغییر کرده و سبد خرید شما به‌روز شد. لطفاً سبد را بررسی کنید و دوباره تلاش کنید.",
        );
      } else {
        setFormError("ثبت سفارش انجام نشد. لطفاً دوباره تلاش کنید.");
      }
    } catch (err) {
      console.error(err);
      setFormError("ارتباط با سرور برقرار نشد لطفا دوباره تلاش کنید");
    }

    setSubmitting(false);
  }

  return (
    <div className="checkout">
      <h1 className="checkout__title">ثبت سفارش</h1>

      <div className="checkout__layout">
        <form className="checkout__form" onSubmit={handleSubmit} noValidate>
          <h2 className="checkout__heading">مشخصات و آدرس تحویل</h2>

          {!user && (
            <p className="checkout__hint">
              حساب کاربری ندارید؟ بدون ثبت‌نام هم می‌توانید سفارش دهید. اگر
              حساب دارید،{" "}
              <Link to="/login" state={{ from: { pathname: "/checkout" } }}>
                وارد شوید
              </Link>
              .
            </p>
          )}

          <FormField
            id="checkout-name"
            name="full_name"
            label="نام و نام خانوادگی"
            autoComplete="name"
            value={fields.full_name}
            onChange={handleChange}
            error={errors.full_name}
          />
          <FormField
            id="checkout-phone"
            name="phone"
            type="tel"
            inputMode="tel"
            label="شماره‌ی موبایل"
            dir="ltr"
            autoComplete="tel"
            value={fields.phone}
            onChange={handleChange}
            error={errors.phone}
          />

          <div className="checkout__row">
            <FormField
              id="checkout-province"
              name="province"
              label="استان"
              autoComplete="address-level1"
              value={fields.province}
              onChange={handleChange}
              error={errors.province}
            />
            <FormField
              id="checkout-city"
              name="city"
              label="شهر"
              autoComplete="address-level2"
              value={fields.city}
              onChange={handleChange}
              error={errors.city}
            />
          </div>

          <FormField
            id="checkout-address"
            name="address"
            label="آدرس کامل"
            multiline
            rows={3}
            autoComplete="street-address"
            value={fields.address}
            onChange={handleChange}
            error={errors.address}
          />
          <FormField
            id="checkout-postal"
            name="postal_code"
            inputMode="numeric"
            label="کد پستی (اختیاری)"
            dir="ltr"
            autoComplete="postal-code"
            value={fields.postal_code}
            onChange={handleChange}
            error={errors.postal_code}
          />
          <FormField
            id="checkout-note"
            name="note"
            label="توضیحات (اختیاری)"
            multiline
            rows={2}
            value={fields.note}
            onChange={handleChange}
            error={errors.note}
          />

          {formError && (
            <p className="checkout__error" role="alert">
              {formError}
            </p>
          )}

          <button
            type="submit"
            className="checkout__submit"
            disabled={submitting}
          >
            {submitting ? "در حال ثبت سفارش..." : "ثبت سفارش"}
          </button>
        </form>

        <aside className="checkout-summary" aria-label="خلاصه‌ی سفارش">
          <h2 className="checkout__heading">خلاصه‌ی سفارش</h2>

          <ul className="checkout-summary__list">
            {items.map((item) => (
              <li key={item.key} className="checkout-summary__item">
                <div>
                  <p className="checkout-summary__name">{item.name}</p>
                  <p className="checkout-summary__meta">
                    سایز {formatSize(item.size)} · {item.colorName} ·{" "}
                    {item.quantity.toLocaleString("fa-IR")} عدد
                  </p>
                </div>
                <p className="checkout-summary__price">
                  {formatPrice(item.price * item.quantity)}
                </p>
              </li>
            ))}
          </ul>

          <p className="checkout-summary__total">
            <span>جمع کل</span>
            <span>{formatPrice(totalPrice)}</span>
          </p>

          <Link to="/cart" className="checkout-summary__edit">
            ویرایش سبد خرید
          </Link>
        </aside>
      </div>
    </div>
  );
}

function Checkout() {
  const { user, loading } = useAuth();

  if (loading) {
    return <p>در حال بارگذاری...</p>;
  }

  return <CheckoutForm user={user} />;
}

export default Checkout;