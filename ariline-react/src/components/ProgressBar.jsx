export function ProgressBar({ value, label }) {
  const bounded = Math.max(0, Math.min(100, Number(value) || 0));
  return <div className="progress-wrap"><div className="progress-track" role="progressbar" aria-label={label || 'Progresso'} aria-valuemin="0" aria-valuemax="100" aria-valuenow={bounded}><span style={{ width: `${bounded}%` }} /></div><span className="progress-value">{bounded}%</span></div>;
}
