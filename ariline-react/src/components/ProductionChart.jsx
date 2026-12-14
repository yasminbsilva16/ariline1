export function ProductionChart({ orders }) {
  const entries = orders.filter((order) => Number(order.quantity) > 0).slice(0, 7);
  const produced = orders.reduce((sum, order) => sum + Number(order.produced || 0), 0);
  return <section className="panel chart-panel">
    <div className="panel-head"><div><div className="eyebrow">ACOMPANHAMENTO DA PRODUÇÃO</div><h2>Progresso por ordem</h2></div><span className="period-label">Até 7 ordens</span></div>
    <div className="chart-summary"><div><strong>{produced.toLocaleString('pt-BR')}</strong><span>unidades registradas nas ordens</span></div><div className="chart-legend"><span><i className="legend-planned" />Planejado</span><span><i className="legend-actual" />Produzido</span></div></div>
    {entries.length ? <div className="production-chart" role="img" aria-label="Produção planejada e percentual produzido em cada ordem">
      <div className="chart-y-labels"><span>100%</span><span>75%</span><span>50%</span><span>25%</span><span>0%</span></div>
      <div className="chart-plot"><div className="chart-gridlines"><i /><i /><i /><i /><i /></div><div className="chart-bars">{entries.map((order) => {
        const progress = Math.max(0, Math.min(100, Math.round(Number(order.produced || 0) / Number(order.quantity) * 100)));
        return <div className="chart-day" key={order.id} title={`${order.id}: ${Number(order.produced || 0).toLocaleString('pt-BR')} de ${Number(order.quantity).toLocaleString('pt-BR')} unidades (${progress}%)`}><div className="chart-bar-pair"><span className="chart-bar planned" style={{ height: '100%' }} /><span className="chart-bar actual" style={{ height: `${progress}%`, minHeight: 0 }} /></div><small>{order.id.replace(/^OP-/, '')}</small></div>;
      })}</div></div>
    </div> : <div className="order-chart-list"><p>Nenhuma ordem cadastrada.</p></div>}
  </section>;
}
