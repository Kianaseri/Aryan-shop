import { useId, useState } from "react";
import { API_URL } from "../../config/constants";
import { apiRequest } from "../../utils/apiRequest";
import "./ImageUploader.css";

const MAX_SIZE = 8 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

function ImageUploader({ value, onChange, error, label = "تصویر محصول" }) {
  const generatedId = useId();
  const inputId = `image-upload-${generatedId}`;
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState(null);

  async function handleFileChange(event) {
    const input = event.target;
    const file = input.files?.[0];

    if (!file) return;

    setUploadError(null);

    if (!ALLOWED_TYPES.includes(file.type)) {
      setUploadError("فرمت عکس باید JPG یا PNG یا WebP باشد.");
      input.value = "";
      return;
    }

    if (file.size > MAX_SIZE) {
      setUploadError("حجم عکس باید کمتر از ۸ مگابایت باشد.");
      input.value = "";
      return;
    }

    setUploading(true);

    try {
      const formData = new FormData();
      formData.append("image", file);

      const { ok, status, data } = await apiRequest("admin/upload_image.php", {
        method: "POST",
        body: formData,
      });

      if (ok) {
        onChange(data.filename);
      } else if (status === 413) {
        setUploadError(
          "حجم یا ابعاد عکس زیاد است. اگر عکس کمتر از ۸ مگابایت است، محدودیت آپلود سرور (php.ini) را بررسی کنید.",
        );
      } else if (status === 415) {
        setUploadError("این فایل یک عکس معتبر نیست.");
      } else {
        setUploadError("آپلود عکس انجام نشد. دوباره تلاش کنید.");
      }
    } catch (err) {
      console.error(err);
      setUploadError("ارتباط با سرور برقرار نشد لطفا دوباره تلاش کنید");
    }

    input.value = "";
    setUploading(false);
  }

  const message = uploadError || error;

  return (
    <div className="image-uploader">
      <label htmlFor={inputId} className="image-uploader__label">
        {label}
      </label>

      {value && (
        <div className="image-uploader__preview">
          <img
            src={`${API_URL}/uploads/${value}`}
            alt="پیش‌نمایش تصویر محصول"
            className="image-uploader__image"
          />
          <button
            type="button"
            className="image-uploader__remove"
            onClick={() => onChange("")}
          >
            حذف تصویر
          </button>
        </div>
      )}

      <input
        id={inputId}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="image-uploader__input"
        onChange={handleFileChange}
        disabled={uploading}
        aria-describedby={message ? `${inputId}-error` : undefined}
      />

      {uploading && <p className="image-uploader__status">در حال آپلود...</p>}

      {message && (
        <p
          id={`${inputId}-error`}
          className="image-uploader__error"
          role="alert"
        >
          {message}
        </p>
      )}
    </div>
  );
}

export default ImageUploader;