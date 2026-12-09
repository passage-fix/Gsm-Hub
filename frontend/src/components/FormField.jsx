// A label, an input and its error message. Keeps the forms short and accessible:
// the label is linked to the input and the error is announced to screen readers.
import { forwardRef, useId } from 'react';

const FormField = forwardRef(function FormField({ label, error, hint, ...inputProps }, ref) {
  const id = useId();
  const errorId = `${id}-error`;
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-sm font-medium text-slate-700">{label}</label>
      <input
        id={id}
        ref={ref}
        aria-invalid={error ? 'true' : 'false'}
        aria-describedby={error ? errorId : undefined}
        className="rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-cyan-200 focus:outline-none"
        {...inputProps}
      />
      {hint && !error && <p className="text-xs text-slate-500">{hint}</p>}
      {error && <p id={errorId} className="text-xs text-red-600">{error}</p>}
    </div>
  );
});

export default FormField;
