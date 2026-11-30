import { useState } from "react";
import { API_URL } from "../../config/constants";
import "./ProductImage.css";

const PLACEHOLDER = "/placeholder.svg";
function ProductImage(props) {
  const { product } = props;
  const [imageFailed, setImageFailed] = useState(false);
  const imageSrc =
    product.image && !imageFailed
      ? `${API_URL}/uploads/${product.image}`
      : PLACEHOLDER;
  return (
    <img
      className="product-image__image"
      src={imageSrc}
      alt={product.name}
      loading="lazy"
      onError={() => setImageFailed(true)}
    />
  );
}

export default ProductImage;
