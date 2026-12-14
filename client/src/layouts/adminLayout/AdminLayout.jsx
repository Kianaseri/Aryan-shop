import { NavLink, Outlet } from "react-router-dom";
import "./AdminLayout.css";

function AdminLayout() {
  return (
    <div className="admin">
      <h1 className="admin__title">پنل مدیریت</h1>

      <nav className="admin__nav" aria-label="منوی مدیریت">
        <NavLink to="/admin/orders" className="admin__link">
          سفارش‌ها
        </NavLink>
        <NavLink to="/admin/products" className="admin__link">
          محصولات
        </NavLink>
        <NavLink to="/admin/categories" className="admin__link">
          دسته‌بندی‌ها
        </NavLink>
        <NavLink to="/admin/banners" className="admin__link">
          بنرهای صفحه اصلی
        </NavLink>
      </nav>

      <Outlet />
    </div>
  );
}

export default AdminLayout;
