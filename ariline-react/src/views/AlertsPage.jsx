import { useMemo, useState } from 'react';
import { Icon } from '../components/Icon.jsx';
import { MetricCard } from '../components/MetricCard.jsx';
import { ProgressBar } from '../components/ProgressBar.jsx';
import { ProductionChart } from '../components/ProductionChart.jsx';
import { StatusBadge } from '../components/StatusBadge.jsx';
import { PagePanel, EmptyState, SearchAndFilter, StatusControl, MachineStatusCard } from '../components/PagePrimitives.jsx';
import { machineStatuses, orderStatuses, shipmentStatuses, lotStatuses } from '../data/initialData.js';
export function AlertsPage({ alerts, handovers, onNavigate }) {
  const latest = handovers[handovers.length - 1];
  return <div className="page-content"><div className="alert-summary-strip"><div className="alert-summary-icon"><Icon name="alerts" size={20} /></div><div><strong>{alerts.length} pontos de atenção</strong><span>Gerados a partir dos dados demonstrativos de máquinas e estoque.</span></div></div><div className="alert-cards">{alerts.length === 0 ? <PagePanel><EmptyState title="Nenhum alerta ativo" message="A operação está sem pontos de atenção no momento." /></PagePanel> : alerts.map((alert) => <article className={`panel alert-detail alert-${alert.level}`} key={alert.id}><span className="alert-detail-icon"><Icon name={alert.icon} size={19} /></span><div className="alert-detail-copy"><div className="alert-detail-top"><StatusBadge status={alert.level === 'danger' ? 'Crítico' : 'Atenção'} /><small>{alert.source}</small></div><h3>{alert.title}</h3><p>{alert.description}</p><button className="text-action" onClick={() => onNavigate(alert.target)}>Ver módulo relacionado <Icon name="arrow" size={14} /></button></div></article>)}</div><PagePanel className="handover-panel"><div className="panel-head"><div><div className="eyebrow">CONTINUIDADE ENTRE TURNOS</div><h2>Última passagem de turno</h2></div><Icon name="clock" size={19} /></div>{latest ? <div className="handover-content"><div className="handover-meta"><strong>{latest.shift}</strong><span>{latest.createdAt}</span><span>Próximo responsável: <b>{latest.nextResponsible}</b></span></div><p>{latest.notes}</p></div> : <EmptyState title="Sem passagem registrada" message="Use “Encerrar turno” para deixar as pendências para a próxima equipe." />}</PagePanel></div>;
}
