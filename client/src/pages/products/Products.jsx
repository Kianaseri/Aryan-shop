import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import "./Products.css";
import ProductCard from "../../components/productCard/ProductCard";
import ProductFilter from "../../components/productFilter/ProductFilter";
import { API_URL } from "../../config/constants";

function Products() {
  const [searchParams] = useSearchParams();
  const category = searchParams.get("category") || "";
  const sort = searchParams.get("sort") || "";

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchProducts() {
      try {
        setLoading(true);
        setError(null);

        const params = new URLSearchParams();
        if (category) params.set("category", category);
        if (sort) params.set("sort", sort);
        const query = params.toString();

        const response = await fetch(
          `${API_URL}/products.php${query ? `?${query}` : ""}`,
          { signal: controller.signal },
        );

        if (!response.ok) {
          throw new Error(`HTTP error: ${response.status}`);
        }

        setProducts(await response.json());
      } catch (err) {
        if (err.name === "AbortError") return;
        console.error(err);
        setError("ارتباط با سرور برقرار نشد لطفا دوباره تلاش کنید");
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchProducts();
    return () => controller.abort();
  }, [category, sort]);

  return (
    <div className="products">
      <h2>محصولات فروشگاه</h2>

      <ProductFilter />

      {loading ? (
        <p>در حال بارگذاری...</p>
      ) : error ? (
        <p>{error}</p>
      ) : products.length === 0 ? (
        <p>
          {category
            ? "محصولی در این دسته وجود ندارد"
            : "در حال حاضر محصولی برای نمایش وجود ندارد"}
        </p>
      ) : (
        <ul>
          {products.map((product) => (
            <li key={product.id}>
              <ProductCard product={product} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default Products;
