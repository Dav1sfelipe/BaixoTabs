import { ChevronDown } from 'lucide-react';
import { forwardRef } from 'react';

export const Select = forwardRef(function Select({ className = '', children, ...props }, ref) {
  return (
    <span className={`relative inline-block ${className}`}>
      <select ref={ref} {...props} className="field appearance-none pr-9">
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
    </span>
  );
});
