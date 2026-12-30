import { ArrowRight, Eye, Heart, Music2, UserCog, Users } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { LatestSongs } from '../../components/admin/LatestSongs.jsx';
import { Panel, PeriodSelect } from '../../components/admin/Panel.jsx';
import { TopSongs } from '../../components/admin/TopSongs.jsx';
import { TrendChart } from '../../components/admin/TrendChart.jsx';
import { PageHeader } from '../../components/PageHeader.jsx';
import { AsyncContent } from '../../components/States.jsx';
import { useAsync } from '../../hooks/useAsync.js';
import { usePageMeta } from '../../hooks/usePageMeta.js';
import { getStats } from '../../services/adminService.js';
import { formatNumber } from '../../utils/labels.js';

const TILES = [['songs', 'Total de Músicas', Music2, '/admin/musicas'], ['artists', 'Artistas', Users, '/admin/artistas'], ['users', 'Usuários', UserCog, '/admin/usuarios'], ['views', 'Visualizações', Eye, '/admin/estatisticas'], ['favorites', 'Favoritos', Heart, '/admin/estatisticas']];

export default function Dashboard() {
  usePageMeta('Dashboard', undefined, { noindex: true });
  const [days, setDays] = useState(30);
  const state = useAsync((signal) => getStats(days, signal), [days]);
  return (
    <>
      <PageHeader title="Dashboard" />
      <AsyncContent {...state}>
        {(stats) => (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-5">
              {TILES.map(([key, label, Icon, to]) => (
                <Link key={key} to={to} className="card p-4 transition hover:border-brand/50">
                  <Icon className="h-6 w-6 text-brand" /><p className="mt-3 text-xs text-muted">{label}</p><p className="mt-0.5 text-2xl font-bold">{formatNumber(stats.totals[key])}</p>
                </Link>
              ))}
            </div>
            <Panel title={`Acessos nos últimos ${stats.days} dias`} action={<PeriodSelect value={days} onChange={setDays} />}><TrendChart data={stats.dailyViews} label="Visualizações por dia" unit="visualizações" /></Panel>
            <div className="grid gap-5 xl:grid-cols-2">
              <Panel title="Músicas mais acessadas"><TopSongs songs={stats.topSongs} /></Panel>
              <Panel title="Últimas músicas cadastradas" action={<Link to="/admin/musicas" className="flex items-center gap-1 text-sm text-brand hover:underline">Ver todas <ArrowRight className="h-4 w-4" /></Link>}><LatestSongs songs={stats.latestSongs} /></Panel>
            </div>
          </div>
        )}
      </AsyncContent>
    </>
  );
}
