import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import FormField from "../../../components/formField/FormField";
import ImageUploader from "../../../components/imageUploader/ImageUploader";
import VariantsEditor from "../../../components/variantsEditor/VariantsEditor";
import useCategories from "../../../hooks/useCategories";
import { apiRequest } from "../../../utils/apiRequest";
import { createVariantRow } from "../../../utils/variantRow";
import "./AdminProductForm.css";

const EMPTY_FIELDS = {
  name: "",
  slug: "",
  category_id: "",
  description: "",
  price: "",
  image: "",
  is_active: true,
};

function AdminProductForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { categories } = useCategories();

  const [fields, setFields] = useState(EMPTY_FIELDS);
  const [variants, setVariants] = useState(() =>
    id ? [] : [createVariantRow()],
  );
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState(null);
  const [loading, setLoading] = useState(Boolean(id));
  const [loadError, setLoadError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!id) return;

    const controller = new AbortController();

    async function fetchProduct() {
      try {
        setLoading(true);
        setLoadError(null);

        const { ok, status, data } = await apiRequest(
          `admin/product.php?id=${encodeURIComponent(id)}`,
          { signal: controller.signal },
        );

        if (!ok) {
          setLoadError(
            status === 404
              ? "محصول پیدا نشد."
              : "دریافت اطلاعات محصول انجام نشد.",
          );
          return;
        }

        const product = data.product;

        setFields({
          name: product.name,
          slug: product.slug,
          category_id: String(product.category_id),
          description: product.description ?? "",
          price: String(product.price),
          image: product.image ?? "",
          is_active: Number(product.is_active) === 1,
        });
        setVariants(
          product.variants.map((variant) =>
            createVariantRow({
              id: variant.id,
              size: variant.size,
              color_name: variant.color_name,
              color_hex: variant.color_hex,
              image: variant.image ?? "",
              stock: String(variant.stock),
            }),
          ),
        );
      } catch (err) {
        if (err.name === "AbortError") return;
        console.error(err);
        setLoadError("ارتباط با سرور برقرار نشد لطفا دوباره تلاش کنید");
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchProduct();
    return () => controller.abort();
  }, [id]);

  function handleChange(event) {
    const { name, value, type, checked } = event.target;
    setFields((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setErrors({});
    setFormError(null);

    try {
      const { ok, status, data } = await apiRequest("admin/save_product.php", {
        method: "POST",
        body: {
          ...(id ? { id: Number(id) } : {}),
          ...fields,
          variants: variants.map((variant) => ({
            id: variant.id,
            size: variant.size,
            color_name: variant.color_name,
            color_hex: variant.color_hex,
            image: variant.image,
            stock: variant.stock,
          })),
        },
      });

      if (ok) {
        navigate("/admin/products", { replace: true });
        return;
      }

      if ((status === 422 || status === 409) && data?.errors) {
        setErrors(data.errors);
        setFormError("لطفاً خطاهای فرم را اصلاح کنید.");
      } else if (status === 401 || status === 403) {
        setFormError("شما به این بخش دسترسی ندارید.");
      } else if (status === 404) {
        setFormError("این محصول دیگر وجود ندارد.");
      } else {
        setFormError("ذخیره‌ی محصول انجام نشد. لطفاً دوباره تلاش کنید.");
      }
    } catch (err) {
      console.error(err);
      setFormError("ارتباط با سرور برقرار نشد لطفا دوباره تلاش کنید");
    }

    setSubmitting(false);
  }

  if (loading) {
    return <p>در حال بارگذاری...</p>;
  }

  if (loadError) {
    return (
      <div className="admin-product-form__message">
        <p>{loadError}</p>
        <Link to="/admin/products">بازگشت به محصولات</Link>
      </div>
    );
  }

  return (
    <form className="admin-product-form" onSubmit={handleSubmit} noValidate>
      <h2 className="admin-product-form__title">
        {id ? "ویرایش محصول" : "محصول جدید"}
      </h2>

      <FormField
        id="product-name"
        name="name"
        label="نام محصول"
        value={fields.name}
        onChange={handleChange}
        error={errors.name}
      />

      <FormField
        id="product-slug"
        name="slug"
        label="نامک (آدرس محصول)"
        hint="فقط حروف انگلیسی کوچک، عدد و خط تیره. مثال: black-cotton-manteau"
        dir="ltr"
        value={fields.slug}
        onChange={handleChange}
        error={errors.slug}
      />

      <div className="admin-product-form__field">
        <label
          htmlFor="product-category"
          className="admin-product-form__label"
        >
          دسته‌بندی
        </label>
        <select
          id="product-category"
          name="category_id"
          className="admin-product-form__select"
          value={fields.category_id}
          onChange={handleChange}
          aria-invalid={errors.category_id ? "true" : undefined}
          aria-describedby={
            errors.category_id ? "product-category-error" : undefined
          }
        >
          <option value="">انتخاب کنید</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
        {errors.category_id && (
          <p
            id="product-category-error"
            className="admin-product-form__error"
            role="alert"
          >
            {errors.category_id}
          </p>
        )}
      </div>

      <FormField
        id="product-price"
        name="price"
        label="قیمت (تومان)"
        hint="فقط عدد، بدون ویرگول. مثال: 1450000"
        inputMode="numeric"
        dir="ltr"
        value={fields.price}
        onChange={handleChange}
        error={errors.price}
      />

      <FormField
        id="product-description"
        name="description"
        label="توضیحات"
        multiline
        rows={4}
        value={fields.description}
        onChange={handleChange}
        error={errors.description}
      />

      <ImageUploader
        value={fields.image}
        onChange={(filename) =>
          setFields((prev) => ({ ...prev, image: filename }))
        }
        error={errors.image}
      />

      <VariantsEditor
        variants={variants}
        onChange={setVariants}
        error={errors.variants}
      />

      <label className="admin-product-form__checkbox">
        <input
          type="checkbox"
          name="is_active"
          checked={fields.is_active}
          onChange={handleChange}
        />
        <span>نمایش محصول در فروشگاه</span>
      </label>

      {formError && (
        <p className="admin-product-form__banner" role="alert">
          {formError}
        </p>
      )}

      <div className="admin-product-form__actions">
        <button
          type="submit"
          className="admin-product-form__submit"
          disabled={submitting}
        >
          {submitting ? "در حال ذخیره..." : "ذخیره"}
        </button>
        <Link to="/admin/products" className="admin-product-form__cancel">
          انصراف
        </Link>
      </div>
    </form>
  );
}

export default AdminProductForm;