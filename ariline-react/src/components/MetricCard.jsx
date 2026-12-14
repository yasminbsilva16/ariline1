import { Icon } from './Icon.jsx';

export function MetricCard({ label, value, note, icon, tone, footnote }) {
  return <article className="metric-card"><div className={`metric-icon metric-${tone}`}><Icon name={icon} size={18} /></div><span className="metric-footnote">{footnote}</span><p className="metric-label">{label}</p><strong className="metric-value">{value}</strong><p className="metric-note">{note}</p></article>;
}
