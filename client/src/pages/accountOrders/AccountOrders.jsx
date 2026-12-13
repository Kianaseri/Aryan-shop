import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../../utils/apiRequest";
import { formatDate } from "../../utils/formatDate";
import { formatPrice } from "../../utils/formatPrice";
import { getStatusLabel } from "../../utils/orderStatus";
import "./AccountOrders.css";

function AccountOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchOrders() {
      try {
        const { ok, data } = await apiRequest("my_orders.php", {
          signal: controller.signal,
        });

        if (!ok) {
          setError("دریافت سفارش‌ها انجام نشد.");
          return;
        }

        setOrders(data.items);
      } catch (err) {
        if (err.name === "AbortError") return;
        console.error(err);
        setError("ارتباط با سرور برقرار نشد لطفا دوباره تلاش کنید");
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchOrders();
    return () => controller.abort();
  }, []);

  return (
    <div className="account-orders">
      <h1 className="account-orders__title">سفارش‌های من</h1>

      {loading ? (
        <p>در حال بارگذاری...</p>
      ) : error ? (
        <p>{error}</p>
      ) : orders.length === 0 ? (
        <div className="account-orders__empty">
          <p>هنوز سفارشی ثبت نکرده‌اید.</p>
          <Link to="/products" className="account-orders__button">
            مشاهده‌ی محصولات
          </Link>
        </div>
      ) : (
        <ul className="account-orders__list">
          {orders.map((order) => (
            <li key={order.public_code}>
              <Link
                to={`/account/orders/${encodeURIComponent(order.public_code)}`}
                className="account-order-card"
              >
                <div className="account-order-card__main">
                  <p className="account-order-card__code" dir="ltr">
                    {order.public_code}
                  </p>
                  <p className="account-order-card__date">
                    {formatDate(order.created_at)} ·{" "}
                    {Number(order.items_count).toLocaleString("fa-IR")} عدد
                  </p>
                </div>

                <div className="account-order-card__side">
                  <span className="account-order-card__status">
                    {getStatusLabel(order.status)}
                  </span>
                  <p className="account-order-card__total">
                    {formatPrice(order.total)}
                  </p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default AccountOrders;