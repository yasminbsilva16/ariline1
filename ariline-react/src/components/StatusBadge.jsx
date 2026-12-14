// Traduz estados do processo em tons visuais reutilizados por todas as telas.
const statusStyles = {
  Operando: 'good',
  'No horário': 'good',
  Liberado: 'good',
  Enviado: 'good',
  Pronto: 'good',
  'Em produção': 'blue',
  'Em andamento': 'blue',
  Conferência: 'blue',
  Separação: 'blue',
  Setup: 'warning',
  Pausada: 'warning',
  Pendente: 'warning',
  'Em inspeção': 'warning',
  Atenção: 'warning',
  Parada: 'danger',
  Bloqueado: 'danger',
  Crítico: 'danger',
  Manutenção: 'purple',
  Planejada: 'neutral',
  'Estoque normal': 'good',
  'Estoque baixo': 'warning',
  'Abaixo do mínimo': 'danger',
};

export function StatusBadge({ status }) {
  const tone = statusStyles[status] || 'neutral';
  return <span className={`status-badge status-${tone}`}><span className="status-dot" />{status}</span>;
}
