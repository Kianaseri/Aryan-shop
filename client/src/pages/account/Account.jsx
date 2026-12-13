import { Link, useNavigate } from "react-router-dom";
import ChangePasswordForm from "../../components/changePasswordForm/ChangePasswordForm";
import useAuth from "../../hooks/useAuth";
import "./Account.css";

function Account() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    navigate("/");
    logout();
  }

  return (
    <div className="account">
      <h1 className="account__title">حساب کاربری</h1>

      <section className="account__card" aria-label="اطلاعات حساب">
        <dl className="account__rows">
          <div className="account__row">
            <dt>نام</dt>
            <dd>{user.full_name}</dd>
          </div>
          <div className="account__row">
            <dt>موبایل</dt>
            <dd dir="ltr">{user.phone}</dd>
          </div>
          {user.email && (
            <div className="account__row">
              <dt>ایمیل</dt>
              <dd dir="ltr">{user.email}</dd>
            </div>
          )}
        </dl>

        <div className="account__links">
          <Link to="/account/orders" className="account__link">
            سفارش‌های من
          </Link>
          {user.role === "admin" && (
            <Link to="/admin" className="account__link">
              پنل مدیریت
            </Link>
          )}
        </div>

        <button
          type="button"
          className="account__logout"
          onClick={handleLogout}
        >
          خروج از حساب
        </button>
      </section>

      <ChangePasswordForm />
    </div>
  );
}

export default Account;