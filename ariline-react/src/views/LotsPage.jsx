import { useMemo, useState } from 'react';
import { Icon } from '../components/Icon.jsx';
import { MetricCard } from '../components/MetricCard.jsx';
import { ProgressBar } from '../components/ProgressBar.jsx';
import { ProductionChart } from '../components/ProductionChart.jsx';
import { StatusBadge } from '../components/StatusBadge.jsx';
import { PagePanel, EmptyState, SearchAndFilter, StatusControl, MachineStatusCard } from '../components/PagePrimitives.jsx';
import { machineStatuses, orderStatuses, shipmentStatuses, lotStatuses } from '../data/initialData.js';
export function LotsPage({ lots, onStatusChange }) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('Todos');
  const rows = lots.filter((lot) => `${lot.id} ${lot.product}`.toLowerCase().includes(search.toLowerCase()) && (filter === 'Todos' || lot.status === filter));
  return <div className="page-content"><div className="page-stat-row"><div><span>LOTES REGISTRADOS</span><strong>{lots.length}</strong></div><div><span>EM ANDAMENTO</span><strong>{lots.filter((lot) => lot.status === 'Em andamento').length}</strong></div><div><span>LIBERADOS</span><strong className="stat-good">{lots.filter((lot) => lot.status === 'Liberado').length}</strong></div><div><span>BLOQUEADOS</span><strong className="stat-danger">{lots.filter((lot) => lot.status === 'Bloqueado').length}</strong></div></div><PagePanel className="data-panel"><div className="panel-head"><div><div className="eyebrow">RASTREABILIDADE</div><h2>Lotes e processos</h2></div><SearchAndFilter search={search} onSearch={setSearch} filter={filter} onFilter={setFilter} options={['Todos', ...lotStatuses]} placeholder="Buscar lote ou produto" /></div><div className="table-scroll"><table><thead><tr><th>CÓDIGO DO LOTE</th><th>PRODUTO</th><th>QUANTIDADE</th><th>RESPONSÁVEL</th><th>STATUS DA QUALIDADE</th></tr></thead><tbody>{rows.map((lot) => <tr key={lot.id}><td><span className="code-pill">{lot.id}</span></td><td><strong className="table-primary">{lot.product}</strong></td><td>{Number(lot.quantity).toLocaleString('pt-BR')} un.</td><td>{lot.responsible}</td><td><StatusControl label={`Status de qualidade do lote ${lot.id}`} status={lot.status} options={lotStatuses} onChange={(status) => onStatusChange(lot.id, status)} /></td></tr>)}</tbody></table>{rows.length === 0 && <EmptyState title="Nenhum lote encontrado" message="Ajuste a busca ou o status selecionado." />}</div></PagePanel><div className="demo-footnote"><Icon name="alerts" size={15} /><span>Status ilustrativos de rastreabilidade e qualidade; os registros não representam dados de produção reais.</span></div></div>;
}
