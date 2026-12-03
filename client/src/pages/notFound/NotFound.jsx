import { Link } from "react-router-dom";
import "./NotFound.css";

function NotFound() {
  return (
    <div className="not-found">
      <div className="not-found-content">
        <div className="not-found-illustration">
          <div className="illustration-circle" aria-hidden="true"></div>
          <span className="shopping-bag" aria-hidden="true">
            🛍️
          </span>
        </div>
        <div className="not-found-text">
          <h1>404</h1>
          <h2>صفحه‌ای که دنبالش هستید پیدا نشد!</h2>

          <p>
            ممکن است آدرس را اشتباه وارد کرده باشید یا این صفحه دیگر وجود نداشته
            باشد.
          </p>
          <Link to="/" className="back-home-button">
            <span aria-hidden="true">⌂</span>
            بازگشت به صفحه اصلی
          </Link>
        </div>
      </div>
    </div>
  );
}

export default NotFound;
