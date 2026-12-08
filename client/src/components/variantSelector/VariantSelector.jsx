import { formatSize } from "../../utils/formatSize";
import "./VariantSelector.css";

function VariantSelector({ selection }) {
  const { sizes, colors, size, color, setSize, setColor, isAvailable } =
    selection;

  return (
    <div className="variant-selector">
      <fieldset className="variant-selector__group">
        <legend className="variant-selector__legend">سایز</legend>
        <div className="variant-selector__options">
          {sizes.map((option, index) => (
            <div key={option} className="variant-selector__option">
              <input
                type="radio"
                name="size"
                id={`variant-size-${index}`}
                className="variant-selector__input"
                checked={size === option}
                disabled={!isAvailable(option, color)}
                onChange={() => setSize(option)}
              />
              <label
                htmlFor={`variant-size-${index}`}
                className="variant-selector__label"
              >
                {formatSize(option)}
              </label>
            </div>
          ))}
        </div>
      </fieldset>

      <fieldset className="variant-selector__group">
        <legend className="variant-selector__legend">رنگ</legend>
        <div className="variant-selector__options">
          {colors.map((option, index) => (
            <div key={option.name} className="variant-selector__option">
              <input
                type="radio"
                name="color"
                id={`variant-color-${index}`}
                className="variant-selector__input"
                checked={color === option.name}
                disabled={!isAvailable(size, option.name)}
                onChange={() => setColor(option.name)}
              />
              <label
                htmlFor={`variant-color-${index}`}
                className="variant-selector__label"
              >
                <span
                  className="variant-selector__swatch"
                  style={{ backgroundColor: option.hex }}
                  aria-hidden="true"
                ></span>
                {option.name}
              </label>
            </div>
          ))}
        </div>
      </fieldset>
    </div>
  );
}

export default VariantSelector;