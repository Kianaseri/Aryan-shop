import { Link } from "react-router-dom";
import ProductImage from "../productImage/ProductImage";
import { formatPrice } from "../../utils/formatPrice";
import "./ProductCard.css";

function ProductCard({ product }) {
  const soldOut = Number(product.stock) < 1;

  return (
    <Link
      to={`/products/${encodeURIComponent(product.slug)}`}
      className="product-card__link"
    >
      <article
        className={
          soldOut ? "product-card product-card--sold-out" : "product-card"
        }
      >
        {soldOut && <span className="product-card__badge">ناموجود</span>}
        <ProductImage product={product} />
        <h3 className="product-name">{product.name}</h3>
        <p className="product-price">{formatPrice(product.price)}</p>
      </article>
    </Link>
  );
}

export default ProductCard;