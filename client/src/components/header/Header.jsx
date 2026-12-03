import { NavLink } from "react-router-dom";
import "./Header.css";
import SearchBar from "../searchBar/SearchBar";
import CartButton from "../cartButton/CartButton";
import AccountButton from "../accountButton/AccountButton";

function Header() {
  return (
    <header className="header">
      <div className="header-container">
        <NavLink to="/" className="header-logo">
          Logo
        </NavLink>
        <nav className="header-nav">
          <NavLink to="/" end>
            خانه
          </NavLink>
          <NavLink to="/products">محصولات</NavLink>
          <NavLink to="/about">درباره ما</NavLink>
          <NavLink to="/contact">تماس با ما</NavLink>
        </nav>

        <div className="header-actions">
          <SearchBar />
          <CartButton />
          <AccountButton />
        </div>
      </div>
    </header>
  );
}

export default Header;
