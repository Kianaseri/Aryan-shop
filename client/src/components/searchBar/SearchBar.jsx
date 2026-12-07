import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./SearchBar.css";

function SearchBar() {
  const navigate = useNavigate();
  const [searchValue, setSearchValue] = useState("");

  function handleSearch(event) {
    event.preventDefault();
    const query = searchValue.trim();
    if (!query) return;

    const params = new URLSearchParams({ q: query });
    navigate(`/products?${params.toString()}`);
  }

  return (
    <form className="search-bar" role="search" onSubmit={handleSearch}>
      <input
        type="search"
        placeholder="جست‌وجوی محصولات"
        aria-label="جست‌وجوی محصولات"
        value={searchValue}
        onChange={(event) => setSearchValue(event.target.value)}
      />
      <button type="submit" aria-label="جست‌وجو">
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="7" />
          <line x1="16.5" y1="16.5" x2="21" y2="21" />
        </svg>
      </button>
    </form>
  );
}

export default SearchBar;