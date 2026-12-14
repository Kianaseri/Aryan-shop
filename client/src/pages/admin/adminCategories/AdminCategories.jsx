import { useEffect, useState } from "react";
import FormField from "../../../components/formField/FormField";
import { API_URL } from "../../../config/constants";
import { apiRequest } from "../../../utils/apiRequest";
import "./AdminCategories.css";

const EMPTY_FIELDS = { name: "", slug: "", image: "" };
const MAX_IMAGE_SIZE = 8 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  const [editingId, setEditingId] = useState(0);
  const [fields, setFields] = useState(EMPTY_FIELDS);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [imageError, setImageError] = useState(null);

  const [confirmDeleteId, setConfirmDeleteId] = useState(0);
  const [deleteError, setDeleteError] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchCategories() {
      try {
        setError(null);

        const { ok, status, data } = await apiRequest("admin/categories.php", {
          signal: controller.signal,
        });

        if (!ok) {
          setError(
            status === 401 || status === 403
              ? "شما به این بخش دسترسی ندارید."
              : "دریافت دسته‌بندی‌ها انجام نشد.",
          );
          return;
        }

        setCategories(data.items);
      } catch (err) {
        if (err.name === "AbortError") return;
        console.error(err);
        setError("ارتباط با سرور برقرار نشد لطفا دوباره تلاش کنید");
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchCategories();
    return () => controller.abort();
  }, [reloadKey]);

  function handleChange(event) {
    const { name, value } = event.target;
    setFields((prev) => ({ ...prev, [name]: value }));
  }

  function resetForm() {
    setEditingId(0);
    setFields(EMPTY_FIELDS);
    setErrors({});
    setFormError(null);
    setImageError(null);
  }

  function startEdit(category) {
    setEditingId(category.id);
    setFields({
      name: category.name,
      slug: category.slug,
      image: category.image || "",
    });
    setErrors({});
    setFormError(null);
    setImageError(null);
    setConfirmDeleteId(0);
    setDeleteError(null);
  }

  async function handleImageChange(event) {
    const input = event.target;
    const file = input.files?.[0];

    if (!file) return;

    setImageError(null);

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setImageError("فرمت عکس باید JPG یا PNG یا WebP باشد.");
      input.value = "";
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      setImageError("حجم عکس باید کمتر از ۸ مگابایت باشد.");
      input.value = "";
      return;
    }

    setUploadingImage(true);

    try {
      const formData = new FormData();
      formData.append("image", file);

      const { ok, status, data } = await apiRequest("admin/upload_image.php", {
        method: "POST",
        body: formData,
      });

      if (ok) {
        setFields((prev) => ({ ...prev, image: data.filename }));
      } else if (status === 413) {
        setImageError("حجم یا ابعاد عکس زیاد است.");
      } else if (status === 415) {
        setImageError("این فایل یک عکس معتبر نیست.");
      } else {
        setImageError("آپلود عکس انجام نشد. دوباره تلاش کنید.");
      }
    } catch (err) {
      console.error(err);
      setImageError("ارتباط با سرور برقرار نشد. لطفاً دوباره تلاش کنید.");
    } finally {
      input.value = "";
      setUploadingImage(false);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setErrors({});
    setFormError(null);

    try {
      const { ok, status, data } = await apiRequest("admin/save_category.php", {
        method: "POST",
        body: { id: editingId, ...fields },
      });

      if (ok) {
        resetForm();
        setReloadKey((prev) => prev + 1);
      } else if ((status === 422 || status === 409) && data?.errors) {
        setErrors(data.errors);
        setFormError("لطفاً خطاهای فرم را اصلاح کنید.");
      } else if (status === 404) {
        setFormError("این دسته دیگر وجود ندارد.");
        setReloadKey((prev) => prev + 1);
      } else {
        setFormError("ذخیره‌ی دسته انجام نشد. لطفاً دوباره تلاش کنید.");
      }
    } catch (err) {
      console.error(err);
      setFormError("ارتباط با سرور برقرار نشد لطفا دوباره تلاش کنید");
    }

    setSubmitting(false);
  }

  async function handleDelete(id) {
    setDeleting(true);
    setDeleteError(null);

    try {
      const { ok, status } = await apiRequest("admin/delete_category.php", {
        method: "POST",
        body: { id },
      });

      if (ok || status === 404) {
        setConfirmDeleteId(0);
        if (editingId === id) {
          resetForm();
        }
        setReloadKey((prev) => prev + 1);
      } else if (status === 409) {
        setDeleteError(
          "این دسته محصول دارد و حذف نمی‌شود. ابتدا محصولاتش را به دسته‌ی دیگری ببرید.",
        );
        setConfirmDeleteId(0);
        setReloadKey((prev) => prev + 1);
      } else {
        setDeleteError("حذف دسته انجام نشد. لطفاً دوباره تلاش کنید.");
      }
    } catch (err) {
      console.error(err);
      setDeleteError("ارتباط با سرور برقرار نشد لطفا دوباره تلاش کنید");
    }

    setDeleting(false);
  }

  return (
    <section className="admin-categories">
      <form
        className="admin-categories__form"
        onSubmit={handleSubmit}
        noValidate
      >
        <h2 className="admin-categories__heading">
          {editingId ? "ویرایش دسته" : "افزودن دسته"}
        </h2>

        <FormField
          id="category-name"
          name="name"
          label="نام دسته"
          value={fields.name}
          onChange={handleChange}
          error={errors.name}
        />
        <FormField
          id="category-slug"
          name="slug"
          label="نامک (آدرس دسته)"
          hint={
            editingId
              ? "با تغییر نامک، لینک‌های قبلی این دسته دیگر کار نمی‌کنند."
              : "فقط حروف انگلیسی کوچک، عدد و خط تیره. مثال: women-bag"
          }
          dir="ltr"
          value={fields.slug}
          onChange={handleChange}
          error={errors.slug}
        />
        <div className="admin-categories__image-field">
          <label htmlFor="category-image">تصویر دسته‌بندی</label>
          {fields.image && (
            <div className="admin-categories__image-preview">
              <img
                src={`${API_URL}/uploads/${fields.image}`}
                alt="پیش‌نمایش تصویر دسته‌بندی"
              />
              <button
                type="button"
                onClick={() => setFields((prev) => ({ ...prev, image: "" }))}
                disabled={uploadingImage}
              >
                حذف تصویر
              </button>
            </div>
          )}
          <input
            id="category-image"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleImageChange}
            disabled={uploadingImage}
          />
          <small>
            تصویر مربعی با سوژه در مرکز، نتیجه بهتری دارد. حداکثر حجم: ۸
            مگابایت.
          </small>
          {uploadingImage && <p>در حال آپلود تصویر...</p>}
          {imageError && (
            <p className="admin-categories__image-error" role="alert">
              {imageError}
            </p>
          )}
        </div>

        {formError && (
          <p className="admin-categories__banner" role="alert">
            {formError}
          </p>
        )}

        <div className="admin-categories__actions">
          <button
            type="submit"
            className="admin-categories__submit"
            disabled={submitting || uploadingImage}
          >
            {uploadingImage
              ? "در حال آپلود تصویر..."
              : submitting
                ? "در حال ذخیره..."
                : "ذخیره"}
          </button>
          {editingId > 0 && (
            <button
              type="button"
              className="admin-categories__cancel"
              onClick={resetForm}
            >
              انصراف
            </button>
          )}
        </div>
      </form>

      {deleteError && (
        <p className="admin-categories__banner" role="alert">
          {deleteError}
        </p>
      )}

      {loading ? (
        <p>در حال بارگذاری...</p>
      ) : error ? (
        <p>{error}</p>
      ) : categories.length === 0 ? (
        <p>هنوز دسته‌ای ساخته نشده است.</p>
      ) : (
        <ul className="admin-categories__list">
          {categories.map((category) => {
            const count = Number(category.products_count);
            const isConfirming = confirmDeleteId === category.id;

            return (
              <li key={category.id} className="admin-category">
                {category.image ? (
                  <img
                    className="admin-category__thumbnail"
                    src={`${API_URL}/uploads/${category.image}`}
                    alt=""
                  />
                ) : (
                  <span className="admin-category__thumbnail admin-category__thumbnail--empty">
                    {category.name.slice(0, 1)}
                  </span>
                )}
                <div className="admin-category__info">
                  <h3 className="admin-category__name">{category.name}</h3>
                  <p dir="ltr" className="admin-category__slug">
                    {category.slug}
                  </p>
                  <p className="admin-category__count">
                    {count.toLocaleString("fa-IR")} محصول
                  </p>
                </div>

                <div className="admin-category__buttons">
                  <button
                    type="button"
                    className="admin-category__button"
                    onClick={() => startEdit(category)}
                  >
                    ویرایش
                  </button>

                  {!isConfirming && (
                    <button
                      type="button"
                      className="admin-category__button admin-category__button--danger"
                      onClick={() => {
                        setConfirmDeleteId(category.id);
                        setDeleteError(null);
                      }}
                      disabled={count > 0 || deleting}
                      title={
                        count > 0
                          ? "دسته‌ای که محصول دارد حذف نمی‌شود"
                          : undefined
                      }
                    >
                      حذف
                    </button>
                  )}
                </div>

                {isConfirming && (
                  <div className="admin-category__confirm" role="alert">
                    <p>این دسته حذف شود؟ این کار قابل بازگشت نیست.</p>
                    <div className="admin-category__buttons">
                      <button
                        type="button"
                        className="admin-category__button admin-category__button--danger"
                        onClick={() => handleDelete(category.id)}
                        disabled={deleting}
                      >
                        بله، حذف شود
                      </button>
                      <button
                        type="button"
                        className="admin-category__button"
                        onClick={() => setConfirmDeleteId(0)}
                        disabled={deleting}
                      >
                        انصراف
                      </button>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

export default AdminCategories;
