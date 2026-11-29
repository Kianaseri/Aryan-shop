import { useState } from "react";
import "./ProductCard.css";
import { API_URL } from "../../config/constants";

const PLACEHOLDER = "/placeholder.svg";

function ProductCard(props) {
  const [imageFailed, setImageFailed] = useState(false);
  const { product } = props;
  const imageSrc =
    product.image && !imageFailed
      ? `${API_URL}/uploads/${product.image}`
      : PLACEHOLDER;
  return (
    <article className="product-card">
      <img
        src={imageSrc}
        alt={product.name}
        loading="lazy"
        onError={() => setImageFailed(true)}

      />
      <h3 className="product-name">{product.name}</h3>
      <p className="product-price">
        {Number(product.price).toLocaleString("fa-IR")} تومان
      </p>
    </article>
  );
}

export default ProductCard;
