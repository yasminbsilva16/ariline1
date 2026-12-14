import { useEffect, useMemo, useRef, useState } from 'react';
import { Sidebar } from './components/Sidebar.jsx';
import { Icon } from './components/Icon.jsx';
import { EntityModal } from './components/EntityModal.jsx';
import { DashboardPage, PlantPage, OrdersPage, MachinesPage, InventoryPage, ShippingPage, LotsPage, AlertsPage } from './views/index.js';
import { initialData, machineStatuses, presentationData } from './data/initialData.js';
import { productionAmount } from './data/production.js';
import './App.css';

// Chave própria do protótipo para persistir os registros neste navegador.
const STORAGE_KEY = 'ariline_react_demo_data';

// Metadados usados pelo cabeçalho para manter títulos e ações consistentes entre telas.
const pageMeta = {
  dashboard: { eyebrow: 'PAINEL OPERACIONAL', title: 'Visão geral', description: 'Acompanhe o que está acontecendo na fábrica, em um só lugar.', action: 'Nova ordem', modal: 'order' },
  plant: { eyebrow: 'CHÃO DE FÁBRICA', title: 'Mapa da planta', description: 'Visualize as áreas e selecione uma máquina para consultar o contexto da operação.', action: null, modal: null },
  orders: { eyebrow: 'PLANEJAMENTO E EXECUÇÃO', title: 'Ordens de produção', description: 'Planeje, acompanhe e atualize o andamento das ordens.', action: 'Nova ordem', modal: 'order' },
  machines: { eyebrow: 'CHÃO DE FÁBRICA', title: 'Máquinas', description: 'Consulte os equipamentos, operadores e estado de cada linha.', action: 'Adicionar máquina', modal: 'machine' },
  inventory: { eyebrow: 'MATERIAIS E INSUMOS', title: 'Estoque', description: 'Monitore materiais e antecipe reposições para a produção.', action: 'Cadastrar material', modal: 'material' },
  shipping: { eyebrow: 'PEDIDOS DE SAÍDA', title: 'Expedição', description: 'Acompanhe a preparação, conferência e saída dos pedidos.', action: 'Novo pedido', modal: 'shipment' },
  lots: { eyebrow: 'QUALIDADE E RASTREABILIDADE', title: 'Lotes e processos', description: 'Consulte lotes de produção e seus estados de qualidade.', action: 'Novo lote', modal: 'lot' },
  alerts: { eyebrow: 'ACOMPANHAMENTO DO TURNO', title: 'Alertas do turno', description: 'Acompanhe ocorrências e prioridades da operação.', action: null, modal: null },
};

// Produz alertas a partir dos registros, sem duplicar estado derivado.
function makeAlerts(data) {
  const alerts = [];
  data.machines.filter((machine) => ['Parada', 'Manutenção'].includes(machine.status)).forEach((machine) => alerts.push({ id: `machine-${machine.id}`, level: 'danger', icon: 'machine', title: `${machine.name} ${machine.status === 'Manutenção' ? 'está em manutenção' : 'está parada'}`, description: machine.stopReason || 'O equipamento requer avaliação da equipe.', source: `Máquinas · ${machine.sector}`, target: 'machines' }));
  data.materials.filter((material) => Number(material.quantity) < Number(material.minimum)).forEach((material) => alerts.push({ id: `stock-${material.id}`, level: Number(material.quantity) < Number(material.minimum) * 0.5 ? 'danger' : 'warning', icon: 'inventory', title: `${material.name} abaixo do estoque mínimo`, description: `${Number(material.quantity).toLocaleString('pt-BR')} ${material.unit} disponíveis; mínimo definido em ${Number(material.minimum).toLocaleString('pt-BR')} ${material.unit}.`, source: `Estoque · ${material.code}`, target: 'inventory' }));
  data.orders.filter((order) => order.status === 'Pausada').forEach((order) => alerts.push({ id: `order-${order.id}`, level: 'warning', icon: 'orders', title: `${order.id} está pausada`, description: `${order.product} · ${Number(order.produced).toLocaleString('pt-BR')} de ${Number(order.quantity).toLocaleString('pt-BR')} unidades concluídas.`, source: 'Ordens de produção', target: 'orders' }));
  return alerts;
}

