import { useState, useEffect } from "react";
import { API_URL } from "../config/constants";

function useCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    async function fetchCategories() {
      try {
        const response = await fetch(`${API_URL}/categories.php`, {
          signal: controller.signal,
        });
        if (!response.ok) {
          throw new Error(`HTTP Error : ${response.status}`);
        }
        setCategories(await response.json());
      } catch (err) {
        if (err.name === "AbortError") return;
        console.error(err);
        setError("دریافت دسته بندی ها با خطا مواجه شد");
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }
    fetchCategories();
    return () => controller.abort();
  }, []);
  return { categories, loading, error };
}

export default useCategories;
