import { useState } from "react";
import { API_URL } from "../../config/constants";
import "./ProductImage.css";

const PLACEHOLDER = "/placeholder.svg";
function ProductImage(props) {
  const { product, image } = props;
  const [failedImage, setFailedImage] = useState(null);
  const imageName = image || product.image;
  const imageSrc = imageName && failedImage !== imageName
    ? `${API_URL}/uploads/${imageName}`
    : PLACEHOLDER;
  return (
    <img
      className="product-image__image"
      src={imageSrc}
      alt={product.name}
      loading="lazy"
      onError={() => setFailedImage(imageName)}
    />
  );
}

export default ProductImage;