// Define campos e validações conforme o tipo de cadastro aberto.
function getModalConfig(type, data) {
  if (type === 'order') return {
    title: 'Criar ordem de produção', description: 'Defina o produto, a máquina e a quantidade planejada para o turno.',
    fields: [
      { name: 'product', label: 'Produto / descrição', required: true, placeholder: 'Ex.: Eixo cardan 32 mm' },
      { name: 'machineId', label: 'Máquina', type: 'select', required: true, defaultValue: data.machines[0]?.id ?? '', options: data.machines.map((machine) => ({ value: machine.id, label: `${machine.name} · ${machine.sector}` })) },
      { name: 'quantity', label: 'Quantidade planejada', type: 'number', min: 1, required: true, defaultValue: '100' },
      { name: 'shift', label: 'Turno', type: 'select', defaultValue: 'Turno A', options: ['Turno A', 'Turno B', 'Turno C'] },
      { name: 'due', label: 'Horário previsto', type: 'time', required: true, defaultValue: '17:00' },
    ],
  };
  if (type === 'machine') return {
    title: 'Cadastrar máquina', description: 'Inclua um equipamento para acompanhar o status no chão de fábrica.',
    fields: [
      { name: 'name', label: 'Nome da máquina', required: true, placeholder: 'Ex.: Torno CNC · Linha 05' },
      { name: 'sector', label: 'Setor / processo', type: 'select', required: true, defaultValue: 'Usinagem', options: ['Usinagem', 'Estamparia', 'Moldagem', 'Logística'] },
      { name: 'operator', label: 'Operador responsável', placeholder: 'Nome do operador' },
      { name: 'status', label: 'Status inicial', type: 'select', defaultValue: 'Operando', options: machineStatuses },
    ],
  };
  if (type === 'material') return {
    title: 'Cadastrar material', description: 'Adicione um insumo e defina o nível mínimo de estoque.',
    fields: [
      { name: 'name', label: 'Nome do material', required: true, placeholder: 'Ex.: Aço baixo carbono' },
      { name: 'code', label: 'Código', required: true, placeholder: 'Ex.: MAT-AB-1002' },
      { name: 'quantity', label: 'Quantidade atual', type: 'number', min: 0, required: true, defaultValue: '0' },
      { name: 'minimum', label: 'Estoque mínimo', type: 'number', min: 0, required: true, defaultValue: '10' },
      { name: 'unit', label: 'Unidade de medida', required: true, placeholder: 'Ex.: kg, un., L' },
      { name: 'location', label: 'Localização', placeholder: 'Ex.: A-01' },
      { name: 'lot', label: 'Lote', placeholder: 'Ex.: LT-26-001' },
      { name: 'supplier', label: 'Fornecedor', placeholder: 'Nome ou referência' },
    ],
  };
  if (type === 'shipment') return {
    title: 'Criar pedido de expedição', description: 'Registre o produto e o destino para iniciar o fluxo de saída.',
    fields: [
      { name: 'product', label: 'Produto', required: true, placeholder: 'Use o produto da ordem relacionada' },
      { name: 'orderId', label: 'Ordem relacionada', type: 'select', defaultValue: data.orders[0]?.id ?? '', options: [{ value: '', label: 'Sem ordem relacionada' }, ...data.orders.map((order) => ({ value: order.id, label: order.id + ' · ' + order.product }))] },
      { name: 'quantity', label: 'Quantidade', type: 'number', min: 1, required: true, defaultValue: '1' },
      { name: 'destination', label: 'Destino / cliente', required: true, placeholder: 'Cliente · Cidade' },
      { name: 'carrier', label: 'Transportadora', placeholder: 'A definir' },
      { name: 'expected', label: 'Previsão', required: true, placeholder: 'Ex.: Hoje, 16:00' },
    ],
  };
  if (type === 'lot') return {
    title: 'Registrar lote', description: 'Crie um registro para acompanhar produção e qualidade.',
    fields: [
      { name: 'product', label: 'Produto', required: true, placeholder: 'Nome do produto' },
      { name: 'quantity', label: 'Quantidade do lote', type: 'number', min: 1, required: true, defaultValue: '100' },
      { name: 'responsible', label: 'Responsável', required: true, placeholder: 'Nome do responsável' },
    ],
  };
  if (type === 'handover') return {
    title: 'Encerrar turno e registrar passagem', description: 'Deixe as informações essenciais para a equipe seguinte.',
    fields: [
      { name: 'shift', label: 'Turno encerrado', type: 'select', defaultValue: 'Turno A', options: ['Turno A', 'Turno B', 'Turno C'] },
      { name: 'nextResponsible', label: 'Próximo responsável', required: true, placeholder: 'Nome da pessoa ou equipe' },
      { name: 'notes', label: 'Pendências e recados', type: 'textarea', required: true, placeholder: 'Descreva ocorrências, materiais ou ordens que precisam de acompanhamento.' },
      { name: 'confirmed', label: 'Conferi a produção, o status das máquinas e as pendências deste turno.', type: 'checkbox', required: true },
    ],
  };
  return null;
}

