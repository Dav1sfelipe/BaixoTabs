import { Hand, Info, ListMusic, MoveHorizontal, ShieldCheck } from 'lucide-react';
import { PageHeader } from '../components/PageHeader.jsx';
import { usePageMeta } from '../hooks/usePageMeta.js';

const SYMBOLS = [['0', 'corda solta'], ['3', 'pressione a casa 3'], ['5h7', 'hammer-on: da casa 5 para a 7'], ['7p5', 'pull-off: da casa 7 para a 5'], ['5/7', 'slide subindo'], ['7\\5', 'slide descendo'], ['x', 'nota morta (abafada)'], ['7b', 'bend'], ['5~', 'vibrato']];
const FEATURES = [
  [ListMusic, 'Tudo por trechos', 'Introdução, verso, refrão e solo aparecem separados, cada um com a sua letra e a sua tablatura.'],
  [MoveHorizontal, 'No seu tom', 'A transposição recalcula tom, cifras e casas, sempre dentro do que o instrumento alcança.'],
  [Hand, 'Mãos livres', 'A rolagem automática acompanha o seu ritmo, com velocidade ajustável.']
];

export default function About() {
  usePageMeta('Sobre', 'Conheça o BaixoTabs, aprenda a ler tablaturas de contrabaixo e veja nossa política de direitos autorais.');
  return (
    <div className="container-page max-w-5xl py-8 sm:py-10">
      <PageHeader icon={Info} title="Sobre o BaixoTabs" />
      <p className="max-w-3xl text-lg leading-relaxed text-ink/90">
        O BaixoTabs é uma plataforma feita para quem toca contrabaixo. Em vez de adaptar cifras de violão, você encontra a linha de baixo escrita para o seu instrumento, junto da letra e das cifras.
      </p>
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {FEATURES.map(([Icon, title, text]) => (
          <div key={title} className="card p-5">
            <Icon className="h-6 w-6 text-brand" />
            <h2 className="mt-3 font-semibold">{title}</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-muted">{text}</p>
          </div>
        ))}
      </div>
      <section className="mt-12 grid gap-8 md:grid-cols-2">
        <div>
          <h2 className="text-xl font-bold">Como ler a tablatura</h2>
          <p className="mt-3 leading-relaxed text-muted">
            Cada linha é uma corda. A de cima (G) é a mais aguda e a de baixo (E) é a mais grave, como você vê o braço ao olhar para o instrumento. Os números são as casas. Leia da esquerda para a direita.
          </p>
          <div className="card mt-4 overflow-x-auto p-4"><pre className="tab-text text-sm">{'G|-----------------|\nD|---------5-7-5---|\nA|-----5h7-------7-|\nE|-0-0-------------|'}</pre></div>
        </div>
        <div>
          <h2 className="text-xl font-bold">Símbolos</h2>
          <dl className="mt-3 divide-y divide-line">
            {SYMBOLS.map(([symbol, meaning]) => (
              <div key={symbol} className="flex gap-4 py-2 text-sm"><dt className="w-12 shrink-0 font-mono text-brand">{symbol}</dt><dd className="text-muted">{meaning}</dd></div>
            ))}
          </dl>
        </div>
      </section>
      <section id="direitos-autorais" className="card mt-12 scroll-mt-24 p-6">
        <h2 className="flex items-center gap-2.5 text-xl font-bold"><ShieldCheck className="h-6 w-6 text-brand" /> Direitos autorais</h2>
        <p className="mt-3 leading-relaxed text-muted">
          Publicamos somente conteúdo próprio, licenciado, autorizado ou em domínio público. A origem é declarada antes da publicação e aparece na aba Informações de cada música. Os vídeos são exibidos pelos players oficiais do YouTube e do Vimeo.
        </p>
        <p className="mt-3 leading-relaxed text-muted">
          O catálogo de demonstração usa artistas, músicas, letras e imagens fictícios, criados para o BaixoTabs.
        </p>
      </section>
    </div>
  );
}
