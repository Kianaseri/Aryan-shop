import "./ProductInfo.css";
import ProductImage from "../productImage/ProductImage";
import VariantSelector from "../variantSelector/VariantSelector";
import AddToCartButton from "../addToCartButton/AddToCartButton";
import useVariantSelection from "../../hooks/useVariantSelection";
import { formatPrice } from "../../utils/formatPrice";

function ProductInfo({ product }) {
  const selection = useVariantSelection(product.variants);
  const { selectedVariant } = selection;
  const selectedColorImage = product.variants.find(
    (variant) => variant.color_name === selection.color && variant.image,
  )?.image;

  let stockText = null;
  if (selectedVariant) {
    const stock = Number(selectedVariant.stock);
    stockText =
      stock > 3
        ? `موجودی: ${stock.toLocaleString("fa-IR")} عدد`
        : stock > 0
          ? `فقط ${stock.toLocaleString("fa-IR")} عدد باقی مانده`
          : "ناموجود";
  } else if (Number(product.stock) < 1) {
    stockText = "ناموجود";
  }

  return (
    <article className="product-info">
      <ProductImage product={product} image={selectedVariant?.image || selectedColorImage || product.image} />
      <div className="info-container">
        <h1 className="product-name__info">{product.name}</h1>
        <p className="product-price__info">{formatPrice(product.price)}</p>
        <p className="product-description__info">{product.description}</p>

        <VariantSelector selection={selection} />

        {stockText && (
          <span className="product-stock__info">{stockText}</span>
        )}

        <AddToCartButton product={product} variant={selectedVariant} />
      </div>
    </article>
  );
}

export default ProductInfo;