import { useMemo, useState } from 'react';
import { Icon } from '../components/Icon.jsx';
import { MetricCard } from '../components/MetricCard.jsx';
import { ProgressBar } from '../components/ProgressBar.jsx';
import { ProductionChart } from '../components/ProductionChart.jsx';
import { StatusBadge } from '../components/StatusBadge.jsx';
import { PagePanel, EmptyState, SearchAndFilter, StatusControl, MachineStatusCard } from '../components/PagePrimitives.jsx';
import { machineStatuses, orderStatuses, shipmentStatuses, lotStatuses } from '../data/initialData.js';
/** Permite localizar ordens, filtrar estados e acompanhar o progresso planejado. */
export function OrdersPage({ orders, machines, onStatusChange }) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('Todos');
  const rows = useMemo(() => orders.filter((order) => `${order.id} ${order.product}`.toLowerCase().includes(search.toLowerCase()) && (filter === 'Todos' || order.status === filter)), [orders, search, filter]);
  const inProduction = orders.filter((order) => order.status === 'Em produção').length;
  const finished = orders.filter((order) => order.status === 'Concluída').length;
  return <div className="page-content"><div className="page-stat-row"><div><span>ORDENS CADASTRADAS</span><strong>{orders.length}</strong></div><div><span>EM PRODUÇÃO</span><strong>{inProduction}</strong></div><div><span>CONCLUÍDAS</span><strong>{finished}</strong></div></div><PagePanel className="data-panel"><div className="panel-head"><div><div className="eyebrow">PLANEJAMENTO E EXECUÇÃO</div><h2>Quadro de ordens</h2></div><SearchAndFilter search={search} onSearch={setSearch} filter={filter} onFilter={setFilter} options={['Todos', ...orderStatuses]} placeholder="Buscar OP ou produto" /></div><div className="table-scroll"><table><thead><tr><th>ORDEM / PRODUTO</th><th>MÁQUINA</th><th>TURNO</th><th>PRODUÇÃO</th><th>ENTREGA</th><th>STATUS</th></tr></thead><tbody>{rows.map((order) => { const machine = machines.find((item) => item.id === order.machineId); const percent = order.quantity ? Math.round(order.produced / order.quantity * 100) : 0; return <tr key={order.id}><td><strong className="table-primary">{order.id}</strong><span className="table-secondary">{order.product}</span></td><td>{machine?.name || 'Não atribuída'}</td><td>{order.shift}</td><td><div className="order-progress-cell"><ProgressBar value={percent} label={`Progresso de ${order.id}`} /><span>{Number(order.produced).toLocaleString('pt-BR')} / {Number(order.quantity).toLocaleString('pt-BR')}</span></div></td><td>{order.due || '—'}</td><td><StatusControl label={`Status da ordem ${order.id}`} status={order.status} options={orderStatuses} onChange={(status) => onStatusChange(order.id, status)} /></td></tr>; })}</tbody></table>{rows.length === 0 && <EmptyState title="Nenhuma ordem encontrada" message="Ajuste a busca ou escolha outro status." />}</div></PagePanel><div className="demo-footnote"><Icon name="alerts" size={15} /><span>Atualizações de status e registros de produção são armazenados localmente neste navegador.</span></div></div>;
}
