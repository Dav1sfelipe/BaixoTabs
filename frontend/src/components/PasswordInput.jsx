import { Eye, EyeOff } from 'lucide-react';
import { forwardRef, useState } from 'react';

export const PasswordInput = forwardRef(function PasswordInput(props, ref) {
  const [visible, setVisible] = useState(false);
  const Icon = visible ? EyeOff : Eye;
  return (
    <div className="relative">
      <input ref={ref} {...props} type={visible ? 'text' : 'password'} className="field pr-11" />
      <button type="button" className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-muted hover:text-ink" onClick={() => setVisible(!visible)} aria-label={visible ? 'Ocultar senha' : 'Mostrar senha'}>
        <Icon className="h-[18px] w-[18px]" />
      </button>
    </div>
  );
});
