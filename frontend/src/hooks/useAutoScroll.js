import { useEffect } from 'react';

/** Rola a pagina continuamente ("speed" de 1 a 10) e avisa ao chegar ao fim. */
export function useAutoScroll(active, speed, onEnd) {
  useEffect(() => {
    if (!active) return undefined;
    let frame;
    let previous = performance.now();
    let position = window.scrollY;
    const step = (now) => {
      // Rolagem manual durante o acompanhamento: continua a partir do novo ponto.
      if (Math.abs(window.scrollY - position) > 3) position = window.scrollY;
      // Limita o intervalo para nao saltar quando a aba volta do segundo plano.
      position += (Math.min(now - previous, 100) / 1000) * speed * 9;
      previous = now;
      // Posicao absoluta: passos de 1 px se perdem no arredondamento de telas com escala fracionada.
      window.scrollTo(0, position);
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) onEnd();
      else frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [active, speed, onEnd]);
}
