import { useState } from "react";
import { NavLink } from "react-router-dom";
import "./Header.css";
import SearchBar from "../searchBar/SearchBar";
import CartButton from "../cartButton/CartButton";
import AccountButton from "../accountButton/AccountButton";

function Header() {
  const [isOpen, setIsOpen] = useState(false);

  function closeMenu() {
    setIsOpen(false);
  }

  function handleKeyDown(event) {
    if (event.key === "Escape") {
      closeMenu();
    }
  }

  return (
    <header className="header" onKeyDown={handleKeyDown}>
      <div className="header-container">
        <button
          type="button"
          className="header-menu-button"
          aria-expanded={isOpen}
          aria-controls="header-panel"
          aria-label={isOpen ? "بستن منو" : "باز کردن منو"}
          onClick={() => setIsOpen((prev) => !prev)}
        >
          <span className="header-menu-icon" aria-hidden="true"></span>
        </button>

        <NavLink to="/" className="header-logo" onClick={closeMenu}>
          Logo
        </NavLink>

        <div
          id="header-panel"
          className={isOpen ? "header-panel open" : "header-panel"}
        >
          <nav
            className="header-nav"
            aria-label="منوی اصلی"
            onClick={closeMenu}
          >
            <NavLink to="/" end>
              خانه
            </NavLink>
            <NavLink to="/products">محصولات</NavLink>
            <NavLink to="/track-order">پیگیری سفارش</NavLink>
            <NavLink to="/about">درباره ما</NavLink>
            <NavLink to="/contact">تماس با ما</NavLink>
          </nav>
        </div>

        <div className="header-search">
          <SearchBar />
        </div>

        <div className="header-actions">
          <CartButton />
          <AccountButton />
        </div>
      </div>
    </header>
  );
}
export default Header;
