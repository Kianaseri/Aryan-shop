import { useEffect, useState } from "react";
import { API_URL } from "../../../config/constants";
import { apiRequest } from "../../../utils/apiRequest";
import "./AdminBanners.css";

const MAX_FILE_SIZE = 8 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

function AdminBanners() {
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [deletingId, setDeletingId] = useState(0);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function loadBanners(signal) {
    try {
      const { ok, status, data } = await apiRequest("admin/banners.php", { signal });
      setError("");
      if (!ok) {
        setError(
          status === 401 || status === 403
            ? "شما به این بخش دسترسی ندارید."
            : "دریافت بنرها انجام نشد.",
        );
        return;
      }
      setBanners(data.items || []);
    } catch (err) {
      if (err.name !== "AbortError") {
        console.error(err);
        setError("ارتباط با سرور برقرار نشد.");
      }
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }

  useEffect(() => {
    const controller = new AbortController();

    async function fetchInitialBanners() {
      try {
        const { ok, status, data } = await apiRequest("admin/banners.php", {
          signal: controller.signal,
        });
        if (!ok) {
          setError(
            status === 401 || status === 403
              ? "شما به این بخش دسترسی ندارید."
              : "دریافت بنرها انجام نشد.",
          );
          return;
        }
        setBanners(data.items || []);
      } catch (err) {
        if (err.name !== "AbortError") {
          console.error(err);
          setError("ارتباط با سرور برقرار نشد.");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    fetchInitialBanners();
    return () => controller.abort();
  }, []);

  async function handleUpload(event) {
    const input = event.target;
    const file = input.files?.[0];
    if (!file) return;

    setError("");
    setMessage("");

    if (!ALLOWED_TYPES.includes(file.type)) {
      setError("فرمت تصویر باید JPG، PNG یا WebP باشد.");
      input.value = "";
      return;
    }
    if (file.size > MAX_FILE_SIZE) {
      setError("حجم تصویر نباید بیشتر از ۸ مگابایت باشد.");
      input.value = "";
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("image", file);
      const upload = await apiRequest("admin/upload_image.php", {
        method: "POST",
        body: formData,
      });

      if (!upload.ok) {
        setError(
          upload.status === 413
            ? "حجم یا ابعاد تصویر بیشتر از حد مجاز است."
            : upload.status === 415
              ? "فایل انتخاب‌شده تصویر معتبر نیست."
              : "آپلود تصویر انجام نشد.",
        );
        return;
      }

      const save = await apiRequest("admin/save_banner.php", {
        method: "POST",
        body: { image: upload.data.filename },
      });

      if (!save.ok) {
        setError(
          save.status === 409
            ? "حداکثر ۵ بنر قابل ثبت است."
            : "ثبت بنر انجام نشد. دوباره تلاش کنید.",
        );
        return;
      }

      setMessage("بنر با موفقیت اضافه شد.");
      await loadBanners();
    } catch (err) {
      console.error(err);
      setError("ارتباط با سرور برقرار نشد.");
    } finally {
      setUploading(false);
      input.value = "";
    }
  }

  async function handleDelete(banner) {
    if (!window.confirm("از حذف این بنر مطمئن هستید؟")) return;

    setDeletingId(banner.id);
    setError("");
    setMessage("");
    try {
      const { ok } = await apiRequest("admin/delete_banner.php", {
        method: "POST",
        body: { id: banner.id },
      });
      if (!ok) {
        setError("حذف بنر انجام نشد. دوباره تلاش کنید.");
        return;
      }
      setBanners((current) => current.filter((item) => item.id !== banner.id));
      setMessage("بنر حذف شد.");
    } catch (err) {
      console.error(err);
      setError("ارتباط با سرور برقرار نشد.");
    } finally {
      setDeletingId(0);
    }
  }

  return (
    <section className="admin-banners">
      <div className="admin-banners__intro">
        <div>
          <h2 className="admin-banners__heading">مدیریت بنرهای صفحه اصلی</h2>
          <p>حداکثر ۵ تصویر می‌توانید برای اسلایدر صفحه اصلی ثبت کنید.</p>
        </div>
        <span className="admin-banners__count">{banners.length} از ۵ بنر</span>
      </div>

      {error && <p className="admin-banners__message admin-banners__message--error" role="alert">{error}</p>}
      {message && <p className="admin-banners__message" role="status">{message}</p>}

      {banners.length < 5 && (
        <label className={`admin-banners__upload ${uploading ? "is-disabled" : ""}`}>
          <span>{uploading ? "در حال آپلود و ثبت بنر..." : "+ افزودن تصویر بنر"}</span>
          <small>JPG، PNG یا WebP · حداکثر ۸ مگابایت</small>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleUpload}
            disabled={uploading}
          />
        </label>
      )}

      {loading ? (
        <p>در حال بارگذاری بنرها...</p>
      ) : banners.length === 0 ? (
        <p className="admin-banners__empty">هنوز بنری ثبت نشده است.</p>
      ) : (
        <ul className="admin-banners__list">
          {banners.map((banner, index) => (
            <li className="admin-banner" key={banner.id}>
              <img src={`${API_URL}/uploads/${banner.image}`} alt={`بنر شماره ${index + 1}`} />
              <div className="admin-banner__footer">
                <span>بنر {index + 1}</span>
                <button
                  type="button"
                  onClick={() => handleDelete(banner)}
                  disabled={deletingId === banner.id}
                >
                  {deletingId === banner.id ? "در حال حذف..." : "حذف بنر"}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default AdminBanners;
