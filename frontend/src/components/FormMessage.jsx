import { CircleAlert, LoaderCircle } from 'lucide-react';

export const FormError = ({ children }) =>
  children ? (
    <p role="alert" className="flex items-start gap-2 rounded-lg border border-danger/40 bg-danger/10 p-3 text-sm text-danger">
      <CircleAlert className="h-5 w-5 shrink-0" /> {children}
    </p>
  ) : null;

export const SubmitButton = ({ busy, children, className = '' }) => (
  <button type="submit" className={`btn-primary ${className}`} disabled={busy}>
    {busy && <LoaderCircle className="h-4 w-4 animate-spin" />}
    {children}
  </button>
);
