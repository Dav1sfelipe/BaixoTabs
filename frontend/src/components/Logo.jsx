import { Link } from 'react-router-dom';

export function BassIcon({ className = 'h-9 w-9' }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <g fill="#16B978"><path d="M27.5 1.8 31 5.3l-2.1 1.2-1.6-.2L17.6 16l.3 1.9c1.7.6 2.7 2 2.3 3.5-.3 1.4-1.6 1.8-2 3-.6 1.7-.7 3.6-2.6 5.1-2.7 2.1-7.2 1.4-10.3-1.700S1.500 20.200 3.600 17.500c1.500-1.900 3.400-2 5.100-2.600 1.200-.4 1.600-1.700 3-2 1.200-.2 2.300.4 3 1.500l1.500.1 9.700-9.700-.1-1.500z"/></g>
      <path d="m7.500 21.500 3.800 3.800M10.600 18.400l3.800 3.800" stroke="#101114" strokeWidth="1.700" strokeLinecap="round" />
      <path d="M12.500 21 28.500 5" stroke="#101114" strokeWidth=".7" />
    </svg>
  );
}

export function Logo({ to = '/', tagline }) {
  return (
    <Link to={to} className="flex shrink-0 items-center gap-2.5" aria-label="BaixoTabs, página inicial">
      <BassIcon className="h-10 w-10" />
      <span className="leading-tight">
        <span className="block text-xl font-bold tracking-tight">
          Baixo<span className="text-brand">Tabs</span>
        </span>
        {tagline && <span className="hidden text-[11px] text-ink/80 sm:block">{tagline}</span>}
      </span>
    </Link>
  );
}
