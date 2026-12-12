import { useNavigate } from "react-router-dom";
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

        <button
          type="button"
          className="account__logout"
          onClick={handleLogout}
        >
          خروج از حساب
        </button>
      </section>

      <p className="account__note">
        سفارش‌های شما بعد از ساخت بخش سفارش‌ها اینجا نمایش داده می‌شود.
      </p>
    </div>
  );
}

export default Account;