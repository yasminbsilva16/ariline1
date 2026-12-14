import test from 'node:test';
import assert from 'node:assert/strict';
import { productionAmount } from '../src/data/production.js';

const machine = { id: 'm1', status: 'Operando', orderId: 'OP-1' };
const order = { id: 'OP-1', status: 'Em produção', produced: 95, quantity: 100 };
test('apontamento respeita o saldo restante', () => {
  assert.equal(productionAmount(machine, order), 5);
  assert.equal(productionAmount(machine, { ...order, produced: 80 }), 10);
  assert.equal(productionAmount(machine, { ...order, produced: 100 }), 0);
});
test('não aponta sem ordem em produção na máquina', () => {
  assert.equal(productionAmount({ ...machine, status: 'Parada' }, order), 0);
  assert.equal(productionAmount({ ...machine, orderId: '' }, order), 0);
  assert.equal(productionAmount(machine, { ...order, status: 'Pausada' }), 0);
});