function LoadingState() {
  return <div className="loading-state" role="status"><span className="spinner" /><strong>Preparando o painel AriLine</strong><span>Carregando os registros da operação…</span></div>;
}

export default function App() {
  // Estado centralizado para compartilhar mudanças entre ordens, máquinas e indicadores.
  const [data, setData] = useState(initialData);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activePage, setActivePage] = useState('dashboard');
  const [activeModal, setActiveModal] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [toast, setToast] = useState('');
  const [purchaseRequests, setPurchaseRequests] = useState([]);
  const toastTimer = useRef(null);

  useEffect(() => {
    // Recupera os dados salvos após uma espera assíncrona que representa uma API.
    let mounted = true;
    const loadDemoData = async () => {
      try {
        // Simula a espera de uma API para demonstrar o estado de carregamento.
        await new Promise((resolve) => setTimeout(resolve, 850));
        if (!mounted) return;
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (!parsed || !['machines', 'orders', 'materials', 'shipments'].every((key) => Array.isArray(parsed[key]))) throw new Error('Formato local inválido');
          if (mounted) {
            const restored = { ...initialData, ...parsed };
            // Acrescenta os novos exemplos uma única vez, preservando os dados existentes.
            if (!parsed.presentationDataVersion) {
              for (const [category, records] of Object.entries(presentationData)) {
                const existing = Array.isArray(restored[category]) ? restored[category] : [];
                const ids = new Set(existing.map((record) => record.id));
                restored[category] = [...existing, ...records.filter((record) => !ids.has(record.id))];
              }
            }
            // Remove apenas a antiga identificação visual dos fornecedores e transportadoras.
            restored.materials = restored.materials.map((item) => ({ ...item, supplier: item.supplier?.replace(/ \(demo\)$/, '') || item.supplier }));
            restored.shipments = restored.shipments.map((item) => ({ ...item, carrier: item.carrier?.replace(/ \(demo\)$/, '') || item.carrier }));
            setData(restored);
            setPurchaseRequests(Array.isArray(parsed.purchaseRequests) ? parsed.purchaseRequests : []);
          }
        }
      } catch {
        if (mounted) setError('Não foi possível ler os dados locais. Foram carregados os registros iniciais.');
      } finally {
        if (mounted) setLoading(false);
      }
    };
    loadDemoData();
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    if (loading) return;
    // Mantém os dados demonstrativos persistidos sem sobrescrever antes da leitura inicial.
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...data, purchaseRequests, presentationDataVersion: 1 }));
    } catch {
      setError('O navegador não conseguiu salvar alterações. Os dados continuam disponíveis nesta sessão.');
    }
  }, [data, purchaseRequests, loading]);

  const alerts = useMemo(() => makeAlerts(data), [data]);
  const meta = pageMeta[activePage] || pageMeta.dashboard;

  useEffect(() => {
    // Deixa a quantidade de alertas visível também na aba do navegador.
    document.title = alerts.length > 0 ? `(${alerts.length}) Alertas · AriLine ERP` : 'AriLine ERP — Gestão Industrial';
  }, [alerts.length]);

  useEffect(() => () => clearTimeout(toastTimer.current), []);

  const notify = (message) => {
    clearTimeout(toastTimer.current);
    setToast(message);
    toastTimer.current = setTimeout(() => setToast(''), 3400);
  };

  const navigate = (page) => {
    setActivePage(page);
    setSidebarOpen(false);
  };

  // Centraliza os cadastros enviados pelo formulário reutilizável.
  const addRecord = (values) => {
    const stamp = Date.now().toString();
    if (activeModal === 'shipment' && values.orderId) {
      const order = data.orders.find((item) => item.id === values.orderId);
      if (!order || order.product.trim().toLocaleLowerCase('pt-BR') !== values.product.trim().toLocaleLowerCase('pt-BR')) return 'O produto deve ser igual ao da ordem selecionada.';
    }
    if (activeModal === 'order') {
      setData((current) => ({ ...current, orders: [{ id: `OP-${stamp}`, product: values.product.trim(), machineId: values.machineId, quantity: Number(values.quantity), produced: 0, shift: values.shift, due: values.due, status: 'Planejada' }, ...current.orders] }));
      notify('Ordem de produção criada.');
    } else if (activeModal === 'machine') {
      setData((current) => ({ ...current, machines: [{ id: `maq-${stamp}`, name: values.name.trim(), sector: values.sector.trim(), status: values.status, operator: values.operator.trim() || 'Não atribuído', orderId: '', product: '', producedToday: 0, stopReason: '' }, ...current.machines] }));
      notify('Máquina adicionada ao painel.');
    } else if (activeModal === 'material') {
      setData((current) => ({ ...current, materials: [{ id: 'mat-' + stamp, name: values.name.trim(), code: values.code.trim().toUpperCase(), quantity: Number(values.quantity), minimum: Number(values.minimum), unit: values.unit.trim(), location: values.location.trim() || '—', lot: values.lot.trim() || 'Lote a definir', supplier: values.supplier.trim() || 'Fornecedor a definir' }, ...current.materials] }));
      notify('Material cadastrado no estoque.');
    } else if (activeModal === 'shipment') {
      setData((current) => ({ ...current, shipments: [{ id: 'EXP-' + stamp, orderId: values.orderId || '', product: values.product.trim(), quantity: Number(values.quantity), destination: values.destination.trim(), carrier: values.carrier.trim() || 'A definir', expected: values.expected.trim(), status: 'Pendente' }, ...current.shipments] }));
      navigate('shipping');
      notify('Pedido de expedição criado.');
    } else if (activeModal === 'lot') {
      setData((current) => ({ ...current, lots: [{ id: `LT-26-${stamp}`, product: values.product.trim(), quantity: Number(values.quantity), responsible: values.responsible.trim(), status: 'Em andamento' }, ...current.lots] }));
      notify('Lote registrado para acompanhamento.');
    } else if (activeModal === 'handover') {
      const record = { id: `turno-${stamp}`, shift: values.shift, nextResponsible: values.nextResponsible.trim(), notes: values.notes.trim(), createdAt: new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' }).format(new Date()) };
      setData((current) => ({ ...current, handovers: [...(current.handovers || []), record] }));
      setActivePage('alerts');
      notify('Passagem de turno registrada para a próxima equipe.');
    }
    setActiveModal(null);
  };

  // Mantém máquina e ordem vinculada em sincronia quando a equipe muda o estado do equipamento.
  const updateMachineStatus = (id, status) => setData((current) => {
    const machine = current.machines.find((item) => item.id === id);
    if (!machine) return current;
    const linkedOrder = current.orders.find((order) => order.id === machine.orderId);
    let orderStatus = linkedOrder?.status;
    if (status === 'Operando' && ['Setup', 'Pausada'].includes(orderStatus)) orderStatus = 'Em produção';
    if (status === 'Setup' && orderStatus === 'Em produção') orderStatus = 'Setup';
    if (['Parada', 'Manutenção'].includes(status) && ['Em produção', 'Setup'].includes(orderStatus)) orderStatus = 'Pausada';
    const orderWasInterrupted = linkedOrder && orderStatus === 'Pausada' && ['Em produção', 'Setup'].includes(linkedOrder.status);
    const stopReason = status === 'Parada'
      ? orderWasInterrupted ? 'Ordem pausada pela equipe' : machine.stopReason || 'Parada registrada pela equipe'
      : status === 'Manutenção' ? 'Manutenção iniciada pela equipe' : '';
    return {
      ...current,
      machines: current.machines.map((item) => item.id === id ? { ...item, status, stopReason } : item),
      orders: linkedOrder && orderStatus !== linkedOrder.status
        ? current.orders.map((order) => order.id === linkedOrder.id ? { ...order, status: orderStatus } : order)
        : current.orders,
    };
  });
  const recordProduction = (id) => {
    const machine = data.machines.find((item) => item.id === id);
    const order = data.orders.find((item) => item.id === machine?.orderId);
    if (!machine || machine.status !== 'Operando' || !order || order.status !== 'Em produção') {
      notify('Vincule uma ordem em produção à máquina antes do apontamento.');
      return;
    }
    const amount = productionAmount(machine, order);
    if (!amount) { notify('A quantidade planejada já foi atingida.'); return; }
    setData((current) => ({
      ...current,
      machines: current.machines.map((item) => item.id === id ? { ...item, producedToday: Number(item.producedToday || 0) + amount } : item),
      orders: current.orders.map((item) => item.id === order.id ? { ...item, produced: Number(item.produced || 0) + amount } : item),
    }));
    notify(`${amount} unidade(s) registradas para ${order.id}.`);
  };
  // Sincroniza os estados da ordem e da máquina para manter o quadro operacional coerente.
  const updateOrderStatus = (id, status) => {
    const order = data.orders.find((item) => item.id === id);
    if (status === 'Concluída' && order && Number(order.produced) < Number(order.quantity)) {
      notify('Conclua a quantidade planejada antes de finalizar a ordem.');
      return;
    }
    setData((current) => {
    const selected = current.orders.find((order) => order.id === id);
    if (!selected) return current;
    let orders = current.orders.map((order) => order.id === id ? { ...order, status } : order);
    let machines = current.machines;
    if (['Em produção', 'Setup'].includes(status)) {
      orders = orders.map((order) => order.id !== id && order.machineId === selected.machineId && ['Em produção', 'Setup'].includes(order.status) ? { ...order, status: 'Pausada' } : order);
      const machineStatus = status === 'Em produção' ? 'Operando' : 'Setup';
      machines = machines.map((machine) => machine.id === selected.machineId ? { ...machine, status: machineStatus, orderId: selected.id, product: selected.product, stopReason: '' } : machine);
    } else if (status === 'Pausada') {
      machines = machines.map((machine) => machine.orderId === id ? { ...machine, status: 'Parada', stopReason: 'Ordem pausada pela equipe' } : machine);
    } else if (['Planejada', 'Concluída'].includes(status)) {
      machines = machines.map((machine) => {
        if (machine.orderId !== id) return machine;
        const releaseToOperating = machine.status === 'Setup' || machine.stopReason === 'Ordem pausada pela equipe';
        return { ...machine, status: releaseToOperating ? 'Operando' : machine.status, orderId: '', product: '', stopReason: releaseToOperating ? '' : machine.stopReason };
      });
    }
    return { ...current, orders, machines };
    });
  };
  const updateShipmentStatus = (id, status) => setData((current) => ({ ...current, shipments: current.shipments.map((item) => item.id === id ? { ...item, status } : item) }));
  const updateLotStatus = (id, status) => setData((current) => ({ ...current, lots: current.lots.map((lot) => lot.id === id ? { ...lot, status } : lot) }));
  const updateStock = (id, change) => setData((current) => ({ ...current, materials: current.materials.map((item) => item.id === id ? { ...item, quantity: Math.max(0, Number(item.quantity) + change) } : item) }));
  const requestPurchase = (material) => {
    setPurchaseRequests((current) => current.some((request) => request.materialId === material.id) ? current : [...current, { materialId: material.id, code: material.code, createdAt: Date.now() }]);
    notify(`Solicitação de compra registrada neste navegador para ${material.name}.`);
  };
  const modalConfig = activeModal ? getModalConfig(activeModal, data) : null;

  return <div className="app-shell">
    <Sidebar activePage={activePage} onNavigate={navigate} alertCount={alerts.length} open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
    <main className="main-shell" id={`page-${activePage}`}>
      <header className="topbar"><button className="mobile-menu" aria-label="Abrir menu" onClick={() => setSidebarOpen(true)}><Icon name="menu" size={20} /></button><div className="breadcrumb"><span>AriLine ERP</span><b>/</b><strong>{meta.title}</strong></div><div className="topbar-actions"><span className="demo-pill"><i />PAINEL OPERACIONAL</span><button className="topbar-icon" onClick={() => navigate('alerts')} aria-label={`Abrir alertas (${alerts.length})`}><Icon name="bell" size={18} />{alerts.length > 0 && <i className="notification-dot" />}</button><div className="topbar-date"><Icon name="clock" size={16} /><span>{new Intl.DateTimeFormat('pt-BR', { weekday: 'short', day: '2-digit', month: 'short' }).format(new Date())}</span></div></div></header>
      <div className="main-content"><div className="content-heading"><div><div className="eyebrow">{meta.eyebrow}</div><h1>{meta.title}</h1><p>{meta.description}</p></div><div className="heading-actions"><button className="button-muted shift-button" onClick={() => setActiveModal('handover')}><Icon name="clock" size={16} />Encerrar turno</button>{meta.action && <button className="button-primary" onClick={() => setActiveModal(meta.modal)}><Icon name="plus" size={17} />{meta.action}</button>}</div></div>
        {error && <div className="error-banner" role="alert"><Icon name="alerts" size={17} /><span>{error}</span><button onClick={() => setError('')} aria-label="Dispensar aviso"><Icon name="close" size={16} /></button></div>}
        {loading ? <LoadingState /> : <>
          {activePage === 'dashboard' && <DashboardPage data={data} alerts={alerts} onNavigate={navigate} onMachineStatus={updateMachineStatus} onProduce={recordProduction} />}
          {activePage === 'plant' && <PlantPage machines={data.machines} orders={data.orders} onStatusChange={updateMachineStatus} onNavigate={navigate} />}
          {activePage === 'orders' && <OrdersPage orders={data.orders} machines={data.machines} onStatusChange={updateOrderStatus} />}
          {activePage === 'machines' && <MachinesPage machines={data.machines} onStatusChange={updateMachineStatus} onProduce={recordProduction} />}
          {activePage === 'inventory' && <InventoryPage materials={data.materials} onStockChange={updateStock} onRequestPurchase={requestPurchase} purchaseRequests={purchaseRequests} />}
          {activePage === 'shipping' && <ShippingPage shipments={data.shipments} orders={data.orders} onStatusChange={updateShipmentStatus} />}
          {activePage === 'lots' && <LotsPage lots={data.lots || []} onStatusChange={updateLotStatus} />}
          {activePage === 'alerts' && <AlertsPage alerts={alerts} handovers={data.handovers || []} onNavigate={navigate} />}
        </>}
      </div>
      <footer className="app-footer"><span><b>AriLine ERP</b> · Gestão industrial</span><span>Dados armazenados neste navegador</span></footer>
    </main>
    {modalConfig && <EntityModal key={activeModal} title={modalConfig.title} description={modalConfig.description} fields={modalConfig.fields} onClose={() => setActiveModal(null)} onSubmit={addRecord} />}
    {toast && <div className="toast-message" role="status"><span><Icon name="check" size={16} /></span>{toast}</div>}
  </div>;
}
