import { Link } from "react-router-dom";
import useAuth from "../../hooks/useAuth";
import "./AccountButton.css";

function AccountButton() {
  const { user, loading } = useAuth();
  const to = user ? "/account" : "/login";
  const label = user ? "حساب کاربری" : "ورود یا ثبت‌نام";
  const text = user ? user.full_name.split(" ")[0] : "ورود";

  return (
    <Link to={to} className="account-button" aria-label={label}>
      <svg
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="12" cy="8" r="4" />
        <path d="M4 21a8 8 0 0 1 16 0" />
      </svg>
      {!loading && <span className="account-button__text">{text}</span>}
    </Link>
  );
}

export default AccountButton;