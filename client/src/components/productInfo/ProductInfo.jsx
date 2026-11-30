import "./ProductInfo.css";
import ProductImage from "../productImage/productImage";

function ProductInfo(props) {
  const { product } = props;
  return (
    <article className="product-info">
      <ProductImage product={product} />
      <div className="info-container">
        <h1 className="product-name__info">{product.name}</h1>
        <p className="product-price__info">
          {Number(product.price).toLocaleString("fa-IR")} تومان
        </p>
        <p className="product-description__info">{product.description}</p>
        <span className="product-stock__info">موجودی: {product.stock} عدد</span>
      </div>
    </article>
  );
}

export default ProductInfo;
