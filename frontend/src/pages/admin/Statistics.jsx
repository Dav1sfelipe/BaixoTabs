import { useState } from 'react';
import { LatestSongs } from '../../components/admin/LatestSongs.jsx';
import { Panel, PeriodSelect } from '../../components/admin/Panel.jsx';
import { TopSongs } from '../../components/admin/TopSongs.jsx';
import { TrendChart } from '../../components/admin/TrendChart.jsx';
import { PageHeader } from '../../components/PageHeader.jsx';
import { AsyncContent } from '../../components/States.jsx';
import { useAsync } from '../../hooks/useAsync.js';
import { usePageMeta } from '../../hooks/usePageMeta.js';
import { getStats } from '../../services/adminService.js';
import { plural } from '../../utils/labels.js';

const sum = (series) => series.reduce((total, point) => total + point.value, 0);

export default function Statistics() {
  usePageMeta('Estatísticas', undefined, { noindex: true });
  const [days, setDays] = useState(30);
  const state = useAsync((signal) => getStats(days, signal), [days]);
  return (
    <>
      <PageHeader title="Estatísticas" subtitle="Cada visitante conta uma visualização por música a cada 30 minutos."><PeriodSelect value={days} onChange={setDays} /></PageHeader>
      <AsyncContent {...state}>
        {(stats) => (
          <div className="grid gap-5 xl:grid-cols-2">
            <Panel title="Visualizações" action={<span className="text-sm text-muted">{plural(sum(stats.dailyViews), 'no período', 'no período')}</span>}><TrendChart data={stats.dailyViews} label="Visualizações por dia" unit="visualizações" /></Panel>
            <Panel title="Crescimento de usuários" action={<span className="text-sm text-muted">{plural(stats.totals.users, 'conta', 'contas')}</span>}><TrendChart data={stats.userGrowth} label="Total de usuários" unit="usuários" /></Panel>
            <Panel title="Músicas mais acessadas"><TopSongs songs={stats.topSongs} /></Panel>
            <Panel title="Conteúdos recentes"><LatestSongs songs={stats.latestSongs} /></Panel>
          </div>
        )}
      </AsyncContent>
    </>
  );
}
