// Registros fictícios iniciais usados no primeiro acesso e na apresentação do protótipo.
export const initialData = {
  machines: [
    { id: 'maq-101', name: 'Torno CNC · Linha 01', sector: 'Usinagem', status: 'Operando', operator: 'Carlos Lima', orderId: 'OP-2481', product: 'Eixo cardan 32 mm', producedToday: 384, stopReason: '' },
    { id: 'maq-102', name: 'Prensa hidráulica · Linha 02', sector: 'Estamparia', status: 'Setup', operator: 'Camila Souza', orderId: 'OP-2485', product: 'Suporte de fixação', producedToday: 0, stopReason: '' },
    { id: 'maq-103', name: 'Injetora plástica · Linha 04', sector: 'Moldagem', status: 'Parada', operator: 'João Alves', orderId: 'OP-2486', product: 'Tampa técnica', producedToday: 82, stopReason: 'Troca de molde' },
    { id: 'maq-104', name: 'Centro de usinagem · Linha 03', sector: 'Usinagem', status: 'Operando', operator: 'Luana Ribeiro', orderId: 'OP-2484', product: 'Carcaça de alumínio', producedToday: 132, stopReason: '' },
  ],
  orders: [
    { id: 'OP-2481', product: 'Eixo cardan 32 mm', machineId: 'maq-101', quantity: 480, produced: 384, shift: 'Turno A', due: '14:30', status: 'Em produção' },
    { id: 'OP-2484', product: 'Carcaça de alumínio', machineId: 'maq-104', quantity: 300, produced: 132, shift: 'Turno A', due: '16:00', status: 'Em produção' },
    { id: 'OP-2485', product: 'Suporte de fixação', machineId: 'maq-102', quantity: 900, produced: 0, shift: 'Turno A', due: '17:30', status: 'Setup' },
    { id: 'OP-2486', product: 'Tampa técnica', machineId: 'maq-103', quantity: 250, produced: 82, shift: 'Turno B', due: '18:00', status: 'Pausada' },
  ],
  materials: [
    { id: 'MAT-AL-6061', name: 'Alumínio 6061', code: 'MAT-AL-6061', lot: 'LT-AL-2606', supplier: 'Metais Horizonte (demo)', quantity: 240, minimum: 150, unit: 'kg', location: 'A-03' },
    { id: 'MAT-AB-1002', name: 'Aço baixo carbono', code: 'MAT-AB-1002', lot: 'LT-AB-2611', supplier: 'Aços Vale (demo)', quantity: 28, minimum: 40, unit: 'barras', location: 'B-01' },
    { id: 'MAT-ROL-32', name: 'Rolamento 32 mm', code: 'MAT-ROL-32', lot: 'LT-ROL-2622', supplier: 'Componentes Sul (demo)', quantity: 12, minimum: 20, unit: 'un.', location: 'C-02' },
    { id: 'MAT-TINTA-PT', name: 'Tinta epóxi preta', code: 'MAT-TINTA-PT', lot: 'LT-TINTA-2608', supplier: 'Química Industrial (demo)', quantity: 105, minimum: 30, unit: 'L', location: 'D-05' },
  ],
  shipments: [
    { id: 'EXP-8021', orderId: 'OP-2485', product: 'Suporte de fixação', quantity: 450, destination: 'Cliente Beta · Campinas', carrier: 'Translog (demo)', expected: 'Hoje, 15:00', status: 'Separação' },
    { id: 'EXP-8022', orderId: 'OP-2481', product: 'Eixo cardan 32 mm', quantity: 200, destination: 'Cliente Gama · Sorocaba', carrier: 'Rota Sul (demo)', expected: 'Hoje, 16:30', status: 'Conferência' },
    { id: 'EXP-8023', orderId: 'OP-2484', product: 'Carcaça de alumínio', quantity: 80, destination: 'Cliente Delta · São Paulo', carrier: 'Expresso SP (demo)', expected: 'Hoje, 17:00', status: 'Pendente' },
  ],
  lots: [
    { id: 'LT-26-1401', product: 'Eixo cardan 32 mm', quantity: 480, responsible: 'Carlos Lima', status: 'Em andamento' },
    { id: 'LT-26-1398', product: 'Carcaça de alumínio', quantity: 300, responsible: 'Luana Ribeiro', status: 'Liberado' },
    { id: 'LT-26-1397', product: 'Suporte de fixação', quantity: 900, responsible: 'Camila Souza', status: 'Em andamento' },
  ],
  handovers: [
    { id: 'turno-demo', shift: 'Turno A', nextResponsible: 'Paulo Mendes', notes: 'Acompanhar a troca de molde na Injetora 04 e confirmar a reposição de aço antes da OP-2485.', createdAt: 'Hoje, 06:00' },
  ],
};

export const machineStatuses = ['Operando', 'Setup', 'Parada', 'Manutenção'];
export const orderStatuses = ['Planejada', 'Setup', 'Em produção', 'Pausada', 'Concluída'];
export const shipmentStatuses = ['Pendente', 'Separação', 'Conferência', 'Pronto', 'Enviado'];
export const lotStatuses = ['Em andamento', 'Em inspeção', 'Liberado', 'Bloqueado'];

