import { NavLink, Outlet } from "react-router-dom";
import "./AdminLayout.css";

const LINKS = [
  { to: "/admin", label: "نمای کلی", end: true },
  { to: "/admin/orders", label: "سفارش‌ها" },
  { to: "/admin/products", label: "محصولات" },
  { to: "/admin/inventory", label: "انبار و موجودی" },
  { to: "/admin/customers", label: "مشتریان" },
  { to: "/admin/reports", label: "گزارش‌ها" },
  { to: "/admin/categories", label: "دسته‌بندی‌ها" },
  { to: "/admin/banners", label: "بنرهای صفحه اصلی" },
];

function AdminLayout() {
  return <div className="admin"><header className="admin__header"><div><h1 className="admin__title">پنل مدیریت آریان‌شاپ</h1><p>مدیریت و بررسی عملکرد فروشگاه</p></div></header><div className="admin__body"><aside className="admin__sidebar"><span className="admin__menu-title">منوی مدیریت</span><nav className="admin__nav" aria-label="منوی مدیریت">{LINKS.map((link)=><NavLink key={link.to} to={link.to} end={link.end} className="admin__link">{link.label}</NavLink>)}</nav></aside><main className="admin__content"><Outlet /></main></div></div>;
}
export default AdminLayout;
