import { useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import "./Products.css";
import ProductCard from "../../components/productCard/ProductCard";
import ProductFilter from "../../components/productFilter/ProductFilter";
import Pagination from "../../components/pagination/Pagination";
import useProducts from "../../hooks/useProducts";

function Products() {
  const [searchParams] = useSearchParams();
  const category = searchParams.get("category") || "";
  const sort = searchParams.get("sort") || "";
  const q = searchParams.get("q") || "";
  const page = Math.max(1, Number(searchParams.get("page")) || 1);

  const { products, pagination, loading, error } = useProducts({
    category,
    sort,
    q,
    page,
  });

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [page]);

  let emptyMessage = "در حال حاضر محصولی برای نمایش وجود ندارد";
  if (q) {
    emptyMessage = "محصولی با این عبارت پیدا نشد";
  } else if (category) {
    emptyMessage = "محصولی در این دسته وجود ندارد";
  }

  return (
    <div className="products">
      <h2>{q ? `نتایج جستجو برای «${q}»` : "محصولات فروشگاه"}</h2>

      <ProductFilter />

      {loading ? (
        <p>در حال بارگذاری...</p>
      ) : error ? (
        <p>{error}</p>
      ) : products.length === 0 ? (
        <p>{emptyMessage}</p>
      ) : (
        <>
          <ul>
            {products.map((product) => (
              <li key={product.id}>
                <ProductCard product={product} />
              </li>
            ))}
          </ul>
          <Pagination
            page={pagination.page}
            totalPages={pagination.totalPages}
          />
        </>
      )}
    </div>
  );
}

export default Products;