import { useState, useEffect } from "react";
import { API_URL } from "./../config/constants";

function useProducts({ category = "", sort = "", limit = 0 } = {}) {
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
        if (limit) params.set("limit", limit);
        const query = params.toString();

        const response = await fetch(
          `${API_URL}/products.php ${query ? `?${query}` : ""}`,
          { signal: controller.signal },
        );
        if (!response.ok) {
          throw new Error(`HTTP Error: ${response.status}`);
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
  }, [category, sort, limit]);

  return { products, loading, error };
}
export default useProducts;
