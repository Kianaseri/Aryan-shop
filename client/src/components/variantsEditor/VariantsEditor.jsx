import { createVariantRow } from "../../utils/variantRow";
import ImageUploader from "../imageUploader/ImageUploader";
import "./VariantsEditor.css";

function VariantsEditor({ variants, onChange, error }) {
  function updateRow(uid, field, value) {
    const current = variants.find((variant) => variant.uid === uid);
    if (!current) return;

    if (field === "image") {
      onChange(variants.map((variant) =>
        variant.color_name === current.color_name
          ? { ...variant, image: value }
          : variant,
      ));
      return;
    }

    if (field === "color_name") {
      const existingColorImage = variants.find(
        (variant) => variant.uid !== uid && variant.color_name === value,
      )?.image || "";
      onChange(variants.map((variant) =>
        variant.uid === uid
          ? { ...variant, color_name: value, image: existingColorImage }
          : variant,
      ));
      return;
    }

    onChange(variants.map((variant) =>
      variant.uid === uid ? { ...variant, [field]: value } : variant,
    ));
  }

  function removeRow(uid) {
    onChange(variants.filter((variant) => variant.uid !== uid));
  }

  function addRow() {
    onChange([...variants, createVariantRow()]);
  }

  return (
    <fieldset className="variants-editor">
      <legend className="variants-editor__legend">سایز، رنگ و موجودی</legend>

      <ul className="variants-editor__list">
        {variants.map((variant, index) => {
          const row = (index + 1).toLocaleString("fa-IR");

          return (
            <li key={variant.uid} className="variants-editor__row">
              <label className="variants-editor__field">
                <span className="variants-editor__label">سایز</span>
                <input
                  className="variants-editor__input"
                  value={variant.size}
                  onChange={(event) =>
                    updateRow(variant.uid, "size", event.target.value)
                  }
                  aria-label={`سایز ردیف ${row}`}
                  placeholder="مثلاً ۴۰ یا M"
                />
              </label>

              <label className="variants-editor__field">
                <span className="variants-editor__label">نام رنگ</span>
                <input
                  className="variants-editor__input"
                  value={variant.color_name}
                  onChange={(event) =>
                    updateRow(variant.uid, "color_name", event.target.value)
                  }
                  aria-label={`نام رنگ ردیف ${row}`}
                  placeholder="مثلاً مشکی"
                />
              </label>

              <label className="variants-editor__field">
                <span className="variants-editor__label">رنگ</span>
                <input
                  type="color"
                  className="variants-editor__color"
                  value={variant.color_hex}
                  onChange={(event) =>
                    updateRow(variant.uid, "color_hex", event.target.value)
                  }
                  aria-label={`انتخاب رنگ ردیف ${row}`}
                />
              </label>

              <label className="variants-editor__field">
                <span className="variants-editor__label">موجودی</span>
                <input
                  className="variants-editor__input"
                  inputMode="numeric"
                  dir="ltr"
                  value={variant.stock}
                  onChange={(event) =>
                    updateRow(variant.uid, "stock", event.target.value)
                  }
                  aria-label={`موجودی ردیف ${row}`}
                />
              </label>

              <div className="variants-editor__image">
                <ImageUploader
                  value={variant.image || ""}
                  label="تصویر این رنگ"
                  onChange={(filename) => updateRow(variant.uid, "image", filename)}
                />
              </div>

              <button
                type="button"
                className="variants-editor__remove"
                onClick={() => removeRow(variant.uid)}
                aria-label={`حذف ردیف ${row}`}
              >
                حذف
              </button>
            </li>
          );
        })}
      </ul>

      <button type="button" className="variants-editor__add" onClick={addRow}>
        افزودن ترکیب جدید
      </button>

      <p className="variants-editor__note">
        ترکیبی که حذف کنید، بعد از ذخیره از سایت هم حذف می‌شود.
      </p>

      {error && (
        <p className="variants-editor__error" role="alert">
          {error}
        </p>
      )}
    </fieldset>
  );
}

export default VariantsEditor;