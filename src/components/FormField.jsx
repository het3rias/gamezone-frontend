// Campo de formulario accesible: label asociada, mensaje de error contextual y sugerencia (hint).
export default function FormField({ id, label, error, hint, children, required }) {
  return (
    <div className="mb-3">
      <label htmlFor={id} className="form-label">
        {label}
        {required && <span className="text-danger"> *</span>}
      </label>
      {children}
      {hint && !error && <div className="form-text">{hint}</div>}
      {error && (
        <div className="invalid-feedback d-block" role="alert" id={`${id}-error`}>
          {error}
        </div>
      )}
    </div>
  );
}

export function claseInput(error, tocado) {
  return `form-control ${error ? 'is-invalid' : tocado ? 'is-valid' : ''}`;
}
