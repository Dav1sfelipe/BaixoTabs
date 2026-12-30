import { Select } from '../Select.jsx';

export function Panel({ title, action, className = '', children }) {
  return (
    <section className={`card min-w-0 p-5 ${className}`}>
      <div className="mb-4 flex items-center justify-between gap-3"><h2 className="font-bold">{title}</h2>{action}</div>
      {children}
    </section>
  );
}

export const PeriodSelect = ({ value, onChange }) => (
  <Select aria-label="Período" value={value} onChange={(event) => onChange(Number(event.target.value))}>
    <option value={7}>7 dias</option>
    <option value={30}>30 dias</option>
    <option value={90}>90 dias</option>
  </Select>
);
