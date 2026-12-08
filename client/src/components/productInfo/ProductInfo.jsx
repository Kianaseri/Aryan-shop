import "./ProductInfo.css";
import ProductImage from "../productImage/ProductImage";
import AddToCartButton from "../addToCartButton/AddToCartButton";
import { formatPrice } from "../../utils/formatPrice";

function ProductInfo({ product }) {
  const inStock = Number(product.stock) > 0;

  return (
    <article className="product-info">
      <ProductImage product={product} />
      <div className="info-container">
        <h1 className="product-name__info">{product.name}</h1>
        <p className="product-price__info">{formatPrice(product.price)}</p>
        <p className="product-description__info">{product.description}</p>
        <span className="product-stock__info">
          {inStock ? `موجودی: ${product.stock} عدد` : "ناموجود"}
        </span>
        <AddToCartButton product={product} />
      </div>
    </article>
  );
}

export default ProductInfo;