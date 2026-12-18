import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../../../utils/apiRequest";
import { formatPrice } from "../../../utils/formatPrice";
import "../adminManagement.css";

const STATUS = { pending_payment: "در انتظار پرداخت", paid: "پرداخت شده", processing: "در حال آماده‌سازی", shipped: "ارسال شده", delivered: "تحویل شده", cancelled: "لغو شده" };
const money = (value) => formatPrice(Number(value || 0));
const date = (value) => new Date(value.replace(" ", "T")).toLocaleDateString("fa-IR");

function AdminDashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    apiRequest("admin/dashboard.php", { signal: controller.signal }).then(({ ok, data: result }) => {
      if (!ok) throw new Error("دریافت آمار انجام نشد");
      setData(result);
    }).catch((err) => { if (err.name !== "AbortError") setError(err.message); });
    return () => controller.abort();
  }, []);

  if (error) return <p className="admin-management__message">{error}</p>;
  if (!data) return <p className="admin-management__message">در حال دریافت آمار فروشگاه...</p>;
  const cards = [
    ["مجموع فروش تأییدشده", money(data.summary.sales)],
    ["کل سفارش‌ها", Number(data.summary.orders).toLocaleString("fa-IR")],
    ["محصولات فعال", Number(data.summary.active_products).toLocaleString("fa-IR")],
    ["سفارش‌های تحویل‌شده", Number(data.summary.delivered).toLocaleString("fa-IR")],
  ];
  const maxRevenue = Math.max(1, ...data.daily_sales.map((item) => Number(item.revenue)));
  return <section className="admin-management">
    <div className="admin-management__heading"><div><h2>نمای کلی فروشگاه</h2><p>خلاصه‌ای از وضعیت فروش و سفارش‌های آریان‌شاپ</p></div><Link to="/admin/reports" className="admin-management__action">مشاهده گزارش‌ها</Link></div>
    <div className="admin-management__stats">{cards.map(([label, value]) => <article className="admin-management__stat" key={label}><span>{label}</span><strong>{value}</strong></article>)}</div>
    <div className="admin-management__grid">
      <section className="admin-management__panel admin-management__panel--wide"><h3>آمار فروش روزانه</h3><p className="admin-management__muted">۱۴ روز اخیر · مبالغ به تومان</p><div className="admin-management__chart">{data.daily_sales.map((item) => <div className="admin-management__bar" key={item.day} title={`${item.day}: ${money(item.revenue)}`}><span style={{ height: `${Math.max(3, Number(item.revenue) / maxRevenue * 100)}%` }}></span><small>{new Date(`${item.day}T12:00:00`).toLocaleDateString("fa-IR", { day: "numeric", month: "short" })}</small></div>)}</div></section>
      <section className="admin-management__panel"><h3>پرفروش‌ترین محصولات</h3>{data.best_sellers.length ? <ol className="admin-management__rank">{data.best_sellers.map((item, index) => <li key={`${item.product_name}-${index}`}><span>{item.product_name}</span><strong>{Number(item.quantity).toLocaleString("fa-IR")} عدد</strong></li>)}</ol> : <p className="admin-management__muted">هنوز فروشی ثبت نشده است.</p>}</section>
      <section className="admin-management__panel admin-management__panel--wide"><div className="admin-management__panel-heading"><h3>آخرین سفارش‌ها</h3><Link to="/admin/orders">همه سفارش‌ها</Link></div>{data.recent_orders.length ? <div className="admin-management__table-wrap"><table><thead><tr><th>کد سفارش</th><th>مشتری</th><th>وضعیت</th><th>مبلغ</th><th>تاریخ</th></tr></thead><tbody>{data.recent_orders.map((order) => <tr key={order.public_code}><td><Link to={`/admin/orders/${order.public_code}`} dir="ltr">{order.public_code}</Link></td><td>{order.customer_name}</td><td>{STATUS[order.status] || order.status}</td><td>{money(order.total)}</td><td>{date(order.created_at)}</td></tr>)}</tbody></table></div> : <p className="admin-management__muted">سفارشی ثبت نشده است.</p>}</section>
    </div>
  </section>;
}
export default AdminDashboard;
