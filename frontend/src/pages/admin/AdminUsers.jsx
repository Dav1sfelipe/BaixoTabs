import { AdminList, SearchBox } from '../../components/admin/AdminList.jsx';
import { PageHeader } from '../../components/PageHeader.jsx';
import { Select } from '../../components/Select.jsx';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { useConfirm } from '../../contexts/ConfirmContext.jsx';
import { useToast } from '../../contexts/ToastContext.jsx';
import { useAdminList } from '../../hooks/useAdminList.js';
import { usePageMeta } from '../../hooks/usePageMeta.js';
import { adminUsers } from '../../services/adminService.js';
import { formatDate, formatNumber } from '../../utils/labels.js';

export default function AdminUsers() {
  usePageMeta('Gerenciar usuários', undefined, { noindex: true });
  const { user: current } = useAuth();
  const { state, query, setQuery, setPage } = useAdminList(adminUsers);
  const confirm = useConfirm();
  const toast = useToast();

  const update = async (user, changes, question) => {
    if (!(await confirm(question))) return;
    try {
      await adminUsers.update(user.id, changes);
      toast.success('Acesso atualizado.');
      state.reload();
    } catch (error) {
      toast.error(error.message);
    }
  };
  const changeRole = (user, role) =>
    update(user, { role }, role === 'admin'
      ? { title: 'Tornar administrador', message: `${user.name} terá acesso completo ao painel, inclusive para excluir conteúdos e alterar permissões.`, confirmLabel: 'Tornar administrador', danger: false }
      : { title: 'Remover administração', message: `${user.name} perderá o acesso ao painel.`, confirmLabel: 'Remover acesso' });
  const toggleActive = (user) =>
    update(user, { isActive: !user.isActive }, user.isActive
      ? { title: 'Desativar conta', message: `${user.name} será desconectado e não poderá entrar até a conta ser reativada.`, confirmLabel: 'Desativar' }
      : { title: 'Reativar conta', message: `${user.name} poderá entrar novamente.`, confirmLabel: 'Reativar', danger: false });

  const columns = [
    { label: 'Usuário', render: (user) => <div className="min-w-0"><span className="block font-medium">{user.name}{user.id === current.id && <span className="text-muted"> (você)</span>}</span><span className="text-xs text-muted">{user.email}</span></div> },
    { label: 'Desde', className: 'hidden md:table-cell', render: (user) => formatDate(user.createdAt) },
    { label: 'Favoritos', className: 'hidden md:table-cell tabular-nums', render: (user) => formatNumber(user.favoritesCount) },
    { label: 'Permissão', render: (user) => (
      <Select aria-label={`Permissão de ${user.name}`} className="w-40" value={user.role} disabled={user.id === current.id} onChange={(event) => changeRole(user, event.target.value)}><option value="user">Usuário</option><option value="admin">Administrador</option></Select>
    ) },
    { label: 'Conta', render: (user) => <span className={`chip ${user.isActive ? 'border-brand/40 text-brand' : 'text-danger'}`}>{user.isActive ? 'Ativa' : 'Desativada'}</span> }
  ];
  return (
    <>
      <PageHeader title="Usuários" subtitle="Seu próprio acesso só pode ser alterado por outro administrador." />
      <div className="mb-4 flex"><SearchBox value={query} onChange={setQuery} placeholder="Buscar por nome ou e-mail" /></div>
      <AdminList state={state} columns={columns} onPage={setPage} emptyTitle="Nenhum usuário encontrado" actions={(user) => user.id !== current.id && <button type="button" className="btn-ghost" onClick={() => toggleActive(user)}>{user.isActive ? 'Desativar' : 'Reativar'}</button>} />
    </>
  );
}
