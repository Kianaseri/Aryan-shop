import "./ProductInfo.css";
import ProductImage from "../productImage";

function ProductInfo(props) {
  const { product } = props;
  return (
    <article className="product-info">
      <ProductImage product={product} />
      <div className="info-container">
        <h1 className="product-name">{product.name}</h1>
        <p className="product-price">
          {Number(product.price).toLocaleString("fa-IR")} تومان
        </p>
      </div>
    </article>
  );
}

export default ProductInfo;
