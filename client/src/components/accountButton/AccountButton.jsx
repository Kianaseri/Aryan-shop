import { Link } from "react-router-dom";
import "./AccountButton.css";

function AccountButton() {
  return (
    <Link to="/account" className="account-button">
      <span>👤</span>
      <span>حساب کاربری</span>
    </Link>
  );
}

export default AccountButton;
