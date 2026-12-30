import { Link } from 'react-router-dom';
import heroBass from '../assets/hero-bass.svg';

export function AuthCard({ title, subtitle, children, footer }) {
  return (
    <div className="relative overflow-hidden">
      <img src={heroBass} alt="" className="absolute inset-0 h-full w-full object-cover opacity-30" />
      <div className="container-page relative flex min-h-[calc(100vh-14rem)] items-center justify-center py-12">
        <div className="card w-full max-w-md p-6 shadow-2xl shadow-black/40 sm:p-8">
          <h1 className="text-2xl font-bold">{title}</h1>
          {subtitle && <p className="mt-1.5 text-sm text-muted">{subtitle}</p>}
          <div className="mt-6">{children}</div>
          {footer && <p className="mt-6 text-center text-sm text-muted">{footer}</p>}
        </div>
      </div>
    </div>
  );
}

export const AuthLink = (props) => <Link {...props} className="font-semibold text-brand hover:underline" />;
