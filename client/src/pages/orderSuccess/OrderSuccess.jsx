import { Link, Navigate, useLocation } from "react-router-dom";
import { formatPrice } from "../../utils/formatPrice";
import "../auth/Auth.css";
import "./OrderSuccess.css";

function OrderSuccess() {
  const location = useLocation();
  const order = location.state;

  if (!order?.code) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="auth">
      <div className="auth__card order-success">
        <h1 className="auth__title">سفارش شما ثبت شد</h1>

        <p>کد پیگیری سفارش:</p>
        <p className="order-success__code" dir="ltr">
          {order.code}
        </p>
        <p>مبلغ سفارش: {formatPrice(order.total)}</p>

        <p className="order-success__note">
          این کد را نگه دارید. برای پیگیری سفارش به کد و شماره‌ی موبایل خود
          نیاز دارید. پرداخت آنلاین هنوز فعال نشده و وضعیت سفارش «در انتظار
          پرداخت» است.
        </p>

        <Link
          to={`/track-order?code=${encodeURIComponent(order.code)}`}
          className="auth__submit order-success__button"
        >
          پیگیری سفارش
        </Link>
        <Link to="/products" className="order-success__link">
          ادامه‌ی خرید
        </Link>
      </div>
    </div>
  );
}

export default OrderSuccess;