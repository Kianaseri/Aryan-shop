import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import OrderDetails from "../../components/orderDetails/OrderDetails";
import { apiRequest } from "../../utils/apiRequest";
import "./AccountOrderDetail.css";

function AccountOrderDetail() {
  const { code } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchOrder() {
      try {
        setLoading(true);
        setError(null);
        setNotFound(false);

        const { ok, status, data } = await apiRequest(
          `order.php?code=${encodeURIComponent(code)}`,
          { signal: controller.signal },
        );

        if (status === 404) {
          setNotFound(true);
          return;
        }

        if (!ok) {
          setError("دریافت اطلاعات سفارش انجام نشد.");
          return;
        }

        setOrder(data.order);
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

    fetchOrder();
    return () => controller.abort();
  }, [code]);

  return (
    <div className="account-order">
      <Link to="/account/orders" className="account-order__back">
        بازگشت به سفارش‌های من
      </Link>

      {loading ? (
        <p>در حال بارگذاری...</p>
      ) : notFound ? (
        <p>سفارشی با این کد پیدا نشد.</p>
      ) : error ? (
        <p>{error}</p>
      ) : (
        <OrderDetails order={order} />
      )}
    </div>
  );
}

export default AccountOrderDetail;