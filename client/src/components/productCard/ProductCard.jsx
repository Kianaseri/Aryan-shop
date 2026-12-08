import "./ProductCard.css";
import { Link } from "react-router-dom";
import ProductImage from "../productImage/productImage";
import { formatPrice } from "../../utils/formatPrice";

function ProductCard({ product }) {
  return (
    <Link to={`/products/${product.slug}`} className="product-card__link">
      <article className="product-card">
        <ProductImage product={product} />
        <h3 className="product-name">{product.name}</h3>
        <p className="product-price">
          {formatPrice(product.price)}
        </p>
      </article>
    </Link>
  );
}

export default ProductCard;
