import { useState } from 'react';
import { Icon } from '../components/Icon.jsx';
import { PagePanel, StatusControl } from '../components/PagePrimitives.jsx';
import { StatusBadge } from '../components/StatusBadge.jsx';
import { ProgressBar } from '../components/ProgressBar.jsx';
import { machineStatuses } from '../data/initialData.js';
import './PlantPage.css';

const areas = [
  { id: 'Usinagem', label: 'Usinagem', hint: 'Processos de corte e acabamento' },
  { id: 'Estamparia', label: 'Estamparia', hint: 'Conformação e montagem' },
  { id: 'Moldagem', label: 'Moldagem', hint: 'Injeção e preparação de moldes' },
  { id: 'Logística', label: 'Recebimento e expedição', hint: 'Entradas, preparação e saída de pedidos' },
];

/** Mapa esquemático para relacionar máquinas às áreas da planta demonstrativa. */
export function PlantPage({ machines, orders, onStatusChange, onNavigate }) {
  const [selectedId, setSelectedId] = useState(machines[0]?.id ?? '');
  const displayAreas = [...areas, ...[...new Set(machines.map((machine) => machine.sector).filter((sector) => sector && !areas.some((area) => area.id === sector)))].map((sector) => ({ id: sector, label: sector, hint: 'Equipamentos cadastrados' }))];
  const selected = machines.find((machine) => machine.id === selectedId) || machines[0];
  const order = selected ? orders.find((item) => item.id === selected.orderId) : null;
  const progress = order ? Math.round((Number(order.produced) / Math.max(1, Number(order.quantity))) * 100) : 0;
  const operating = machines.filter((machine) => machine.status === 'Operando').length;
  const attention = machines.filter((machine) => ['Parada', 'Manutenção'].includes(machine.status)).length;

  return <div className="page-content">
    <div className="page-stat-row plant-stat-row">
      <div><span>MÁQUINAS MAPEADAS</span><strong>{String(machines.length).padStart(2, '0')}</strong></div>
      <div><span>OPERANDO</span><strong className="stat-good">{String(operating).padStart(2, '0')}</strong></div>
      <div><span>PONTOS DE ATENÇÃO</span><strong className={attention ? 'stat-danger' : 'stat-good'}>{String(attention).padStart(2, '0')}</strong></div>
      <div><span>CONTEXTO</span><strong className="plant-context-value">METAL-MECÂNICA</strong></div>
    </div>

    <div className="plant-workspace">
      <PagePanel className="plant-map-panel">
        <div className="plant-panel-head">
          <div><div className="eyebrow">MAPA ESQUEMÁTICO DA PLANTA</div><h2>Fluxo entre áreas</h2></div>
          <span className="plant-demo-label"><i />VISÃO DA PLANTA</span>
        </div>
        <div className="plant-legend" aria-label="Legenda do mapa">
          <span><i className="plant-dot dot-running" />Operando</span>
          <span><i className="plant-dot dot-setup" />Setup</span>
          <span><i className="plant-dot dot-stopped" />Parada ou manutenção</span>
          <span className="plant-select-hint">Selecione uma máquina para abrir os detalhes</span>
        </div>
        <div className="plant-map-surface" aria-label="Planta esquemática com áreas e máquinas selecionáveis">
          <div className="plant-corridor plant-corridor-horizontal"><span>Corredor de circulação</span></div>
          <div className="plant-corridor plant-corridor-vertical" aria-hidden="true" />
          <div className="plant-area-grid">
            {displayAreas.map((area) => {
              const areaMachines = machines.filter((machine) => machine.sector === area.id);
              const areaClass = 'plant-area plant-area-' + area.id.toLowerCase();
              return <section className={areaClass} key={area.id} aria-label={'Área de ' + area.label}>
                <div className="plant-area-heading"><div><strong>{area.label}</strong><small>{area.hint}</small></div><span>{String(areaMachines.length).padStart(2, '0')} MÁQ.</span></div>
                <div className="plant-area-machines">
                  {areaMachines.length ? areaMachines.map((machine) => {
                    const condition = machine.status === 'Operando' ? 'machine-running' : ['Parada', 'Manutenção'].includes(machine.status) ? 'machine-stopped' : 'machine-setup';
                    const active = selected?.id === machine.id ? 'plant-machine-selected' : '';
                    return <button type="button" key={machine.id} className={'plant-machine ' + condition + ' ' + active} onClick={() => setSelectedId(machine.id)} aria-pressed={selected?.id === machine.id}>
                      <span className="plant-machine-icon"><Icon name="machine" size={18} /></span>
                      <span className="plant-machine-copy"><strong>{machine.name}</strong><small>{machine.orderId || 'Sem ordem vinculada'}</small></span>
                      <span className="plant-machine-light" aria-hidden="true" />
                    </button>;
                  }) : <div className="plant-empty-area"><Icon name={area.id === 'Logística' ? 'shipping' : 'machine'} size={17} /><span>{area.id === 'Logística' ? 'Materiais e pedidos em trânsito' : 'Nenhum equipamento neste setor'}</span></div>}
                </div>
              </section>;
            })}
          </div>
        </div>
        <div className="demo-footnote plant-footnote"><Icon name="alerts" size={15} /><span>O desenho imita o arranjo do chão de fábrica. Áreas e posições são esquemáticas e não estão em escala.</span></div>
      </PagePanel>

      <PagePanel className="plant-detail-panel">
        {selected ? <>
          <div className="plant-detail-heading"><div><div className="eyebrow">EQUIPAMENTO SELECIONADO</div><h2>{selected.name}</h2></div><Icon name="machine" size={20} /></div>
          <div className="plant-status-control"><span>STATUS ATUAL</span><StatusControl label={'Status de ' + selected.name} status={selected.status} options={machineStatuses} onChange={(status) => onStatusChange(selected.id, status)} /></div>
          <StatusBadge status={selected.status} />
          <dl className="plant-detail-list">
            <div><dt>ÁREA</dt><dd>{selected.sector}</dd></div>
            <div><dt>OPERADOR</dt><dd>{selected.operator || 'Não atribuído'}</dd></div>
            <div><dt>ORDEM RELACIONADA</dt><dd>{order?.id || selected.orderId || 'Sem ordem vinculada'}</dd></div>
            <div><dt>PRODUTO / PROCESSO</dt><dd>{order?.product || selected.product || 'Aguardando programação'}</dd></div>
          </dl>
          {order ? <div className="plant-order-progress"><div><span>PROGRESSO DA ORDEM</span><strong>{Number(order.produced).toLocaleString('pt-BR')} / {Number(order.quantity).toLocaleString('pt-BR')} un.</strong></div><ProgressBar value={progress} label={'Progresso da ordem ' + order.id} /></div> : <p className="plant-no-order">Esta máquina está sem uma ordem associada no cenário atual.</p>}
          {order && <button className="button-muted plant-view-order" onClick={() => onNavigate('orders')}><Icon name="orders" size={15} />Ver ordem de produção</button>}
        </> : <div className="empty-state"><strong>Nenhuma máquina cadastrada</strong><p>Adicione um equipamento para exibi-lo no mapa.</p></div>}
      </PagePanel>
    </div>

    <div className="plant-reference-note"><strong>Áreas atendidas:</strong><span>plástico · metal-mecânica · alimentos e bebidas · papel e embalagem · química.</span><small>Selecione um equipamento para consultar sua operação.</small></div>
  </div>;
}
