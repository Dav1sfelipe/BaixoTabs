import { useEffect, useRef, useState } from 'react';
import { formatNumber } from '../../utils/labels.js';

const HEIGHT = 240;
const PAD = { top: 16, right: 14, bottom: 28, left: 46 };
const dayMonth = (date) => `${date.slice(8, 10)}/${date.slice(5, 7)}`;

/** Escala com passos inteiros e redondos: 1, 2 ou 5 x 10^n. */
function niceTicks(max) {
  const rough = Math.max(1, max / 4);
  const power = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 5, 10].map((factor) => factor * power).find((value) => value >= rough);
  const count = Math.max(1, Math.ceil(max / step));
  return Array.from({ length: count + 1 }, (_, index) => index * step);
}

/** Serie unica ao longo do tempo, com leitura por mouse, toque ou setas do teclado. */
export function TrendChart({ data, label, unit }) {
  const box = useRef(null);
  const [width, setWidth] = useState(640);
  const [hover, setHover] = useState(null);
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(box.current);
    return () => observer.disconnect();
  }, []);

  const ticks = niceTicks(Math.max(...data.map((point) => point.value)));
  const top = ticks.at(-1);
  const innerWidth = Math.max(1, width - PAD.left - PAD.right);
  const x = (index) => PAD.left + (index / Math.max(1, data.length - 1)) * innerWidth;
  const y = (value) => PAD.top + (1 - value / top) * (HEIGHT - PAD.top - PAD.bottom);
  const line = data.map((point, index) => `${index ? 'L' : 'M'}${x(index).toFixed(1)} ${y(point.value).toFixed(1)}`).join('');
  const every = Math.ceil(data.length / Math.max(2, Math.floor(innerWidth / 72)));
  const last = data.length - 1;
  const point = data[hover];

  const onMove = (event) => {
    const position = event.clientX - box.current.getBoundingClientRect().left - PAD.left;
    setHover(Math.min(last, Math.max(0, Math.round((position / innerWidth) * last))));
  };
  const onKeyDown = (event) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!step) return;
    event.preventDefault();
    setHover((current) => Math.min(last, Math.max(0, (current ?? last) + step)));
  };

  return (
    <div>
      <div ref={box} className="relative touch-pan-y rounded" tabIndex={0} role="group" aria-label={`${label}. Use as setas para ler os valores.`} onPointerMove={onMove} onPointerDown={onMove} onPointerLeave={() => setHover(null)} onKeyDown={onKeyDown} onBlur={() => setHover(null)}>
        <svg width={width} height={HEIGHT} className="block" aria-hidden="true">
          {ticks.map((tick) => (
            <g key={tick}>
              <line x1={PAD.left} x2={width - PAD.right} y1={y(tick)} y2={y(tick)} stroke="#30343B" />
              <text x={PAD.left - 10} y={y(tick) + 4} textAnchor="end" className="fill-muted text-[11px]">{formatNumber(tick)}</text>
            </g>
          ))}
          {data.map((item, index) => (last - index) % every === 0 && <text key={item.date} x={x(index)} y={HEIGHT - 8} textAnchor={index === last ? 'end' : 'middle'} className="fill-muted text-[11px]">{dayMonth(item.date)}</text>)}
          <path d={`${line}L${x(last)} ${y(0)}L${x(0)} ${y(0)}Z`} fill="#16B978" opacity=".14" />
          <path d={line} fill="none" stroke="#16B978" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
          {point && (
            <>
              <line x1={x(hover)} x2={x(hover)} y1={PAD.top} y2={y(0)} stroke="#A0A5AE" strokeOpacity=".6" />
              <circle cx={x(hover)} cy={y(point.value)} r="5" fill="#16B978" stroke="#1B1D22" strokeWidth="2" />
            </>
          )}
        </svg>
        {point && (
          <div role="status" className="pointer-events-none absolute top-1 whitespace-nowrap rounded-lg border border-line bg-raised px-3 py-1.5 text-xs shadow-lg" style={{ left: x(hover), transform: `translateX(${hover > last / 2 ? 'calc(-100% - 10px)' : '10px'})` }}>
            <span className="text-muted">{dayMonth(point.date)}</span> <strong>{formatNumber(point.value)}</strong> {unit}
          </div>
        )}
      </div>
      <details className="mt-2 text-xs text-muted">
        <summary className="cursor-pointer hover:text-ink">Ver como tabela</summary>
        <div className="mt-2 max-h-48 overflow-y-auto">
          <table className="w-full text-left">
            <thead><tr><th className="py-1 font-medium">Dia</th><th className="py-1 font-medium">{label}</th></tr></thead>
            <tbody>{[...data].reverse().map((item) => <tr key={item.date} className="border-t border-line"><td className="py-1">{dayMonth(item.date)}</td><td className="py-1 text-ink">{formatNumber(item.value)}</td></tr>)}</tbody>
          </table>
        </div>
      </details>
    </div>
  );
}
