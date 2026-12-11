import { formatDate } from "../../utils/formatDate";
import { formatPrice } from "../../utils/formatPrice";
import { formatSize } from "../../utils/formatSize";
import { getStatusLabel } from "../../utils/orderStatus";
import "./OrderDetails.css";

function OrderDetails({ order }) {
  return (
    <section className="order-details" aria-label="جزئیات سفارش">
      <h2 className="order-details__title">
        سفارش <span dir="ltr">{order.public_code}</span>
      </h2>

      <dl className="order-details__meta">
        <div>
          <dt>وضعیت</dt>
          <dd>{getStatusLabel(order.status)}</dd>
        </div>
        <div>
          <dt>تاریخ ثبت</dt>
          <dd>{formatDate(order.created_at)}</dd>
        </div>
        <div>
          <dt>تحویل‌گیرنده</dt>
          <dd>{order.customer_name}</dd>
        </div>
        <div>
          <dt>موبایل</dt>
          <dd dir="ltr">{order.customer_phone}</dd>
        </div>
        <div>
          <dt>آدرس</dt>
          <dd>
            {order.province}، {order.city}، {order.address}
          </dd>
        </div>
        {order.postal_code && (
          <div>
            <dt>کد پستی</dt>
            <dd dir="ltr">{order.postal_code}</dd>
          </div>
        )}
        {order.note && (
          <div>
            <dt>توضیحات</dt>
            <dd>{order.note}</dd>
          </div>
        )}
      </dl>

      <ul className="order-details__items">
        {order.items.map((item, index) => (
          <li key={index} className="order-details__item">
            <div>
              <p className="order-details__name">{item.product_name}</p>
              <p className="order-details__variant">
                سایز {formatSize(item.size)} · {item.color_name} ·{" "}
                {Number(item.quantity).toLocaleString("fa-IR")} عدد
              </p>
            </div>
            <p className="order-details__price">
              {formatPrice(item.unit_price * item.quantity)}
            </p>
          </li>
        ))}
      </ul>

      <p className="order-details__total">
        <span>جمع کل</span>
        <span>{formatPrice(order.total)}</span>
      </p>
    </section>
  );
}

export default OrderDetails;