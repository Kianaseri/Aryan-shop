import { Link, useSearchParams } from "react-router-dom";
import "./Pagination.css";

function Pagination({ page, totalPages }) {
  const [searchParams] = useSearchParams();

  if (totalPages <= 1) {
    return null;
  }

  function buildSearch(targetPage) {
    const params = new URLSearchParams(searchParams);
    if (targetPage > 1) {
      params.set("page", targetPage);
    } else {
      params.delete("page");
    }
    return params.toString();
  }

  const pages = Array.from({ length: totalPages }, (_, index) => index + 1);

  return (
    <nav className="pagination" aria-label="صفحه‌بندی">
      {page > 1 && (
        <Link
          className="pagination__link"
          to={{ search: buildSearch(page - 1) }}
        >
          قبلی
        </Link>
      )}

      {pages.map((number) => (
        <Link
          key={number}
          className={
            number === page
              ? "pagination__link active"
              : "pagination__link"
          }
          to={{ search: buildSearch(number) }}
          aria-current={number === page ? "page" : undefined}
        >
          {number.toLocaleString("fa-IR")}
        </Link>
      ))}

      {page < totalPages && (
        <Link
          className="pagination__link"
          to={{ search: buildSearch(page + 1) }}
        >
          بعدی
        </Link>
      )}
    </nav>
  );
}

export default Pagination;