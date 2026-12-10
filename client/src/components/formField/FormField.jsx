import "./FormField.css";

function FormField({
  id,
  label,
  error,
  hint,
  multiline = false,
  ...inputProps
}) {
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  const describedBy =
    [hint && hintId, error && errorId].filter(Boolean).join(" ") || undefined;
  const Control = multiline ? "textarea" : "input";

  return (
    <div className="form-field">
      <label htmlFor={id} className="form-field__label">
        {label}
      </label>
      <Control
        {...inputProps}
        id={id}
        className={
          multiline
            ? "form-field__input form-field__input--multiline"
            : "form-field__input"
        }
        aria-invalid={error ? "true" : undefined}
        aria-describedby={describedBy}
      />
      {hint && (
        <p id={hintId} className="form-field__hint">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="form-field__error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export default FormField;