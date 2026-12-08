import { Link } from "react-router-dom";
import ProductImage from "../productImage/ProductImage";
import { formatSize } from "../../utils/formatSize";
import { formatPrice } from "../../utils/formatPrice";
import "./CartItem.css";

function CartItem({ item, onUpdateQuantity, onRemove }) {
  const atMax = item.quantity >= item.stock;
  const quantityText = item.quantity.toLocaleString("fa-IR");

  return (
    <article className="cart-item">
      <div className="cart-item__image">
        <ProductImage product={item} />
      </div>

      <div className="cart-item__info">
        <Link
          to={`/products/${encodeURIComponent(item.slug)}`}
          className="cart-item__name"
        >
          {item.name}
        </Link>
        <p className="cart-item__price">{formatPrice(item.price)}</p>
        <p className="cart-item__variant">
          <span>سایز {formatSize(item.size)}</span>
          <span
            className="cart-item__swatch"
            style={{ backgroundColor: item.colorHex }}
            aria-hidden="true"
          ></span>
          <span>{item.colorName}</span>
        </p>
        {atMax && <p className="cart-item__note">حداکثر موجودی</p>}
      </div>

      <div className="cart-item__actions">
        <div className="cart-item__quantity">
          <button
            type="button"
            className="cart-item__step"
            onClick={() => onUpdateQuantity(item.key, item.quantity - 1)}
            disabled={item.quantity <= 1}
            aria-label={`کاهش تعداد ${item.name}`}
          >
            −
          </button>
          <span className="cart-item__count" aria-live="polite">
            {quantityText}
          </span>
          <button
            type="button"
            className="cart-item__step"
            onClick={() => onUpdateQuantity(item.key, item.quantity + 1)}
            disabled={atMax}
            aria-label={`افزایش تعداد ${item.name}`}
          >
            +
          </button>
        </div>

        <p className="cart-item__total">
          {formatPrice(item.price * item.quantity)}
        </p>

        <button
          type="button"
          className="cart-item__remove"
          onClick={() => onRemove(item.key)}
          aria-label={`حذف ${item.name} از سبد`}
        >
          حذف
        </button>
      </div>
    </article>
  );
}

export default CartItem;
