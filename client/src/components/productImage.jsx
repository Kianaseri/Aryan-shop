import { useState } from "react";
import { API_URL } from "../config/constants";

const PLACEHOLDER = "/placeholder.svg";
function ProductImage(props) {
  const { product } = props;
  const [imageFailed, setImageFailed] = useState(false);
  const imageSrc =
    product.image && !imageFailed
      ? `${API_URL}/uploads/${product.image}`
      : PLACEHOLDER;
  return (
    <div>
      <img
        src={imageSrc}
        alt={product.name}
        loading="lazy"
        onError={() => setImageFailed(true)}
      />
    </div>
  );
}

export default ProductImage;
