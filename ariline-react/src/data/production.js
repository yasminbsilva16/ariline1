export function productionAmount(machine, order) {
  if (!machine || machine.status !== 'Operando' || !order || machine.orderId !== order.id || order.status !== 'Em produção') return 0;
  return Math.min(10, Math.max(0, Number(order.quantity) - Number(order.produced || 0)));
}
