import "./ProductCard.css";
import { Link } from "react-router-dom";
import ProductImage from "../productImage/productImage";

function ProductCard(props) {
  const { product } = props;

  return (
    <Link to={`/products/${product.slug}`} className="product-card__link">
      <article className="product-card">
        <ProductImage product={product} />
        <h3 className="product-name">{product.name}</h3>
        <p className="product-price">
          {Number(product.price).toLocaleString("fa-IR")} تومان
        </p>
      </article>
    </Link>
  );
}

export default ProductCard;
