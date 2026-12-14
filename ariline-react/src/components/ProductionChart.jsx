// Série fictícia para ilustrar a comparação entre planejado e produzido.
const week = [
  { day: 'SEG', planned: 72, actual: 63 }, { day: 'TER', planned: 84, actual: 76 },
  { day: 'QUA', planned: 67, actual: 60 }, { day: 'QUI', planned: 91, actual: 82 },
  { day: 'SEX', planned: 78, actual: 71 }, { day: 'SÁB', planned: 60, actual: 54 },
  { day: 'DOM', planned: 46, actual: 42 },
];

export function ProductionChart() {
  return <section className="panel chart-panel"><div className="panel-head"><div><div className="eyebrow">ACOMPANHAMENTO SEMANAL</div><h2>Produção registrada</h2></div><span className="period-label">Últimos 7 dias <span>⌄</span></span></div><div className="chart-summary"><div><strong>3.842</strong><span>unidades produzidas</span></div><div className="chart-legend"><span><i className="legend-planned" />Planejado</span><span><i className="legend-actual" />Produzido</span></div></div><div className="production-chart" role="img" aria-label="Gráfico demonstrativo de produção planejada e realizada nos últimos sete dias"><div className="chart-y-labels"><span>100%</span><span>75%</span><span>50%</span><span>25%</span><span>0%</span></div><div className="chart-plot"><div className="chart-gridlines"><i /><i /><i /><i /><i /></div><div className="chart-bars">{week.map((item) => <div className="chart-day" key={item.day}><div className="chart-bar-pair"><span className="chart-bar planned" style={{ height: `${item.planned}%` }} /><span className="chart-bar actual" style={{ height: `${item.actual}%` }} /></div><small>{item.day}</small></div>)}</div></div></div></section>;
}
