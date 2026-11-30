import { useState, useEffect } from "react";
import "./Products.css";
import ProductCard from "../../components/productCard/ProductCard";
import { API_URL } from "../../config/constants";

function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchProducts() {
      try {
        const response = await fetch(`${API_URL}/products.php`);

        if (!response.ok) {
          throw new Error(`HTTP error : ${response.status}`);
        }

        const data = await response.json();
        setProducts(data);
      } catch (err) {
        console.error(err);
        setError("ارتباط با سرور برقرار نشد لطفا دوباره تلاش کنید");
      } finally {
        setLoading(false);
      }
    }
    fetchProducts();
  }, []);

  return (
    <div className="products">
      <h2>محصولات فروشگاه</h2>

      {loading ? (
        <p>در حال بارگذاری...</p>
      ) : error ? (
        <p>{error}</p>
      ) : products.length === 0 ? (
        <p>در حال حاضر محصولی برای نمایش وجود ندارد</p>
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
