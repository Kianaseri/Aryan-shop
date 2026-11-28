import { useState, useEffect } from "react";
import "./Products.css";

const API_URL = import.meta.env.VITE_API_URL;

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
  console.log("Products component rendered aslkjslj test");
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
            <li className="product" key={product.id}>
              <h3>{product.name}</h3>
              <p>قیمت: {Number(product.price).toLocaleString("fa-IR")} تومان</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default Products;
