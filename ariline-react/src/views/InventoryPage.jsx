import { useState } from 'react';
import { Icon } from '../components/Icon.jsx';
import { StatusBadge } from '../components/StatusBadge.jsx';
import { PagePanel, EmptyState, SearchAndFilter } from '../components/PagePrimitives.jsx';

function getMaterialStatus(material) {
  if (Number(material.quantity) < Number(material.minimum) * 0.5) return 'Abaixo do mínimo';
  if (Number(material.quantity) < Number(material.minimum)) return 'Estoque baixo';
  return 'Estoque normal';
}

/** Apresenta saldo, rastreabilidade demonstrativa e ações locais de estoque. */
export function InventoryPage({ materials, onStockChange, onRequestPurchase, purchaseRequests = [] }) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('Todos');
  const lowItems = materials.filter((item) => Number(item.quantity) < Number(item.minimum)).length;
  const rows = materials.filter((item) => (
    (item.name + ' ' + item.code + ' ' + (item.lot || '') + ' ' + (item.supplier || '')).toLowerCase().includes(search.toLowerCase())
    && (filter === 'Todos' || getMaterialStatus(item) === filter)
  ));

  return <div className="page-content">
    <div className="page-stat-row">
      <div><span>ITENS CADASTRADOS</span><strong>{materials.length}</strong></div>
      <div><span>ABAIXO DO MÍNIMO</span><strong className={lowItems ? 'stat-danger' : 'stat-good'}>{lowItems}</strong></div>
      <div><span>REPOSIÇÕES SOLICITADAS</span><strong>{purchaseRequests.length}</strong></div>
    </div>
    <PagePanel className="data-panel">
      <div className="panel-head">
        <div><div className="eyebrow">MATERIAIS E INSUMOS</div><h2>Posição de estoque</h2></div>
        <SearchAndFilter search={search} onSearch={setSearch} filter={filter} onFilter={setFilter} options={['Todos', 'Estoque normal', 'Estoque baixo', 'Abaixo do mínimo']} placeholder="Buscar material, lote ou fornecedor" />
      </div>
      <div className="table-scroll">
        <table>
          <thead><tr><th>MATERIAL</th><th>CÓDIGO</th><th>LOTE</th><th>FORNECEDOR</th><th>LOCAL</th><th>QUANTIDADE ATUAL</th><th>ESTOQUE MÍNIMO</th><th>SITUAÇÃO</th><th>AÇÕES</th></tr></thead>
          <tbody>
            {rows.map((item) => <tr key={item.id}>
              <td><strong className="table-primary">{item.name}</strong></td>
              <td><span className="code-pill">{item.code}</span></td>
              <td>{item.lot || '—'}</td>
              <td>{item.supplier || '—'}</td>
              <td>{item.location || '—'}</td>
              <td><div className="quantity-stepper"><button onClick={() => onStockChange(item.id, -1)} aria-label={'Diminuir ' + item.name}>−</button><strong>{Number(item.quantity).toLocaleString('pt-BR')} <small>{item.unit}</small></strong><button onClick={() => onStockChange(item.id, 1)} aria-label={'Aumentar ' + item.name}>+</button></div></td>
              <td>{Number(item.minimum).toLocaleString('pt-BR')} {item.unit}</td>
              <td><StatusBadge status={getMaterialStatus(item)} /></td>
              <td><button className="table-action" onClick={() => onRequestPurchase(item)} disabled={getMaterialStatus(item) === 'Estoque normal' || purchaseRequests.some((request) => request.materialId === item.id)}>{getMaterialStatus(item) === 'Estoque normal' ? 'Em dia' : purchaseRequests.some((request) => request.materialId === item.id) ? 'Solicitada' : 'Solicitar compra'}</button></td>
            </tr>)}
          </tbody>
        </table>
        {rows.length === 0 && <EmptyState title="Nenhum material encontrado" message="Ajuste a busca ou o filtro de estoque." />}
      </div>
    </PagePanel>
    <div className="demo-footnote"><Icon name="alerts" size={15} /><span>As solicitações ficam registradas neste navegador; nenhum pedido é enviado ao fornecedor.</span></div>
  </div>;
}
