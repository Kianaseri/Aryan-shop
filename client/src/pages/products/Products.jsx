import useProducts from "../../hooks/useProducts";
import { useSearchParams } from "react-router-dom";
import "./Products.css";
import ProductCard from "../../components/productCard/ProductCard";
import ProductFilter from "../../components/productFilter/ProductFilter";
import { API_URL } from "../../config/constants";

function Products() {
  const [searchParams] = useSearchParams();
  const category = searchParams.get("category") || "";
  const sort = searchParams.get("sort") || "";

  const { products, loading, error } = useProducts({ category, sort });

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
