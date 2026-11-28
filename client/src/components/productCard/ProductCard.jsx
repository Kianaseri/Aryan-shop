import "./ProductCard.css";

function ProductCard(props) {
  const { product } = props;
  return (
    <article>
      <h3>{product.name}</h3>
      <p>قیمت: {Number(product.price).toLocaleString("fa-IR")} تومان</p>
    </article>
  );
}

export default ProductCard;
