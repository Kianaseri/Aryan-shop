import { useRef } from "react";
import useProducts from "../../hooks/useProducts";
import ProductCard from "../productCard/ProductCard";
import "./RelatedProducts.css";

function RelatedProducts({ category, currentProductId }) {
  const sliderRef = useRef(null);
  const { products, loading, error } = useProducts({ category, limit: 20 });
  const relatedProducts = products.filter(
    (product) => String(product.id) !== String(currentProductId),
  );

  function scrollSlider(direction) {
    if (!sliderRef.current) return;
    sliderRef.current.scrollBy({
      left: direction * sliderRef.current.clientWidth * 0.8,
      behavior: "smooth",
    });
  }

  if (loading || error || relatedProducts.length === 0) return null;

  return (
    <section className="related-products" aria-labelledby="related-products-title">
      <div className="related-products__header">
        <h2 id="related-products-title">محصولات مرتبط</h2>
      </div>

      <div className="related-products__slider">
        <div className="related-products__viewport" ref={sliderRef}>
          <ul className="related-products__list">
            {relatedProducts.map((product) => (
              <li className="related-products__item" key={product.id}>
                <ProductCard product={product} />
              </li>
            ))}
          </ul>
        </div>
        {relatedProducts.length > 2 && (
          <div className="related-products__controls">
            <button
              type="button"
              className="related-products__arrow related-products__arrow--previous"
              onClick={() => scrollSlider(-1)}
              aria-label="محصولات قبلی"
            >
              &#8249;
            </button>
            <button
              type="button"
              className="related-products__arrow related-products__arrow--next"
              onClick={() => scrollSlider(1)}
              aria-label="محصولات بعدی"
            >
              &#8250;
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

export default RelatedProducts;
