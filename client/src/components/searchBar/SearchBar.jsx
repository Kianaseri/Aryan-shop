import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./SearchBar.css";

function SearchBar() {
  const navigate = useNavigate();
  const [searchValue, setSearchValue] = useState("");
  function handleSearch(e) {
    e.preventDefault();
    const query = searchValue.trim();
    if (!query) return;

    navigate(`/search?q=${encodeURI(query)}`);
  }

  return (
    <form className="search-bar" onSubmit={handleSearch}>
      <input
        type="search"
        placeholder="جست و جوی محصولات"
        value={searchValue}
        onChange={(e) => {
          setSearchValue(e.target.value);
        }}
      />
      <button type="submit" aria-label="جست‌وجو">
        🔍
      </button>
    </form>
  );
}

export default SearchBar;
