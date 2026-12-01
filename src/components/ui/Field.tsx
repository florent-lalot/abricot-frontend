type FieldProps = {
  id: string;
  label: string;
  type?: string;
  autoComplete?: string;
  required?: boolean;
  requiredMark?: boolean;
  hint?: string;
  defaultValue?: string;
  error?: string;
};

export default function Field({
  id,
  label,
  type = "text",
  autoComplete,
  required,
  requiredMark,
  hint,
  defaultValue,
  error,
}: FieldProps) {
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy =
    [hint && hintId, error && errorId].filter(Boolean).join(" ") || undefined;

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-sm">
        {label}
        {requiredMark && <span aria-hidden="true">*</span>}
      </label>
      <input
        id={id}
        name={id}
        type={type}
        autoComplete={autoComplete}
        required={required}
        defaultValue={defaultValue}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={`h-[50px] rounded-lg border bg-white px-4 ${
          error ? "border-red-700" : "border-grey-200"
        }`}
      />
      {hint && (
        <p id={hintId} className="text-grey-600 text-xs">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
