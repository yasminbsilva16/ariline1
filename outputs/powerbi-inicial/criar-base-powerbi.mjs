import fs from 'node:fs/promises';
import { SpreadsheetFile, Workbook } from '@oai/artifact-tool';

const outDir = new URL('.', import.meta.url).pathname.replace(/^\//, '');
const workbook = Workbook.create();
const font = 'Arial';
const header = { fill: '#103B32', font: { name: font, bold: true, color: '#FFFFFF' } };
const title = { font: { name: font, bold: true, size: 16, color: '#103B32' } };

function styleTable(sheet, range, tableName) {
  const table = sheet.tables.add(range, true, tableName);
  table.style = 'TableStyleMedium4';
  sheet.getRange(range).format.font = { name: font, size: 10 };
  return table;
}

const guia = workbook.worksheets.add('Como usar');
guia.showGridlines = false;
guia.getRange('A2').values = [['Base inicial para Power BI']];
guia.getRange('A2').format = title;
guia.getRange('A4').values = [['Esta base contém dados de exemplo do AriLine ERP para montar seu primeiro relatório.']];
guia.getRange('A6:A10').values = [
  ['1. Abra o Power BI Desktop e escolha Obter dados > Excel.'],
  ['2. Selecione este arquivo e marque as tabelas de dados.'],
  ['3. Crie os visuais sugeridos abaixo e publique o relatório no Power BI.'],
  ['4. No Power BI Service, use Arquivo > Inserir relatório > Site ou portal.'],
  ['5. Cole o link gerado no botão Conectar Power BI do AriLine.'],
];
guia.getRange('A12').values = [['Visuais recomendados']];
guia.getRange('A12').format = { fill: '#DCEFE9', font: { name: font, bold: true, color: '#103B32' } };
guia.getRange('A13:B17').values = [
  ['Cartão', 'Média de OEE da tabela Indicadores'],
  ['Gráfico de linhas', 'Data e Quantidade produzida da tabela Producao_Diaria'],
  ['Gráfico de rosca', 'Status e Contagem da tabela Maquinas'],
  ['Barras', 'Status e Quantidade planejada da tabela Ordens'],
  ['Tabela', 'Código, produto, etapa e progresso da tabela Ordens'],
];
guia.getRange('A13:B17').format.font = { name: font, size: 10 };
guia.getRange('A2:B17').format.wrapText = true;
guia.getRange('A:A').format.columnWidth = 34;
guia.getRange('B:B').format.columnWidth = 58;

const producao = workbook.worksheets.add('Producao_Diaria');
const productionRows = [
  ['Data', 'Turno', 'Setor', 'Quantidade produzida', 'Meta de produção', 'Refugo', 'OEE'],
  [new Date('2026-11-04'), 'A', 'Pesagem', 12800, 14000, 210, 0.73],
  [new Date('2026-11-05'), 'A', 'Mistura', 14100, 14000, 185, 0.78],
  [new Date('2026-11-06'), 'B', 'Envasamento', 15200, 15000, 260, 0.82],
  [new Date('2026-11-07'), 'A', 'Envase e laboratório', 11900, 14000, 340, 0.68],
  [new Date('2026-11-08'), 'B', 'Tanques', 13600, 14500, 220, 0.76],
  [new Date('2026-11-09'), 'A', 'Expedição', 14400, 15000, 195, 0.79],
  [new Date('2026-11-10'), 'A', 'Envase e laboratório', 13800, 15000, 240, 0.74],
];
producao.getRange('A1:G8').values = productionRows;
styleTable(producao, 'A1:G8', 'tblProducaoDiaria');
producao.getRange('A2:A8').format.numberFormat = 'dd/mm/yyyy';
producao.getRange('D2:F8').format.numberFormat = '#,##0';
producao.getRange('G2:G8').format.numberFormat = '0.0%';
producao.getRange('A:G').format.columnWidth = 18;

const maquinas = workbook.worksheets.add('Maquinas');
const machineRows = [
  ['Código', 'Máquina', 'Setor', 'Status', 'Ordem atual', 'Progresso', 'Responsável'],
  ['TQ-01', 'Tanque de mistura 01', 'Tanques', 'Operando', 'OP-QS-1041', 0.82, 'Mariana Lopes'],
  ['TQ-02', 'Tanque de mistura 02', 'Tanques', 'Operando', 'OP-QS-1042', 0.64, 'Rafael Lima'],
  ['PES-01', 'Balança industrial 01', 'Pesagem', 'Operando', 'OP-QS-1043', 0.91, 'Ana Souza'],
  ['PES-02', 'Balança industrial 02', 'Pesagem', 'Setup', 'OP-QS-1044', 0.15, 'Carlos Mendes'],
  ['ENV-01', 'Envasadora 01', 'Envase e laboratório', 'Operando', 'OP-QS-1045', 0.76, 'Bianca Alves'],
  ['EXP-01', 'Doca de expedição', 'Expedição', 'Operando', 'OP-QS-1046', 1, 'João Ribeiro'],
];
maquinas.getRange('A1:G7').values = machineRows;
styleTable(maquinas, 'A1:G7', 'tblMaquinas');
maquinas.getRange('F2:F7').format.numberFormat = '0.0%';
maquinas.getRange('A:G').format.columnWidth = 20;

const ordens = workbook.worksheets.add('Ordens');
const orderRows = [
  ['Código', 'Produto', 'Setor', 'Status', 'Quantidade planejada', 'Quantidade produzida', 'Progresso', 'Data prevista'],
  ['OP-QS-1041', 'Base química Q-17', 'Tanques', 'Em andamento', 8000, 6560, 0.82, new Date('2026-11-10')],
  ['OP-QS-1042', 'Aditivo viscosidade V-04', 'Tanques', 'Em andamento', 6000, 3840, 0.64, new Date('2026-11-10')],
  ['OP-QS-1043', 'Pigmento azul PB-08', 'Pesagem', 'Em andamento', 4200, 3822, 0.91, new Date('2026-11-11')],
  ['OP-QS-1044', 'Resina especial R-22', 'Pesagem', 'Setup', 5500, 825, 0.15, new Date('2026-11-12')],
  ['OP-QS-1045', 'Produto final SF-250', 'Envase e laboratório', 'Em andamento', 9600, 7296, 0.76, new Date('2026-11-10')],
  ['OP-QS-1046', 'Lote expedido EX-910', 'Expedição', 'Concluída', 12000, 12000, 1, new Date('2026-11-10')],
];
ordens.getRange('A1:H7').values = orderRows;
styleTable(ordens, 'A1:H7', 'tblOrdens');
ordens.getRange('E2:F7').format.numberFormat = '#,##0';
ordens.getRange('G2:G7').format.numberFormat = '0.0%';
ordens.getRange('H2:H7').format.numberFormat = 'dd/mm/yyyy';
ordens.getRange('A:H').format.columnWidth = 21;

const indicadores = workbook.worksheets.add('Indicadores');
const kpiRows = [
  ['Data', 'OEE geral', 'Ordens em aberto', 'Produção do dia', 'Máquinas ativas', 'Máquinas paradas', 'Aproveitamento'],
  [new Date('2026-11-04'), 0.73, 6, 12800, 5, 1, 0.974],
  [new Date('2026-11-05'), 0.78, 6, 14100, 5, 1, 0.978],
  [new Date('2026-11-06'), 0.82, 5, 15200, 6, 0, 0.983],
  [new Date('2026-11-07'), 0.68, 7, 11900, 4, 1, 0.965],
  [new Date('2026-11-08'), 0.76, 6, 13600, 5, 1, 0.976],
  [new Date('2026-11-09'), 0.79, 6, 14400, 5, 1, 0.981],
  [new Date('2026-11-10'), 0.74, 6, 13800, 5, 1, 0.979],
];
indicadores.getRange('A1:G8').values = kpiRows;
styleTable(indicadores, 'A1:G8', 'tblIndicadores');
indicadores.getRange('A2:A8').format.numberFormat = 'dd/mm/yyyy';
indicadores.getRange('B2:B8').format.numberFormat = '0.0%';
indicadores.getRange('D2:F8').format.numberFormat = '#,##0';
indicadores.getRange('G2:G8').format.numberFormat = '0.0%';
indicadores.getRange('A:G').format.columnWidth = 19;

for (const sheet of [producao, maquinas, ordens, indicadores]) {
  sheet.freezePanes.freezeRows(1);
  sheet.showGridlines = false;
}

workbook.recalculate();
const check = await workbook.inspect({ kind: 'table', range: 'Indicadores!A1:G8', include: 'values,formulas', tableMaxRows: 10, tableMaxCols: 8 });
console.log(check.ndjson);
const errors = await workbook.inspect({ kind: 'match', searchTerm: '#REF!|#DIV/0!|#VALUE!|#NAME\\?|#N/A', options: { useRegex: true, maxResults: 50 }, summary: 'scan final' });
console.log(errors.ndjson);
const preview = await workbook.render({ sheetName: 'Como usar', range: 'A1:B17', scale: 1.5, format: 'png' });
await fs.writeFile(`${outDir}preview-como-usar.png`, new Uint8Array(await preview.arrayBuffer()));
const xlsx = await SpreadsheetFile.exportXlsx(workbook);
await xlsx.save(`${outDir}base-power-bi-ariline.xlsx`);
