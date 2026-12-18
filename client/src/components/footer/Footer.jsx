import { Link } from "react-router-dom";
import "./Footer.css";

function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="site-footer__container">
        <div className="site-footer__main">
          <section
            className="site-footer__brand"
            aria-labelledby="footer-brand-title"
          >
            <Link className="site-footer__logo" to="/" id="footer-brand-title">
              ARYAN SHOP
            </Link>
            <p className="site-footer__description">
              انتخابی ساده و شیک برای ساختن استایلی که به شما می‌آید.
            </p>
          </section>

          <nav className="site-footer__column" aria-label="دسترسی سریع">
            <h2 className="site-footer__heading">دسترسی سریع</h2>
            <ul className="site-footer__links">
              <li>
                <Link to="/">صفحه اصلی</Link>
              </li>
              <li>
                <Link to="/products">فروشگاه</Link>
              </li>
              <li>
                <Link to="/about">درباره ما</Link>
              </li>
            </ul>
          </nav>

          <nav className="site-footer__column" aria-label="خدمات مشتریان">
            <h2 className="site-footer__heading">خدمات مشتریان</h2>
            <ul className="site-footer__links">
              <li>
                <Link to="/contact">تماس با ما</Link>
              </li>
              <li>
                <Link to="/cart">سبد خرید</Link>
              </li>
              <li>
                <Link to="/account">حساب کاربری</Link>
              </li>
            </ul>
          </nav>
        </div>

        <div className="site-footer__bottom">
          <p>© {currentYear} آرین‌شاپ؛ تمامی حقوق محفوظ است.</p>
          <Link
            className="site-footer__back-to-top"
            to="/products"
            aria-label="مشاهده محصولات فروشگاه"
          >
            مشاهده محصولات <span aria-hidden="true">←</span>
          </Link>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
