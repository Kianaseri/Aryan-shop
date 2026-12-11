import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import FormField from "../../../components/formField/FormField";
import Pagination from "../../../components/pagination/Pagination";
import { apiRequest } from "../../../utils/apiRequest";
import { formatDate } from "../../../utils/formatDate";
import { formatPrice } from "../../../utils/formatPrice";
import { ORDER_STATUSES, getStatusLabel } from "../../../utils/orderStatus";
import "./AdminOrders.css";

function AdminOrders() {
  const [searchParams, setSearchParams] = useSearchParams();
  const status = searchParams.get("status") || "";
  const q = searchParams.get("q") || "";
  const page = Math.max(1, Number(searchParams.get("page")) || 1);

  const [search, setSearch] = useState(q);
  const [orders, setOrders] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    totalPages: 1,
    total: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchOrders() {
      try {
        setLoading(true);
        setError(null);

        const params = new URLSearchParams();
        if (status) params.set("status", status);
        if (q) params.set("q", q);
        if (page > 1) params.set("page", page);
        const query = params.toString();

        const {
          ok,
          status: httpStatus,
          data,
        } = await apiRequest(`admin/orders.php${query ? `?${query}` : ""}`, {
          signal: controller.signal,
        });

        if (!ok) {
          setError(
            httpStatus === 401 || httpStatus === 403
              ? "شما به این بخش دسترسی ندارید."
              : "دریافت سفارش‌ها انجام نشد.",
          );
          return;
        }

        setOrders(data.items);
        setPagination({
          page: data.page,
          totalPages: data.totalPages,
          total: data.total,
        });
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
  }, [status, q, page]);

  function updateParams(changes) {
    const params = new URLSearchParams(searchParams);

    Object.entries(changes).forEach(([key, value]) => {
      if (value) {
        params.set(key, value);
      } else {
        params.delete(key);
      }
    });

    params.delete("page");
    setSearchParams(params);
  }

  function handleSearch(event) {
    event.preventDefault();
    updateParams({ q: search.trim() });
  }

  function handleStatusChange(event) {
    updateParams({ status: event.target.value });
  }

  return (
    <section className="admin-orders">
      <form
        className="admin-orders__filters"
        onSubmit={handleSearch}
        role="search"
      >
        <FormField
          id="admin-orders-q"
          name="q"
          label="جستجو (کد، نام یا موبایل)"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />

        <div className="admin-orders__field">
          <label htmlFor="admin-orders-status" className="admin-orders__label">
            وضعیت
          </label>
          <select
            id="admin-orders-status"
            className="admin-orders__select"
            value={status}
            onChange={handleStatusChange}
          >
            <option value="">همه</option>
            {ORDER_STATUSES.map((option) => (
              <option key={option} value={option}>
                {getStatusLabel(option)}
              </option>
            ))}
          </select>
        </div>

        <button type="submit" className="admin-orders__submit">
          جستجو
        </button>
      </form>

      {loading ? (
        <p>در حال بارگذاری...</p>
      ) : error ? (
        <p>{error}</p>
      ) : orders.length === 0 ? (
        <p>سفارشی پیدا نشد.</p>
      ) : (
        <>
          <p className="admin-orders__count">
            {pagination.total.toLocaleString("fa-IR")} سفارش
          </p>

          <ul className="admin-orders__list">
            {orders.map((order) => (
              <li key={order.public_code}>
                <Link
                  to={`/admin/orders/${encodeURIComponent(order.public_code)}`}
                  className="admin-order-card"
                >
                  <div className="admin-order-card__main">
                    <p className="admin-order-card__code" dir="ltr">
                      {order.public_code}
                    </p>
                    <p>{order.customer_name}</p>
                    <p dir="ltr" className="admin-order-card__phone">
                      {order.customer_phone}
                    </p>
                  </div>

                  <div className="admin-order-card__side">
                    <span className="admin-order-card__status">
                      {getStatusLabel(order.status)}
                    </span>
                    <p className="admin-order-card__total">
                      {formatPrice(order.total)}
                    </p>
                    <p className="admin-order-card__date">
                      {formatDate(order.created_at)} ·{" "}
                      {Number(order.items_count).toLocaleString("fa-IR")} عدد
                    </p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>

          <Pagination
            page={pagination.page}
            totalPages={pagination.totalPages}
          />
        </>
      )}
    </section>
  );
}

export default AdminOrders;