import { Icon } from './Icon.jsx';
import { StatusBadge } from './StatusBadge.jsx';
import { machineStatuses } from '../data/initialData.js';

// Peças compartilhadas pelas telas: composição, estados vazios, filtros e controle de máquina.
export function PagePanel({ children, className = '' }) {
  return <section className={`panel ${className}`}>{children}</section>;
}

export function EmptyState({ title, message }) {
  return <div className="empty-state"><span className="empty-state-icon"><Icon name="search" size={19} /></span><strong>{title}</strong><p>{message}</p></div>;
}

export function SearchAndFilter({ search, onSearch, filter, onFilter, options = ['Todos'], placeholder = 'Buscar...' }) {
  return <div className="table-tools"><label className="search-field"><Icon name="search" size={16} /><input value={search} onChange={(event) => onSearch(event.target.value)} placeholder={placeholder} aria-label={placeholder} /></label><label className="filter-field"><span>STATUS</span><select value={filter} onChange={(event) => onFilter(event.target.value)}>{options.map((item) => <option key={item}>{item}</option>)}</select><Icon name="chevron" size={14} /></label></div>;
}

export function StatusControl({ status, options, onChange, label }) {
  return <label className="status-control"><span className="sr-only">{label}</span><select value={status} onChange={(event) => onChange(event.target.value)}>{options.map((option) => <option key={option}>{option}</option>)}</select><Icon name="chevron" size={13} /></label>;
}

export function MachineStatusCard({ machine, onStatusChange, onProduce }) {
  const isUnavailable = ['Parada', 'Manutenção'].includes(machine.status);
  return <article className="panel machine-card"><div className="machine-card-heading"><div className="machine-thumb"><Icon name="machine" size={21} /></div><div className="machine-status-select"><StatusControl label={`Status de ${machine.name}`} status={machine.status} options={machineStatuses} onChange={(status) => onStatusChange(machine.id, status)} /></div></div><div className="machine-name-row"><div><h3>{machine.name}</h3><p>{machine.sector}</p></div><StatusBadge status={machine.status} /></div><div className="machine-info-grid"><div><small>OPERADOR</small><strong>{machine.operator || 'Não atribuído'}</strong></div><div><small>ORDEM ATUAL</small><strong>{machine.orderId || '—'}</strong></div></div>{isUnavailable && <div className="machine-stop-reason"><Icon name="alerts" size={14} />{machine.status === 'Manutenção' ? 'Manutenção: ' : 'Parada: '}{machine.stopReason || 'Motivo não informado'}</div>}<div className="machine-card-bottom"><span><Icon name="trend" size={14} />{machine.producedToday || 0} un. neste turno</span><button className="mini-action" onClick={() => onProduce(machine.id)} disabled={machine.status !== 'Operando' || !machine.orderId} title={machine.status === 'Operando' && machine.orderId ? 'Somar até 10 unidades à ordem' : 'Disponível para máquinas operando com ordem vinculada'}>+10 un.</button></div></article>;
}
