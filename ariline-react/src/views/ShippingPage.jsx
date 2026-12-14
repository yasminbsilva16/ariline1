import { Icon } from '../components/Icon.jsx';
import { StatusControl, PagePanel, EmptyState } from '../components/PagePrimitives.jsx';
import { shipmentStatuses } from '../data/initialData.js';

/** Acompanha os pedidos de saída e sua ordem relacionada no cenário local. */
export function ShippingPage({ shipments, orders = [], onStatusChange }) {
  const counts = shipmentStatuses.map((status) => ({
    status,
    count: shipments.filter((item) => item.status === status).length,
  }));

  return <div className="page-content">
    <div className="shipping-kpis">
      {counts.map((item, index) => <div className="shipping-kpi" key={item.status}>
        <span className={'shipping-step step-' + index}><span /></span>
        <small>{item.status.toUpperCase()}</small>
        <strong>{String(item.count).padStart(2, '0')}</strong>
      </div>)}
    </div>
    <PagePanel className="data-panel">
      <div className="panel-head">
        <div><div className="eyebrow">PEDIDOS DE SAÍDA</div><h2>Acompanhamento de expedição</h2></div>
        <span className="records-count">{shipments.length} registros</span>
      </div>
      <div className="table-scroll">
        <table>
          <thead><tr><th>PEDIDO</th><th>ORDEM RELACIONADA</th><th>PRODUTO / QUANTIDADE</th><th>DESTINO</th><th>TRANSPORTADORA</th><th>PREVISÃO</th><th>STATUS</th></tr></thead>
          <tbody>
            {shipments.map((item) => {
              const order = orders.find((record) => record.id === item.orderId);
              return <tr key={item.id}>
                <td><strong className="table-primary">{item.id}</strong></td>
                <td>{order ? <span className="code-pill">{order.id}</span> : '—'}</td>
                <td><strong className="table-primary">{item.product}</strong><span className="table-secondary">{Number(item.quantity).toLocaleString('pt-BR')} un.</span></td>
                <td>{item.destination}</td>
                <td>{item.carrier || 'A definir'}</td>
                <td>{item.expected || 'A combinar'}</td>
                <td><StatusControl label={'Status da expedição ' + item.id} status={item.status} options={shipmentStatuses} onChange={(status) => onStatusChange(item.id, status)} /></td>
              </tr>;
            })}
          </tbody>
        </table>
        {shipments.length === 0 && <EmptyState title="Nenhuma expedição cadastrada" message="Adicione um pedido de saída para acompanhar a preparação e o envio." />}
      </div>
    </PagePanel>
    <div className="demo-footnote"><Icon name="alerts" size={15} /><span>Fluxo local: pendente, separação, conferência, pronto e enviado. Pedidos e transportadoras são fictícios; não há integração externa.</span></div>
  </div>;
}
