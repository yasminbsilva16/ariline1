export function ProductionChart({ orders }) {
  const entries = orders.filter((order) => Number(order.quantity) > 0).slice(0, 7);
  const produced = orders.reduce((sum, order) => sum + Number(order.produced || 0), 0);
  return <section className="panel chart-panel">
    <div className="panel-head"><div><div className="eyebrow">ACOMPANHAMENTO DA PRODUÇÃO</div><h2>Progresso por ordem</h2></div><span className="period-label">Ordens cadastradas</span></div>
    <div className="chart-summary"><div><strong>{produced.toLocaleString('pt-BR')}</strong><span>unidades registradas nas ordens</span></div></div>
    <div className="order-chart-list">{entries.length ? entries.map((order) => {
      const progress = Math.min(100, Math.round(Number(order.produced || 0) / Number(order.quantity) * 100));
      return <div className="order-chart-row" key={order.id}><span>{order.id}</span><div className="order-chart-track"><i style={{ width: `${progress}%` }} /></div><strong>{progress}%</strong></div>;
    }) : <p>Nenhuma ordem cadastrada.</p>}</div>
  </section>;
}
