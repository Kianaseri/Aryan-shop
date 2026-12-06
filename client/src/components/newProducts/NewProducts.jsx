import { Link } from "react-router-dom";
import ProductCard from "./../productCard/ProductCard";
import useProducts from "../../hooks/useProducts";
import "./NewProducts.css";

function NewProducts() {
  const { products, loading, error } = useProducts({
    sort: "newest",
    limit: 4,
  });
  return (
    <section className="new-products">
      <div className="new-products__header">
        <h2 className="new-products__title">محصولات جدید</h2>
        <Link to="/products" className="new-products__more">
          مشاهده همه
        </Link>
      </div>

      {loading ? (
        <p>در حال بارگذاری...</p>
      ) : error ? (
        <p>{error}</p>
      ) : (
        <ul className="new-products__list">
          {products.map((product) => (
            <li key={product.id}>
              <ProductCard product={product} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
export default NewProducts;
