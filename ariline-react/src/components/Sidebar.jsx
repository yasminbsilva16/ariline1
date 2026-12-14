import { Icon } from './Icon.jsx';

const navItems = [
  { id: 'dashboard', label: 'Visão geral', icon: 'dashboard' },
  { id: 'plant', label: 'Mapa da planta', icon: 'map' },
  { id: 'orders', label: 'Ordens de produção', icon: 'orders' },
  { id: 'machines', label: 'Máquinas', icon: 'machine' },
  { id: 'inventory', label: 'Estoque', icon: 'inventory' },
  { id: 'shipping', label: 'Expedição', icon: 'shipping' },
  { id: 'lots', label: 'Lotes e processos', icon: 'lots' },
  { id: 'alerts', label: 'Alertas do turno', icon: 'alerts' },
];

export function Sidebar({ activePage, onNavigate, alertCount, open, onClose, onResetDemo }) {
  return <>
    {open && <button className="sidebar-scrim" aria-label="Fechar menu" onClick={onClose} />}
    <aside className={`sidebar ${open ? 'sidebar-open' : ''}`}>
      <div className="brand"><img className="brand-logo-image" src={import.meta.env.DEV ? "/logo-ariline.png" : "/IMG/Logo%20Ariline.png"} alt="Símbolo AriLine" /><div><strong>Ari<span>Line</span></strong><small>GESTÃO INDUSTRIAL</small></div></div>
      <div className="company-switcher"><div className="company-avatar">F</div><div className="company-label"><small>ESPAÇO DE TRABALHO</small><strong>Fábrica Horizonte</strong></div><Icon name="chevron" size={15} /></div>
      <div className="sidebar-section-label">OPERAÇÃO</div>
      <nav aria-label="Navegação principal">{navItems.map((item) => <button key={item.id} className={`nav-link ${activePage === item.id ? 'nav-link-active' : ''}`} onClick={() => onNavigate(item.id)} aria-current={activePage === item.id ? 'page' : undefined}><Icon name={item.icon} size={18} /><span>{item.label}</span>{item.id === 'alerts' && alertCount > 0 && <span className="nav-count">{alertCount}</span>}</button>)}</nav>
      <div className="sidebar-bottom">
        <div className="connection-card"><div className="connection-top"><span className="connection-light" />AMBIENTE DEMONSTRATIVO</div><strong>Dados locais ativos</strong><p>Este protótipo salva alterações neste navegador.</p><button className="connection-reset" onClick={onResetDemo}><Icon name="refresh" size={13} />Restaurar dados fictícios</button></div>
        <div className="sidebar-user"><div className="user-avatar">MC</div><div><strong>Marina Costa</strong><small>Coordenação de produção</small></div><span className="user-more">···</span></div>
      </div>
      <button className="sidebar-close" aria-label="Fechar navegação" onClick={onClose}><Icon name="close" size={18} /></button>
    </aside>
  </>;
}
