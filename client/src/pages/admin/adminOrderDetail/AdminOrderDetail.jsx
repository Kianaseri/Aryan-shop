import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import OrderDetails from "../../../components/orderDetails/OrderDetails";
import { apiRequest } from "../../../utils/apiRequest";
import { getStatusActionLabel } from "../../../utils/orderStatus";
import "./AdminOrderDetail.css";

function AdminOrderDetail() {
  const { code } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState(null);
  const [actionError, setActionError] = useState(null);
  const [updating, setUpdating] = useState(false);
  const [confirmingCancel, setConfirmingCancel] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchOrder() {
      try {
        setLoading(true);
        setError(null);
        setNotFound(false);
        setConfirmingCancel(false);

        const {
          ok,
          status,
          data,
        } = await apiRequest(
          `admin/order.php?code=${encodeURIComponent(code)}`,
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

  async function changeStatus(newStatus) {
    setUpdating(true);
    setActionError(null);

    try {
      const { ok, data } = await apiRequest("admin/update_order_status.php", {
        method: "POST",
        body: { code, status: newStatus },
      });

      if (ok) {
        setOrder((prev) => ({
          ...prev,
          status: data.status,
          allowed_next: data.allowed_next,
        }));
        setConfirmingCancel(false);
      } else {
        setActionError(
          "تغییر وضعیت انجام نشد. صفحه را تازه کنید و دوباره تلاش کنید.",
        );
      }
    } catch (err) {
      console.error(err);
      setActionError("ارتباط با سرور برقرار نشد لطفا دوباره تلاش کنید");
    }

    setUpdating(false);
  }

  if (loading) {
    return <p>در حال بارگذاری...</p>;
  }

  if (notFound) {
    return (
      <div className="admin-order">
        <p>سفارشی با این کد پیدا نشد.</p>
        <Link to="/admin/orders">بازگشت به سفارش‌ها</Link>
      </div>
    );
  }

  if (error) {
    return <p>{error}</p>;
  }

  const nextStatuses = order.allowed_next.filter(
    (status) => status !== "cancelled",
  );
  const canCancel = order.allowed_next.includes("cancelled");

  return (
    <div className="admin-order">
      <Link to="/admin/orders" className="admin-order__back">
        بازگشت به سفارش‌ها
      </Link>

      <OrderDetails order={order} />

      <section className="admin-order__actions" aria-label="تغییر وضعیت">
        <h2 className="admin-order__heading">تغییر وضعیت</h2>

        {order.allowed_next.length === 0 && (
          <p>این سفارش در وضعیت نهایی است و دیگر تغییر نمی‌کند.</p>
        )}

        {nextStatuses.map((status) => (
          <button
            key={status}
            type="button"
            className="admin-order__button"
            onClick={() => changeStatus(status)}
            disabled={updating}
          >
            {getStatusActionLabel(status)}
          </button>
        ))}

        {canCancel && !confirmingCancel && (
          <button
            type="button"
            className="admin-order__button admin-order__button--danger"
            onClick={() => setConfirmingCancel(true)}
            disabled={updating}
          >
            {getStatusActionLabel("cancelled")}
          </button>
        )}

        {canCancel && confirmingCancel && (
          <div className="admin-order__confirm" role="alert">
            <p>
              با لغو سفارش، موجودی کالاها به انبار برمی‌گردد و این کار قابل
              بازگشت نیست. مطمئنید؟
            </p>
            <div className="admin-order__confirm-buttons">
              <button
                type="button"
                className="admin-order__button admin-order__button--danger"
                onClick={() => changeStatus("cancelled")}
                disabled={updating}
              >
                بله، لغو شود
              </button>
              <button
                type="button"
                className="admin-order__button"
                onClick={() => setConfirmingCancel(false)}
                disabled={updating}
              >
                انصراف
              </button>
            </div>
          </div>
        )}

        {actionError && (
          <p className="admin-order__error" role="alert">
            {actionError}
          </p>
        )}
      </section>
    </div>
  );
}

export default AdminOrderDetail;