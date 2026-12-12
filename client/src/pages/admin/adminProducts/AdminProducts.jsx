import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import FormField from "../../../components/formField/FormField";
import Pagination from "../../../components/pagination/Pagination";
import ProductImage from "../../../components/productImage/ProductImage";
import { apiRequest } from "../../../utils/apiRequest";
import { formatPrice } from "../../../utils/formatPrice";
import "./AdminProducts.css";

function AdminProducts() {
  const [searchParams, setSearchParams] = useSearchParams();
  const q = searchParams.get("q") || "";
  const page = Math.max(1, Number(searchParams.get("page")) || 1);

  const [search, setSearch] = useState(q);
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    totalPages: 1,
    total: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchProducts() {
      try {
        setLoading(true);
        setError(null);

        const params = new URLSearchParams();
        if (q) params.set("q", q);
        if (page > 1) params.set("page", page);
        const query = params.toString();

        const {
          ok,
          status,
          data,
        } = await apiRequest(`admin/products.php${query ? `?${query}` : ""}`, {
          signal: controller.signal,
        });

        if (!ok) {
          setError(
            status === 401 || status === 403
              ? "شما به این بخش دسترسی ندارید."
              : "دریافت محصولات انجام نشد.",
          );
          return;
        }

        setProducts(data.items);
        setPagination({
          page: data.page,
          totalPages: data.totalPages,
          total: data.total,
        });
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
  }, [q, page]);

  function handleSearch(event) {
    event.preventDefault();

    const params = new URLSearchParams(searchParams);
    const value = search.trim();

    if (value) {
      params.set("q", value);
    } else {
      params.delete("q");
    }

    params.delete("page");
    setSearchParams(params);
  }

  return (
    <section className="admin-products">
      <div className="admin-products__top">
        <form
          className="admin-products__search"
          onSubmit={handleSearch}
          role="search"
        >
          <FormField
            id="admin-products-q"
            name="q"
            label="جستجو (نام یا نامک)"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <button type="submit" className="admin-products__submit">
            جستجو
          </button>
        </form>

        <Link to="/admin/products/new" className="admin-products__new">
          محصول جدید
        </Link>
      </div>

      {loading ? (
        <p>در حال بارگذاری...</p>
      ) : error ? (
        <p>{error}</p>
      ) : products.length === 0 ? (
        <p>محصولی پیدا نشد.</p>
      ) : (
        <>
          <p className="admin-products__count">
            {pagination.total.toLocaleString("fa-IR")} محصول
          </p>

          <ul className="admin-products__list">
            {products.map((product) => (
              <li key={product.id}>
                <article className="admin-product-card">
                  <div className="admin-product-card__image">
                    <ProductImage product={product} />
                  </div>

                  <div className="admin-product-card__info">
                    <h2 className="admin-product-card__name">{product.name}</h2>
                    <p dir="ltr" className="admin-product-card__slug">
                      {product.slug}
                    </p>
                    <p>
                      {product.category_name} · {formatPrice(product.price)}
                    </p>
                    <p>
                      موجودی کل: {Number(product.stock).toLocaleString("fa-IR")}{" "}
                      · {Number(product.variants_count).toLocaleString("fa-IR")}{" "}
                      ترکیب
                    </p>
                  </div>

                  <div className="admin-product-card__side">
                    <span className="admin-product-card__status">
                      {Number(product.is_active) === 1 ? "فعال" : "پنهان"}
                    </span>
                    <Link
                      to={`/admin/products/${product.id}`}
                      className="admin-product-card__edit"
                    >
                      ویرایش
                    </Link>
                  </div>
                </article>
              </li>
            ))}
          </ul>

          <Pagination
            page={pagination.page}
            totalPages={pagination.totalPages}
          />
        </>
      )}
    </section>
  );
}

export default AdminProducts;