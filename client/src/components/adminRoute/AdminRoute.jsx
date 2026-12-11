import { Link, Navigate, Outlet, useLocation } from "react-router-dom";
import useAuth from "../../hooks/useAuth";

function AdminRoute() {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <p>در حال بررسی دسترسی...</p>;
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (user.role !== "admin") {
    return (
      <div style={{ padding: "32px 16px", textAlign: "center" }}>
        <p>شما به این بخش دسترسی ندارید.</p>
        <Link to="/">بازگشت به صفحه‌ی اصلی</Link>
      </div>
    );
  }

  return <Outlet />;
}

export default AdminRoute;