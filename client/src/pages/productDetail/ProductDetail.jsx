import { useParams, Link } from "react-router-dom";
import "./ProductDetail.css";
import { API_URL } from "../../config/constants";
import { useEffect, useState } from "react";
import ProductInfo from "../../components/productInfo/ProductInfo";
import RelatedProducts from "../../components/relatedProducts/RelatedProducts";

function ProductDetail() {
  const { slug } = useParams();
  const [productDetail, setProductDetail] = useState(null);
  const [error, setError] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    async function fetchProductDetail() {
      try {
        setLoading(true);
        setError(null);
        setNotFound(false);
        setProductDetail(null);
        const response = await fetch(
          `${API_URL}/product.php?slug=${encodeURIComponent(slug)}`,
        );
        if (response.status === 404) {
          setNotFound(true);
          return;
        }
        if (!response.ok) {
          throw new Error(`HTTP error: ${response.status}`);
        }
        const data = await response.json();
        setProductDetail(data);
      } catch (err) {
        console.error(err);
        setError("دریافت اطلاعات با خطا مواجه شد");
      } finally {
        setLoading(false);
      }
    }
    fetchProductDetail();
  }, [slug]);

  return (
    <div>
      {loading ? (
        <p>در حال بارگذاری...</p>
      ) : notFound ? (
        <div>
          <p>محصولی یافت نشد</p>
          <Link to="/products">بازگشت به فروشگاه</Link>
        </div>
      ) : error ? (
        <p>{error}</p>
      ) : (
        <>
          <ProductInfo product={productDetail} />
          <RelatedProducts
            category={productDetail.category_slug}
            currentProductId={productDetail.id}
          />
        </>
      )}
    </div>
  );
}

export default ProductDetail;
