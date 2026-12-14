import { useMemo, useState } from 'react';
import { Icon } from '../components/Icon.jsx';
import { MetricCard } from '../components/MetricCard.jsx';
import { ProgressBar } from '../components/ProgressBar.jsx';
import { ProductionChart } from '../components/ProductionChart.jsx';
import { StatusBadge } from '../components/StatusBadge.jsx';
import { PagePanel, EmptyState, SearchAndFilter, StatusControl, MachineStatusCard } from '../components/PagePrimitives.jsx';
import { machineStatuses, orderStatuses, shipmentStatuses, lotStatuses } from '../data/initialData.js';
/** Mostra o chão de fábrica e encaminha alterações ao estado central do aplicativo. */
export function MachinesPage({ machines, onStatusChange, onProduce }) {
  const running = machines.filter((machine) => machine.status === 'Operando').length;
  const stopped = machines.filter((machine) => machine.status === 'Parada').length;
  const setup = machines.filter((machine) => machine.status === 'Setup').length;
  return <div className="page-content"><div className="page-stat-row"><div><span>CADASTRADAS</span><strong>{machines.length}</strong></div><div><span>OPERANDO</span><strong className="stat-good">{running}</strong></div><div><span>EM SETUP</span><strong className="stat-warning">{setup}</strong></div><div><span>PARADAS</span><strong className="stat-danger">{stopped}</strong></div></div><div className="machine-full-grid">{machines.map((machine) => <MachineStatusCard key={machine.id} machine={machine} onStatusChange={onStatusChange} onProduce={onProduce} />)}</div><div className="demo-footnote"><Icon name="alerts" size={15} /><span>O botão “+10 un.” simula um apontamento no turno e está disponível para máquinas operando.</span></div></div>;
}
