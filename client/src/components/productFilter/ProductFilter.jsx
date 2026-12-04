import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { API_URL } from "../../config/constants";
import "./ProductFilter.css";

const SORT_OPTIONS = [
  { value: "newest", label: "جدیدترین" },
  { value: "price_asc", label: "ارزان‌ترین" },
  { value: "price_desc", label: "گران‌ترین" },
];

function ProductFilter() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [categories, setCategories] = useState([]);

  const activeCategory = searchParams.get("category") || "";
  const activeSort = searchParams.get("sort") || "newest";

  useEffect(() => {
    const controller = new AbortController();

    async function fetchCategories() {
      try {
        const response = await fetch(`${API_URL}/categories.php`, {
          signal: controller.signal,
        });
        if (!response.ok) {
          throw new Error(`HTTP error: ${response.status}`);
        }
        setCategories(await response.json());
      } catch (err) {
        if (err.name !== "AbortError") {
          console.error(err);
        }
      }
    }

    fetchCategories();
    return () => controller.abort();
  }, []);

  function buildSearch(category) {
    const params = new URLSearchParams(searchParams);
    if (category) {
      params.set("category", category);
    } else {
      params.delete("category");
    }
    return params.toString();
  }

  function handleSortChange(event) {
    const params = new URLSearchParams(searchParams);
    params.set("sort", event.target.value);
    setSearchParams(params);
  }

  const items = [{ slug: "", name: "همه" }, ...categories];

  return (
    <div className="product-filter-container">
      <nav className="product-filter-items" aria-label="دسته‌بندی محصولات">
        {items.map((item) => {
          const isActive = item.slug === activeCategory;
          return (
            <Link
              key={item.slug || "all"}
              to={{ pathname: "/products", search: buildSearch(item.slug) }}
              className={
                isActive ? "product-filter-item active" : "product-filter-item"
              }
              aria-current={isActive ? "true" : undefined}
            >
              {item.name}
            </Link>
          );
        })}
      </nav>

      <select
        className="product-filter-selector"
        value={activeSort}
        onChange={handleSortChange}
        aria-label="مرتب‌سازی محصولات"
      >
        {SORT_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}

export default ProductFilter;