// Registros adicionais fictícios para enriquecer a apresentação.
export const presentationData = {
  machines: [
    { id: 'maq-105', name: 'Fresadora CNC – Linha 05', sector: 'Usinagem', status: 'Operando', operator: 'Rafael Costa', orderId: 'OP-2487', product: 'Flange de aço', producedToday: 210, stopReason: '' },
    { id: 'maq-106', name: 'Prensa excêntrica – Linha 06', sector: 'Estamparia', status: 'Operando', operator: 'Fernanda Rocha', orderId: 'OP-2488', product: 'Chapa de fixação', producedToday: 320, stopReason: '' },
    { id: 'maq-107', name: 'Injetora plástica – Linha 07', sector: 'Moldagem', status: 'Setup', operator: 'Bruno Martins', orderId: 'OP-2489', product: 'Proteção plástica', producedToday: 0, stopReason: '' },
    { id: 'maq-108', name: 'Esteira de conferência – Linha 08', sector: 'Logística', status: 'Operando', operator: 'Ana Ferreira', orderId: 'OP-2490', product: 'Kit de montagem', producedToday: 120, stopReason: '' },
  ],
  orders: [
    { id: 'OP-2487', product: 'Flange de aço', machineId: 'maq-105', quantity: 400, produced: 210, shift: 'Turno A', due: '15:45', status: 'Em produção' },
    { id: 'OP-2488', product: 'Chapa de fixação', machineId: 'maq-106', quantity: 600, produced: 320, shift: 'Turno A', due: '16:30', status: 'Em produção' },
    { id: 'OP-2489', product: 'Proteção plástica', machineId: 'maq-107', quantity: 500, produced: 0, shift: 'Turno B', due: '18:30', status: 'Setup' },
    { id: 'OP-2490', product: 'Kit de montagem', machineId: 'maq-108', quantity: 200, produced: 120, shift: 'Turno A', due: '17:00', status: 'Em produção' },
    { id: 'OP-2491', product: 'Bucha de alumínio', machineId: 'maq-105', quantity: 350, produced: 0, shift: 'Turno B', due: '19:00', status: 'Planejada' },
  ],
  materials: [
    { id: 'MAT-CH-101', name: 'Chapa de aço 3 mm', code: 'MAT-CH-101', lot: 'LT-CH-2641', supplier: 'Aços Vale (demo)', quantity: 180, minimum: 80, unit: 'un.', location: 'B-03' },
    { id: 'MAT-PP-201', name: 'Polipropileno', code: 'MAT-PP-201', lot: 'LT-PP-2615', supplier: 'Polímeros Brasil (demo)', quantity: 320, minimum: 120, unit: 'kg', location: 'E-01' },
    { id: 'MAT-PAR-08', name: 'Parafuso M8', code: 'MAT-PAR-08', lot: 'LT-PAR-2630', supplier: 'Fixadores União (demo)', quantity: 850, minimum: 300, unit: 'un.', location: 'C-04' },
    { id: 'MAT-EMB-01', name: 'Caixa para embalagem', code: 'MAT-EMB-01', lot: 'LT-EMB-2612', supplier: 'Embalagens Norte (demo)', quantity: 75, minimum: 100, unit: 'un.', location: 'F-02' },
  ],
  shipments: [
    { id: 'EXP-8024', orderId: 'OP-2487', product: 'Flange de aço', quantity: 100, destination: 'Cliente Alfa – Santos', carrier: 'Rota Sul (demo)', expected: 'Hoje, 18:00', status: 'Pronto' },
    { id: 'EXP-8025', orderId: 'OP-2488', product: 'Chapa de fixação', quantity: 150, destination: 'Cliente Ômega – Jundiaí', carrier: 'Translog (demo)', expected: 'Hoje, 19:00', status: 'Pendente' },
    { id: 'EXP-8026', orderId: 'OP-2490', product: 'Kit de montagem', quantity: 60, destination: 'Cliente Sigma – São Paulo', carrier: 'Expresso SP (demo)', expected: 'Hoje, 14:00', status: 'Enviado' },
  ],
  lots: [
    { id: 'LT-26-1402', product: 'Flange de aço', quantity: 210, responsible: 'Rafael Costa', status: 'Em inspeção' },
    { id: 'LT-26-1403', product: 'Chapa de fixação', quantity: 320, responsible: 'Fernanda Rocha', status: 'Em andamento' },
    { id: 'LT-26-1404', product: 'Kit de montagem', quantity: 120, responsible: 'Ana Ferreira', status: 'Liberado' },
    { id: 'LT-26-1405', product: 'Tampa técnica', quantity: 82, responsible: 'João Alves', status: 'Bloqueado' },
  ],
};

for (const [category, records] of Object.entries(presentationData)) {
  initialData[category].push(...records);
}
