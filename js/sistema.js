document.addEventListener("DOMContentLoaded", () => {
  const viewport = document.getElementById("map-viewport");
  const content = document.getElementById("map-content");

  if (!viewport || !content) return;

  // Variáveis de estado do mapa
  let scale = 1;
  let pointX = 0;
  let pointY = 0;
  let startX = 0;
  let startY = 0;
  let isDragging = false;

  // Limites de Zoom
  const MIN_SCALE = 0.5;
  const MAX_SCALE = 4.0;

  // Função para atualizar a posição e zoom visualmente
  function updateTransform() {
    content.style.transform = `translate(${pointX}px, ${pointY}px) scale(${scale})`;
  }

  // --- CONTROLE DE ARRASTAR (PAN) ---
  viewport.addEventListener("mousedown", (e) => {
    e.preventDefault();
    isDragging = true;
    // Calcula o deslocamento inicial do clique em relação à posição atual do mapa
    startX = e.clientX - pointX;
    startY = e.clientY - pointY;
    viewport.style.cursor = "grabbing";
  });

  window.addEventListener("mouseup", () => {
    if (isDragging) {
      isDragging = false;
      viewport.style.cursor = "grab";
    }
  });

  viewport.addEventListener("mousemove", (e) => {
    if (!isDragging) return;
    // Atualiza a posição baseada no movimento do mouse
    pointX = e.clientX - startX;
    pointY = e.clientY - startY;
    updateTransform();
  });

  // --- CONTROLE DE ZOOM COM SCROLL (FOCADO NO MOUSE) ---
  viewport.addEventListener("wheel", (e) => {
    e.preventDefault(); // Evita que a página inteira role

    // Pega as coordenadas do mouse relativas ao contêiner viewport
    const rect = viewport.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    // Guarda a posição do mouse em relação ao conteúdo interno antes do zoom
    const targetX = (mouseX - pointX) / scale;
    const targetY = (mouseY - pointY) / scale;

    // Define a direção do zoom (Scroll para cima = Zoom In, Scroll para baixo = Zoom Out)
    const zoomFactor = 1.1;
    if (e.deltaY < 0) {
      scale *= zoomFactor;
    } else {
      scale /= zoomFactor;
    }

    // Aplica os limites mínimos e máximos de zoom
    scale = Math.min(Math.max(MIN_SCALE, scale), MAX_SCALE);

    // Ajusta a posição (X, Y) para que o ponto abaixo do mouse permaneça no mesmo lugar
    pointX = mouseX - targetX * scale;
    pointY = mouseY - targetY * scale;

    updateTransform();
  }, { passive: false });
});

/* ══════════════════════════════════════════════
   BANCO DE DADOS MOCK — separado por empresa
   Cada token tem máquinas, ordens e estoque
   próprios. Em produção isso viria do Firebase
   filtrado por empresaId.
   ══════════════════════════════════════════════ */

const EMPRESA_DATA = {

  /* ── ARL-DIAD-7F3K9 · Plastik Diadema Ltda. ─────────────────
     Segmento: Plástico e Borracha
     Planta:   Injeção (4) · Acabamento (2) · Montagem (2) · Expedição (1)
     OEE atual: 74% · Turno A
  ───────────────────────────────────────────────────────────── */
  'ARL-DIAD-7F3K9': {
    kpi: { oee:74, ordens:8, producao:'14k', maqAtivas:'6/9', oeeDir:'up', oeeD:'+3,2%', prodDir:'up', prodD:'+8%', maqDir:'down' },
    barChart: [82,75,91,68,84,77,74],
    maquinas: [
      {id:'INJ-01',nome:'Injetora 01',setor:'injecao',  status:'operando',ordem:'OP-2847',produto:'Corpo Válvula A3',prog:78,tipo:'Injetora 320T',op:'José S.'},
      {id:'INJ-02',nome:'Injetora 02',setor:'injecao',  status:'operando',ordem:'OP-2849',produto:'Tampa CR-12',     prog:45,tipo:'Injetora 250T',op:'Maria L.'},
      {id:'INJ-03',nome:'Injetora 03',setor:'injecao',  status:'parada',  ordem:'—',      produto:'—',               prog:0, tipo:'Injetora 180T',op:'—'},
      {id:'INJ-04',nome:'Injetora 04',setor:'injecao',  status:'setup',   ordem:'OP-2851',produto:'Conector X7',     prog:0, tipo:'Injetora 400T',op:'Paulo R.'},
      {id:'ACB-01',nome:'Acabamento 01',setor:'acabamento',status:'operando',ordem:'OP-2843',produto:'Corpo Válvula A3',prog:92,tipo:'Rebarbação',op:'Ana K.'},
      {id:'ACB-02',nome:'Acabamento 02',setor:'acabamento',status:'operando',ordem:'OP-2844',produto:'Tampa CR-12',prog:60,tipo:'Tampografia',op:'Carlos M.'},
      {id:'MON-01',nome:'Montagem 01',setor:'montagem', status:'operando',ordem:'OP-2840',produto:'Kit Válvula',    prog:88,tipo:'Bancada manual',op:'Fernanda T.'},
      {id:'MON-02',nome:'Montagem 02',setor:'montagem', status:'setup',   ordem:'OP-2852',produto:'Kit Conector',  prog:0, tipo:'Bancada semi-auto',op:'Ricardo B.'},
      {id:'EXP-01',nome:'Expedição',  setor:'expedicao',status:'operando',ordem:'OP-2838',produto:'Mix paletes',   prog:100,tipo:'Doca de saída',op:'Marcos V.'},
    ],
    ordens: [
      {id:'OP-2847',prod:'Corpo Válvula A3',          status:'andamento',prog:78, maq:'INJ-01',qty:'5.000 un', turno:'A'},
      {id:'OP-2849',prod:'Tampa CR-12',               status:'andamento',prog:45, maq:'INJ-02',qty:'12.000 un',turno:'A'},
      {id:'OP-2851',prod:'Conector X7',               status:'setup',    prog:0,  maq:'INJ-04',qty:'3.500 un', turno:'B'},
      {id:'OP-2843',prod:'Válvula A3 — Acabamento',   status:'andamento',prog:92, maq:'ACB-01',qty:'4.800 un', turno:'A'},
      {id:'OP-2844',prod:'Tampa CR-12 — Tampografia', status:'andamento',prog:60, maq:'ACB-02',qty:'11.500 un',turno:'A'},
      {id:'OP-2840',prod:'Kit Válvula Completo',       status:'andamento',prog:88, maq:'MON-01',qty:'2.200 un', turno:'A'},
      {id:'OP-2852',prod:'Kit Conector X7',            status:'setup',    prog:0,  maq:'MON-02',qty:'1.800 un', turno:'B'},
      {id:'OP-2838',prod:'Mix paletes — Expedição',    status:'concluido',prog:100,maq:'EXP-01',qty:'8.400 un', turno:'A'},
    ],
    estoque: [
      {mat:'Resina PP Natural',    cod:'MP-0041',qtd:4200, min:1000,un:'kg'},
      {mat:'Resina ABS Preto',     cod:'MP-0042',qtd:780,  min:800, un:'kg'},
      {mat:'Pigmento Azul',        cod:'MP-0089',qtd:45,   min:50,  un:'kg'},
      {mat:'Insert Metálico M6',   cod:'MP-0120',qtd:12500,min:2000,un:'un'},
      {mat:'Embalagem Caixa P',    cod:'MP-0200',qtd:3200, min:500, un:'un'},
      {mat:'Etiqueta Rastreio',    cod:'MP-0201',qtd:890,  min:1000,un:'un'},
      {mat:'Aditivo Desmoldante',  cod:'MP-0055',qtd:22,   min:30,  un:'L'},
    ],
  },

  /* ── ARL-SBC-2M8QR · MetalParts S. Bernardo ─────────────────
     Segmento: Metal-mecânica
     Planta:   Usinagem (3) · Solda (2) · Pintura (2) · Expedição (1)
     OEE atual: 81% · Turno B
  ───────────────────────────────────────────────────────────── */
  'ARL-SBC-2M8QR': {
    kpi: { oee:81, ordens:6, producao:'8,3k', maqAtivas:'7/8', oeeDir:'up', oeeD:'+1,8%', prodDir:'up', prodD:'+12%', maqDir:'up' },
    barChart: [70,78,82,80,85,79,81],
    maquinas: [
      {id:'USI-01',nome:'Centro Usinage 01',setor:'injecao',  status:'operando',ordem:'MP-1102',produto:'Flange DN80',      prog:65,tipo:'CNC Mazak 5x',    op:'Rodrigo A.'},
      {id:'USI-02',nome:'Centro Usinage 02',setor:'injecao',  status:'operando',ordem:'MP-1104',produto:'Eixo Transmissão', prog:42,tipo:'CNC Romi D600',   op:'Claudia B.'},
      {id:'USI-03',nome:'Torno CNC',        setor:'injecao',  status:'setup',   ordem:'MP-1108',produto:'Pino Guia 12mm',  prog:0, tipo:'Torno Romi i30',   op:'Leandro F.'},
      {id:'SOL-01',nome:'Célula Solda 01',  setor:'acabamento',status:'operando',ordem:'MP-1103',produto:'Estrutura Base', prog:88,tipo:'Solda MIG robótica',op:'Tatiane M.'},
      {id:'SOL-02',nome:'Célula Solda 02',  setor:'acabamento',status:'operando',ordem:'MP-1105',produto:'Suporte L-40',   prog:55,tipo:'Solda TIG manual',  op:'Fábio N.'},
      {id:'PIN-01',nome:'Cabine Pintura 01',setor:'montagem', status:'operando',ordem:'MP-1103',produto:'Estrutura Base',  prog:72,tipo:'Pintura epóxi auto', op:'Sandra K.'},
      {id:'PIN-02',nome:'Cabine Pintura 02',setor:'montagem', status:'parada',  ordem:'—',      produto:'—',               prog:0, tipo:'Pintura líquida',   op:'—'},
      {id:'EXP-01',nome:'Expedição',        setor:'expedicao',status:'operando',ordem:'MP-1100',produto:'Lote fora',       prog:100,tipo:'Doca B',           op:'Gilson P.'},
    ],
    ordens: [
      {id:'MP-1102',prod:'Flange DN80',       status:'andamento',prog:65, maq:'USI-01',qty:'320 un', turno:'B'},
      {id:'MP-1103',prod:'Estrutura Base',    status:'andamento',prog:88, maq:'SOL-01',qty:'80 un',  turno:'B'},
      {id:'MP-1104',prod:'Eixo Transmissão',  status:'andamento',prog:42, maq:'USI-02',qty:'150 un', turno:'B'},
      {id:'MP-1105',prod:'Suporte L-40',      status:'andamento',prog:55, maq:'SOL-02',qty:'240 un', turno:'B'},
      {id:'MP-1108',prod:'Pino Guia 12mm',    status:'setup',    prog:0,  maq:'USI-03',qty:'500 un', turno:'B'},
      {id:'MP-1100',prod:'Lote fora — Exp.',  status:'concluido',prog:100,maq:'EXP-01',qty:'1.200 un',turno:'A'},
    ],
    estoque: [
      {mat:'Barra Aço 1020 Ø50',  cod:'MP-3010',qtd:680,  min:200, un:'m'},
      {mat:'Barra Aço Inox 316',   cod:'MP-3011',qtd:95,   min:100, un:'m'},
      {mat:'Chapa SAE 1020 3mm',   cod:'MP-3020',qtd:2400, min:500, un:'kg'},
      {mat:'Arame Solda MIG',      cod:'MP-3050',qtd:42,   min:20,  un:'kg'},
      {mat:'Gás Argônio',          cod:'MP-3051',qtd:3,    min:5,   un:'cil'},
      {mat:'Tinta Epóxi Industrial',cod:'MP-3060',qtd:180, min:50,  un:'L'},
      {mat:'Parafuso M10x30',      cod:'MP-3090',qtd:8200, min:1000,un:'un'},
    ],
  },

  /* ── ARL-MAUA-5P1XZ · AlimFlex Mauá ─────────────────────────
     Segmento: Alimentos e Bebidas
     Planta:   Mistura (2) · Envase (3) · Rotulagem (2) · Expedição (1)
     OEE atual: 68% · Turno A — alerta de eficiência
  ───────────────────────────────────────────────────────────── */
  'ARL-MAUA-5P1XZ': {
    kpi: { oee:68, ordens:7, producao:'22k', maqAtivas:'5/8', oeeDir:'down', oeeD:'-2,1%', prodDir:'down', prodD:'-5%', maqDir:'down' },
    barChart: [74,71,80,65,70,62,68],
    maquinas: [
      {id:'MIS-01',nome:'Misturador A',  setor:'injecao',   status:'operando',ordem:'AF-0391',produto:'Mix Granola Premium',prog:55,tipo:'Misturador 800L',   op:'Beatriz C.'},
      {id:'MIS-02',nome:'Misturador B',  setor:'injecao',   status:'parada',  ordem:'—',      produto:'—',                  prog:0, tipo:'Misturador 400L',   op:'—'},
      {id:'ENV-01',nome:'Envasadora 01', setor:'acabamento',status:'operando',ordem:'AF-0392',produto:'Iogurte Natural 1kg', prog:80,tipo:'Envasadora assép.', op:'Thiago M.'},
      {id:'ENV-02',nome:'Envasadora 02', setor:'acabamento',status:'operando',ordem:'AF-0393',produto:'Suco Uva 1L',         prog:33,tipo:'Envasadora PET',    op:'Camila R.'},
      {id:'ENV-03',nome:'Envasadora 03', setor:'acabamento',status:'setup',   ordem:'AF-0395',produto:'Molho Tomate 500g',  prog:0, tipo:'Envasadora vidro',  op:'Denis O.'},
      {id:'ROT-01',nome:'Rotulagem 01',  setor:'montagem',  status:'operando',ordem:'AF-0392',produto:'Iogurte Natural 1kg', prog:76,tipo:'Rotuladora auto',   op:'Priscila V.'},
      {id:'ROT-02',nome:'Rotulagem 02',  setor:'montagem',  status:'parada',  ordem:'—',      produto:'—',                  prog:0, tipo:'Rotuladora semi',    op:'—'},
      {id:'EXP-01',nome:'Expedição / Frio',setor:'expedicao',status:'operando',ordem:'AF-0388',produto:'Lote câmara fria',  prog:100,tipo:'Câmara + doca',     op:'Wagner L.'},
    ],
    ordens: [
      {id:'AF-0391',prod:'Mix Granola Premium',   status:'andamento',prog:55, maq:'MIS-01',qty:'4.800 kg', turno:'A'},
      {id:'AF-0392',prod:'Iogurte Natural 1kg',   status:'andamento',prog:80, maq:'ENV-01',qty:'18.000 un',turno:'A'},
      {id:'AF-0393',prod:'Suco Uva 1L',           status:'andamento',prog:33, maq:'ENV-02',qty:'9.600 un', turno:'A'},
      {id:'AF-0394',prod:'Iogurte — Rotulagem',   status:'andamento',prog:76, maq:'ROT-01',qty:'17.500 un',turno:'A'},
      {id:'AF-0395',prod:'Molho Tomate 500g',      status:'setup',    prog:0,  maq:'ENV-03',qty:'12.000 un',turno:'B'},
      {id:'AF-0396',prod:'Molho Tomate — Rotul.', status:'setup',    prog:0,  maq:'ROT-02',qty:'12.000 un',turno:'B'},
      {id:'AF-0388',prod:'Lote câmara fria',       status:'concluido',prog:100,maq:'EXP-01',qty:'22.400 un',turno:'A'},
    ],
    estoque: [
      {mat:'Aveia em Flocos',     cod:'AL-1001',qtd:3200, min:800, un:'kg'},
      {mat:'Mel Natural',          cod:'AL-1002',qtd:180,  min:200, un:'kg'},
      {mat:'Leite UHT',            cod:'AL-1010',qtd:12000,min:3000,un:'L'},
      {mat:'Suco Uva Concentrado', cod:'AL-1020',qtd:420,  min:500, un:'L'},
      {mat:'Embalagem PET 1L',     cod:'AL-2001',qtd:8500, min:2000,un:'un'},
      {mat:'Tampa Rosca 28mm',     cod:'AL-2002',qtd:7800, min:2000,un:'un'},
      {mat:'Rótulo Iogurte 1kg',   cod:'AL-2010',qtd:15000,min:5000,un:'un'},
    ],
  },

  /* ── ARL-PAP-6N4QZ · PapelNova Diadema ───────────────────────
     Segmento: Papel e Embalagem
     Planta:   Impressão (2) · Corte (2) · Acabamento (2) · Expedição (1)
     OEE atual: 77% · Turno A
  ───────────────────────────────────────────────────────────── */
  'ARL-PAP-6N4QZ': {
    kpi: { oee:77, ordens:6, producao:'18,6k', maqAtivas:'6/7', oeeDir:'up', oeeD:'+2,4%', prodDir:'up', prodD:'+8%', maqDir:'up' },
    barChart: [71,74,73,79,76,75,77],
    maquinas: [
      {id:'IMP-01',nome:'Impressora Flexo 01',setor:'injecao',status:'operando',ordem:'PN-6204',produto:'Caixa Kraft 32 × 24',prog:74,tipo:'Flexográfica 6 cores',op:'Juliana P.'},
      {id:'IMP-02',nome:'Impressora Flexo 02',setor:'injecao',status:'setup',ordem:'PN-6208',produto:'Sacola Delivery M',prog:0,tipo:'Flexográfica 4 cores',op:'Rafael G.'},
      {id:'COR-01',nome:'Corte e Vinco 01',setor:'acabamento',status:'operando',ordem:'PN-6204',produto:'Caixa Kraft 32 × 24',prog:61,tipo:'Rotativa automática',op:'Marcos L.'},
      {id:'COR-02',nome:'Corte e Vinco 02',setor:'acabamento',status:'operando',ordem:'PN-6210',produto:'Berço Papel Cartão',prog:18,tipo:'Plano automático',op:'Elisa R.'},
      {id:'ACA-01',nome:'Colagem 01',setor:'montagem',status:'operando',ordem:'PN-6208',produto:'Sacola Delivery M',prog:86,tipo:'Coladeira automática',op:'Caio M.'},
      {id:'ACA-02',nome:'Revisão Final',setor:'montagem',status:'parada',ordem:'—',produto:'—',prog:0,tipo:'Mesa de inspeção',op:'—'},
      {id:'EXP-01',nome:'Expedição',setor:'expedicao',status:'operando',ordem:'PN-6198',produto:'Lote liberado',prog:100,tipo:'Doca 03',op:'Patrícia S.'},
    ],
    ordens: [
      {id:'PN-6204',prod:'Caixa Kraft 32 × 24',status:'andamento',prog:74,maq:'IMP-01',qty:'12.400 un',turno:'A'},
      {id:'PN-6208',prod:'Sacola Delivery M',status:'setup',prog:0,maq:'IMP-02',qty:'8.000 un',turno:'A'},
      {id:'PN-6210',prod:'Berço Papel Cartão',status:'andamento',prog:18,maq:'COR-02',qty:'6.500 un',turno:'A'},
      {id:'PN-6206',prod:'Caixa Kraft — Corte',status:'andamento',prog:61,maq:'COR-01',qty:'12.400 un',turno:'A'},
      {id:'PN-6209',prod:'Sacola Delivery — Colagem',status:'andamento',prog:86,maq:'ACA-01',qty:'8.000 un',turno:'A'},
      {id:'PN-6198',prod:'Lote liberado — Expedição',status:'concluido',prog:100,maq:'EXP-01',qty:'9.600 un',turno:'A'},
    ],
    estoque: [
      {mat:'Bobina Kraft 180 g/m²',cod:'PP-1001',qtd:8400,min:3000,un:'kg'},
      {mat:'Bobina Papel Cartão',cod:'PP-1002',qtd:1800,min:2000,un:'kg'},
      {mat:'Tinta Flexo Preta',cod:'PP-1010',qtd:96,min:40,un:'kg'},
      {mat:'Tinta Flexo Roxa',cod:'PP-1011',qtd:22,min:30,un:'kg'},
      {mat:'Adesivo Base Água',cod:'PP-1020',qtd:380,min:120,un:'kg'},
      {mat:'Palete PBR',cod:'PP-2001',qtd:240,min:80,un:'un'},
    ],
  },

  'ARL-QUI-4H7VX': {
    kpi: { oee:79, ordens:5, producao:'6,8t', maqAtivas:'5/6', oeeDir:'up', oeeD:'+1,6%', prodDir:'up', prodD:'+6%', maqDir:'up' },
    barChart: [75,77,80,76,82,78,79],
    maquinas: [
      {id:'PES-01',nome:'Estação de Pesagem',setor:'injecao',status:'operando',ordem:'QS-4108',produto:'Resina Base AQ-40',prog:42,tipo:'Balança industrial',op:'Larissa F.'},
      {id:'TAN-01',nome:'Tanque R-04',setor:'acabamento',status:'operando',ordem:'QS-4108',produto:'Resina Base AQ-40',prog:58,tipo:'Reator 3.000 L',op:'Diego M.'},
      {id:'TAN-02',nome:'Tanque R-02',setor:'acabamento',status:'operando',ordem:'QS-4109',produto:'Aditivo Flex Q',prog:91,tipo:'Misturador 1.200 L',op:'Camila S.'},
      {id:'ENV-01',nome:'Envase 01',setor:'montagem',status:'setup',ordem:'QS-4110',produto:'Selante Industrial',prog:0,tipo:'Envasadora 20 L',op:'Renato P.'},
      {id:'LAB-01',nome:'Laboratório',setor:'montagem',status:'operando',ordem:'QS-4109',produto:'Aditivo Flex Q',prog:91,tipo:'Análise físico-química',op:'Nina R.'},
      {id:'EXP-01',nome:'Expedição',setor:'expedicao',status:'operando',ordem:'QS-4102',produto:'Lote liberado',prog:100,tipo:'Doca química',op:'Fábio L.'},
    ],
    ordens: [
      {id:'QS-4108',prod:'Resina Base AQ-40',status:'andamento',prog:58,maq:'TAN-01',qty:'2.400 kg',turno:'B'},
      {id:'QS-4109',prod:'Aditivo Flex Q',status:'andamento',prog:91,maq:'TAN-02',qty:'860 kg',turno:'B'},
      {id:'QS-4110',prod:'Selante Industrial',status:'setup',prog:0,maq:'ENV-01',qty:'1.200 kg',turno:'B'},
      {id:'QS-4106',prod:'Resina AQ-40 — Pesagem',status:'andamento',prog:42,maq:'PES-01',qty:'2.400 kg',turno:'B'},
      {id:'QS-4102',prod:'Lote liberado — Expedição',status:'concluido',prog:100,maq:'EXP-01',qty:'1.800 kg',turno:'A'},
    ],
    estoque: [
      {mat:'Resina Base A',cod:'QS-1001',qtd:5200,min:1800,un:'kg'},
      {mat:'Aditivo Flex',cod:'QS-1002',qtd:640,min:700,un:'kg'},
      {mat:'Solvente Industrial',cod:'QS-1010',qtd:1200,min:500,un:'L'},
      {mat:'Embalagem Bombona 20 L',cod:'QS-2001',qtd:460,min:500,un:'un'},
      {mat:'Etiqueta de Segurança',cod:'QS-2002',qtd:2800,min:1000,un:'un'},
    ],
  },
};

const DADOS_DEMO_COMPLEMENTARES = {
  'ARL-DIAD-7F3K9': {
    ordens: [
      {id:'OP-2853',prod:'Perfil de vedação PVC',status:'andamento',prog:66,maq:'INJ-05',qty:'3.200 m',turno:'A'},
      {id:'OP-2854',prod:'Tampa CR-12 — Tampografia',status:'andamento',prog:48,maq:'ACB-03',qty:'6.400 un',turno:'A'},
      {id:'OP-2855',prod:'Conector X7 — Montagem',status:'setup',prog:0,maq:'MON-03',qty:'3.500 un',turno:'B'},
      {id:'OP-2856',prod:'Corpo Válvula A3 — Injeção',status:'andamento',prog:37,maq:'INJ-06',qty:'8.200 un',turno:'B'},
      {id:'OP-2857',prod:'Kit válvula — Inspeção final',status:'andamento',prog:83,maq:'ACB-04',qty:'4.600 un',turno:'A'},
      {id:'OP-2858',prod:'Lote consolidado — Expedição',status:'andamento',prog:72,maq:'EXP-02',qty:'22 paletes',turno:'A'},
    ],
    estoque: [
      {mat:'Resina PEAD Natural',cod:'MP-0043',qtd:1850,min:1000,un:'kg',lote:'PE-261118-04',fornecedor:'Polímeros Sul',localizacao:'A-02-03'},
      {mat:'Masterbatch Preto',cod:'MP-0060',qtd:430,min:500,un:'kg',lote:'MB-261109-02',fornecedor:'ColorMix',localizacao:'A-04-01'},
      {mat:'Inserto de latão 3/8',cod:'MP-0135',qtd:2100,min:400,un:'un',lote:'IL-261115-01',fornecedor:'MetalFix',localizacao:'B-01-02'},
      {mat:'Filme stretch 500 mm',cod:'MP-0210',qtd:58,min:80,un:'kg',lote:'FE-261120-03',fornecedor:'PackBrasil',localizacao:'D-02-01'},
      {mat:'Caixa reforçada 30 × 20',cod:'MP-0202',qtd:1250,min:500,un:'un',lote:'CX-261117-06',fornecedor:'Embalagens ABC',localizacao:'D-01-04'},
    ],
  },
  'ARL-SBC-2M8QR': {
    ordens: [
      {id:'MP-1110',prod:'Eixo ET-11 — Furação',status:'andamento',prog:54,maq:'USI-04',qty:'150 un',turno:'B'},
      {id:'MP-1111',prod:'Suporte L-40 — Solda TIG',status:'andamento',prog:61,maq:'SOL-03',qty:'240 un',turno:'B'},
      {id:'MP-1112',prod:'Flange DN80 — Pintura',status:'setup',prog:0,maq:'PIN-03',qty:'320 un',turno:'A'},
      {id:'MP-1113',prod:'Lote de peças F-80 — Expedição',status:'andamento',prog:78,maq:'EXP-02',qty:'96 un',turno:'B'},
      {id:'MP-1114',prod:'Pino guia 12 mm — Usinagem',status:'andamento',prog:28,maq:'USI-05',qty:'500 un',turno:'A'},
      {id:'MP-1115',prod:'Base estrutural SB-24 — Solda',status:'setup',prog:0,maq:'SOL-04',qty:'80 un',turno:'B'},
    ],
    estoque: [
      {mat:'Fluido de corte solúvel',cod:'MP-3030',qtd:320,min:120,un:'L',lote:'FC-261116-02',fornecedor:'Quimatic',localizacao:'C-01-02'},
      {mat:'Insertos de metal duro CNMG',cod:'MP-3031',qtd:84,min:60,un:'un',lote:'IM-261110-08',fornecedor:'Sandvik',localizacao:'A-05-01'},
      {mat:'Chapa inox 304 · 2 mm',cod:'MP-3032',qtd:680,min:300,un:'kg',lote:'IN-261119-05',fornecedor:'Aços Nobre',localizacao:'A-01-04'},
      {mat:'Primer epóxi cinza',cod:'MP-3061',qtd:38,min:50,un:'L',lote:'PE-261114-01',fornecedor:'Tintas Pro',localizacao:'C-04-03'},
      {mat:'Filme VCI anticorrosivo',cod:'MP-3091',qtd:420,min:180,un:'m',lote:'VC-261120-02',fornecedor:'ProtecPack',localizacao:'D-02-02'},
    ],
  },
  'ARL-MAUA-5P1XZ': {
    ordens: [
      {id:'AF-0397',prod:'Mix Granola Premium — preparo 2',status:'andamento',prog:43,maq:'MIS-03',qty:'5.600 kg',turno:'A'},
      {id:'AF-0398',prod:'Molho de tomate 500 g — envase',status:'setup',prog:0,maq:'ENV-04',qty:'10.800 un',turno:'B'},
      {id:'AF-0399',prod:'Iogurte natural 1 kg — rótulo',status:'andamento',prog:69,maq:'ROT-03',qty:'17.200 un',turno:'A'},
      {id:'AF-0400',prod:'Pedidos refrigerados — paletização',status:'andamento',prog:58,maq:'EXP-02',qty:'8.640 un',turno:'A'},
      {id:'AF-0401',prod:'Suco de uva 1 L — mistura',status:'andamento',prog:32,maq:'MIS-04',qty:'9.600 L',turno:'B'},
      {id:'AF-0402',prod:'Leite UHT 1 L — envase',status:'andamento',prog:77,maq:'ENV-05',qty:'14.400 un',turno:'A'},
      {id:'AF-0403',prod:'Caixa mista refrigerada — rotulagem',status:'setup',prog:0,maq:'ROT-04',qty:'4.200 caixas',turno:'B'},
    ],
    estoque: [
      {mat:'Açúcar cristal',cod:'AL-1003',qtd:2450,min:900,un:'kg',lote:'AC-261119-03',fornecedor:'Doce Vale',localizacao:'A-01-01'},
      {mat:'Leite em pó integral',cod:'AL-1004',qtd:620,min:700,un:'kg',lote:'LP-261117-02',fornecedor:'Lácteos União',localizacao:'A-02-03'},
      {mat:'Aroma natural de baunilha',cod:'AL-1022',qtd:48,min:25,un:'L',lote:'AV-261112-01',fornecedor:'Aromas Brasil',localizacao:'B-03-02'},
      {mat:'Pote PET 1 kg',cod:'AL-2003',qtd:12600,min:4000,un:'un',lote:'PT-261120-05',fornecedor:'PackFood',localizacao:'C-01-02'},
      {mat:'Sanitizante alcalino CIP',cod:'AL-3001',qtd:96,min:120,un:'L',lote:'CI-261116-04',fornecedor:'Higienix',localizacao:'D-01-01'},
    ],
  },
  'ARL-PAP-6N4QZ': {
    ordens: [
      {id:'PN-6212',prod:'Cartucho farmacêutico 40 g — digital',status:'andamento',prog:61,maq:'IMP-03',qty:'8.400 un',turno:'A'},
      {id:'PN-6213',prod:'Berço papel cartão — corte',status:'andamento',prog:46,maq:'COR-03',qty:'6.500 un',turno:'B'},
      {id:'PN-6214',prod:'Caixa kraft 32 × 24 — dobra',status:'setup',prog:0,maq:'ACA-03',qty:'12.400 un',turno:'A'},
      {id:'PN-6215',prod:'Fardos de papel cartão — expedição',status:'andamento',prog:81,maq:'EXP-02',qty:'9.600 kg',turno:'A'},
      {id:'PN-6216',prod:'Sacola delivery M — flexografia',status:'andamento',prog:38,maq:'IMP-04',qty:'8.000 un',turno:'B'},
      {id:'PN-6217',prod:'Caixa dupla onda 60 × 40 — onduladeira',status:'setup',prog:0,maq:'COR-04',qty:'4.800 un',turno:'B'},
      {id:'PN-6218',prod:'Caixa kraft 32 × 24 — colagem',status:'andamento',prog:72,maq:'ACA-04',qty:'12.400 un',turno:'A'},
    ],
    estoque: [
      {mat:'Papel cartão duplex 300 g/m²',cod:'PP-1003',qtd:4600,min:1800,un:'kg',lote:'PC-261118-07',fornecedor:'PapelSul',localizacao:'A-03-02'},
      {mat:'Papelão onda B',cod:'PP-1004',qtd:920,min:1200,un:'kg',lote:'PO-261115-03',fornecedor:'Cartonagem Real',localizacao:'A-04-01'},
      {mat:'Verniz base água',cod:'PP-1012',qtd:185,min:80,un:'kg',lote:'VA-261117-01',fornecedor:'Tintas Flexo',localizacao:'B-01-03'},
      {mat:'Filme termoencolhível',cod:'PP-2002',qtd:36,min:50,un:'rolo',lote:'FT-261120-02',fornecedor:'PackSul',localizacao:'D-02-01'},
      {mat:'Adesivo hot melt',cod:'PP-1021',qtd:260,min:100,un:'kg',lote:'HM-261119-04',fornecedor:'ColaTec',localizacao:'C-02-04'},
    ],
  },
  'ARL-QUI-4H7VX': {
    ordens: [
      {id:'QS-4111',prod:'Aditivo Flex Q — dosagem',status:'andamento',prog:73,maq:'PES-02',qty:'860 kg',turno:'B'},
      {id:'QS-4112',prod:'Resina base AQ-40 — mistura R-06',status:'andamento',prog:51,maq:'TAN-03',qty:'2.400 kg',turno:'B'},
      {id:'QS-4113',prod:'Selante industrial — envase',status:'setup',prog:0,maq:'ENV-02',qty:'1.200 kg',turno:'A'},
      {id:'QS-4114',prod:'Aditivo Flex Q — carregamento',status:'andamento',prog:64,maq:'EXP-02',qty:'860 kg',turno:'B'},
      {id:'QS-4115',prod:'Resina base AQ-40 — pesagem 2',status:'andamento',prog:35,maq:'PES-03',qty:'2.400 kg',turno:'A'},
      {id:'QS-4116',prod:'Primer industrial — reator R-08',status:'setup',prog:0,maq:'TAN-04',qty:'1.500 kg',turno:'A'},
      {id:'QS-4117',prod:'Selante industrial — análise final',status:'andamento',prog:88,maq:'ENV-03',qty:'1.200 kg',turno:'B'},
    ],
    estoque: [
      {mat:'Catalisador CX-12',cod:'QS-1003',qtd:218,min:150,un:'kg',lote:'CX-261118-02',fornecedor:'Química Técnica',localizacao:'A-02-01'},
      {mat:'Resina acrílica AQ-45',cod:'QS-1004',qtd:1860,min:900,un:'kg',lote:'AQ-261117-04',fornecedor:'Resinas União',localizacao:'A-01-03'},
      {mat:'Solvente de limpeza industrial',cod:'QS-1011',qtd:240,min:300,un:'L',lote:'SL-261116-05',fornecedor:'SolvQuim',localizacao:'B-04-02'},
      {mat:'Bombona homologada 20 L',cod:'QS-2003',qtd:560,min:240,un:'un',lote:'BQ-261119-03',fornecedor:'Embalagens Quim',localizacao:'D-01-02'},
      {mat:'Lacre inviolável amarelo',cod:'QS-2004',qtd:1480,min:600,un:'un',lote:'LI-261120-01',fornecedor:'PackSeal',localizacao:'D-02-03'},
    ],
  },
};
Object.entries(DADOS_DEMO_COMPLEMENTARES).forEach(([token,dados])=>{
  if(!EMPRESA_DATA[token]) return;
  dados.ordens.forEach(registro=>registro.demonstracao=true);
  dados.estoque.forEach(registro=>registro.demonstracao=true);
  EMPRESA_DATA[token].ordens.push(...dados.ordens);
  EMPRESA_DATA[token].estoque.push(...dados.estoque);
});
Object.values(EMPRESA_DATA).forEach(dados=>{
  [...(dados.maquinas || []),...(dados.ordens || []),...(dados.estoque || [])].forEach(registro=>registro.demonstracao=true);
});

const RASTREABILIDADE_ESTOQUE_DEMO = {
  'ARL-DIAD-7F3K9': { prefixo:'DI', zona:'A', fornecedores:['Polímeros Sul','ColorMix','MetalFix','PackBrasil','Etiquetas ABC','Quimatic','Embalagens ABC'] },
  'ARL-SBC-2M8QR': { prefixo:'MP', zona:'B', fornecedores:['Aços Nobre','Aços Villares','Sandvik','Quimatic','Air Products','Tintas Pro','Fixadores União'] },
  'ARL-MAUA-5P1XZ': { prefixo:'AF', zona:'C', fornecedores:['Grãos do Vale','Doce Vale','Lácteos União','Sucos Brasil','PackFood','Tampas Mauá','Rótulos Prime'] },
  'ARL-PAP-6N4QZ': { prefixo:'PN', zona:'A', fornecedores:['PapelSul','Cartonagem Real','Tintas Flexo','PackSul','ColaTec','PBR Logística'] },
  'ARL-QUI-4H7VX': { prefixo:'QS', zona:'C', fornecedores:['Resinas União','Química Técnica','SolvQuim','PackSeal','Embalagens Quim','Aromas Brasil'] },
};
Object.entries(RASTREABILIDADE_ESTOQUE_DEMO).forEach(([token,config])=>{
  const materiais=EMPRESA_DATA[token]?.estoque || [];
  materiais.forEach((material,index)=>{
    const corredor=String(Math.floor(index/4)+1).padStart(2,'0');
    const posicao=String((index%4)+1).padStart(2,'0');
    material.lote ||= `${config.prefixo}-2611-${String(index+1).padStart(3,'0')}`;
    material.fornecedor ||= config.fornecedores[index%config.fornecedores.length];
    material.localizacao ||= `${config.zona}-${corredor}-${posicao}`;
  });
});

const MAQUINAS_DEMO_COMPLEMENTARES = {
  'ARL-DIAD-7F3K9':[
    {id:'INJ-05',nome:'Extrusora de perfil 01',setor:'injecao',status:'operando',ordem:'OP-2853',produto:'Perfil de vedação PVC',prog:66,tipo:'Extrusora 90 mm',visual:'rotativa',rx:.08,ry:.38,capacidade:'180 kg/h',op:'Rogério M.',fabricante:'Carnevalli',modelo:'E90',observacao:'Extrusão contínua de perfis para vedação.'},
    {id:'ACB-03',nome:'Impressora tampográfica',setor:'acabamento',status:'operando',ordem:'OP-2854',produto:'Tampa CR-12',prog:48,tipo:'Impressora tampográfica 2 cores',visual:'rotativa',rx:.72,ry:.34,capacidade:'1.100 peças/h',op:'Bruna T.',fabricante:'Tampoprint',modelo:'TPX-220',observacao:'Impressão de lote e rastreabilidade na tampa.'},
    {id:'MON-03',nome:'Célula de montagem 03',setor:'montagem',status:'setup',ordem:'OP-2855',produto:'Conector X7',prog:0,tipo:'Montagem semiautomática',visual:'usinagem',rx:.72,ry:.70,capacidade:'700 peças/h',op:'Ricardo B.',fabricante:'AriLine',modelo:'Bancada MS-3',observacao:'Preparação de gabarito para troca de modelo.'},
    {id:'EXP-02',nome:'Paletizadora de caixas',setor:'expedicao',status:'operando',ordem:'OP-2858',produto:'Lote consolidado',prog:72,tipo:'Paletizadora automática',visual:'expedicao',rx:.91,ry:.28,capacidade:'18 caixas/min',op:'Marcos V.',fabricante:'Robopac',modelo:'Palletizer 20',observacao:'Paletes identificados por lote e ordem.'},
    {id:'INJ-06',nome:'Injetora 06 · 280 t',setor:'injecao',status:'operando',ordem:'OP-2856',produto:'Corpo Válvula A3',prog:37,tipo:'Injetora hidráulica 280 t',visual:'rotativa',capacidade:'280 t',op:'Paulo R.',fabricante:'Romitronic',modelo:'R-280',observacao:'Molde M-18 com inspeção por cavidade.',rx:.40,ry:.35},
    {id:'ACB-04',nome:'Inspeção dimensional 01',setor:'acabamento',status:'operando',ordem:'OP-2857',produto:'Kit válvula',prog:83,tipo:'Estação de inspeção óptica',visual:'usinagem',capacidade:'900 peças/h',op:'Ana K.',fabricante:'Mitutoyo',modelo:'QVP-404',observacao:'Amostragem a cada 500 peças.',rx:.60,ry:.34},
    {id:'MON-04',nome:'Soldadora ultrassônica 01',setor:'montagem',status:'livre',ordem:'-',produto:'-',prog:0,tipo:'Soldadora ultrassônica',visual:'solda',capacidade:'500 peças/h',op:'-',fabricante:'Branson',modelo:'2000X',rx:.72,ry:.88},
    {id:'EXP-03',nome:'Esteira de conferência 01',setor:'expedicao',status:'livre',ordem:'-',produto:'-',prog:0,tipo:'Esteira de caixas com balança',visual:'expedicao',capacidade:'12 caixas/min',op:'-',fabricante:'Dalla',modelo:'EC-12',rx:.91,ry:.78},
    {id:'INJ-07',nome:'Moinho central 01',setor:'injecao',status:'livre',ordem:'-',produto:'Reprocesso interno',prog:0,tipo:'Moinho granulador',visual:'rotativa',capacidade:'250 kg/h',op:'-',fabricante:'Seibt',modelo:'MG-250',observacao:'Granulação de aparas para reaproveitamento controlado.',rx:.40,ry:.54},
  ],
  'ARL-SBC-2M8QR':[
    {id:'USI-04',nome:'Furadeira radial 01',setor:'injecao',status:'operando',ordem:'MP-1110',produto:'Eixo ET-11',prog:54,tipo:'Furadeira radial',visual:'rotativa',rx:.10,ry:.43,capacidade:'Ø 50 mm',op:'Marcelo D.',fabricante:'Kone',modelo:'FR-50',observacao:'Furação seriada com dispositivo pneumático.'},
    {id:'SOL-03',nome:'Célula de solda TIG',setor:'acabamento',status:'operando',ordem:'MP-1111',produto:'Suporte L-40',prog:61,tipo:'Solda TIG robotizada',visual:'solda',rx:.55,ry:.36,capacidade:'1.200 mm',op:'Tatiane M.',fabricante:'Fronius',modelo:'TPSi 320',observacao:'Parâmetros qualificados por desenho rev. 04.'},
    {id:'PIN-03',nome:'Lavadora de peças 01',setor:'montagem',status:'setup',ordem:'MP-1112',produto:'Flange DN80',prog:0,tipo:'Lavadora industrial',visual:'rotativa',rx:.55,ry:.82,capacidade:'900 kg/ciclo',op:'Sandra K.',fabricante:'Tecwash',modelo:'TW-900',observacao:'Preparação de lote antes da pintura.'},
    {id:'EXP-02',nome:'Esteira de roletes 02',setor:'expedicao',status:'operando',ordem:'MP-1113',produto:'Lote de peças F-80',prog:78,tipo:'Esteira de roletes',visual:'expedicao',rx:.85,ry:.25,capacidade:'1.500 kg',op:'Gilson P.',fabricante:'RollerTech',modelo:'RT-6M',observacao:'Conferência de embalagem e etiqueta de lote.'},
    {id:'USI-05',nome:'Centro de usinagem 05',setor:'injecao',status:'operando',ordem:'MP-1114',produto:'Pino guia 12 mm',prog:28,tipo:'Centro CNC vertical 3 eixos',visual:'usinagem',capacidade:'600 × 400 mm',op:'Rodrigo A.',fabricante:'Romi',modelo:'D 600',observacao:'Ferramenta revisada no início do turno.',rx:.31,ry:.62},
    {id:'SOL-04',nome:'Estação de solda MIG 03',setor:'acabamento',status:'setup',ordem:'MP-1115',produto:'Base estrutural SB-24',prog:0,tipo:'Solda MIG/MAG',visual:'solda',capacidade:'350 A',op:'Fábio N.',fabricante:'Lincoln Electric',modelo:'Power MIG 350',observacao:'Troca de gabarito e inspeção da primeira peça.',rx:.66,ry:.36},
    {id:'PIN-04',nome:'Cabine de preparação 02',setor:'montagem',status:'livre',ordem:'-',produto:'-',prog:0,tipo:'Cabine de preparação de superfície',visual:'pintura',capacidade:'2.000 × 1.200 mm',op:'-',fabricante:'Weg',modelo:'Cab-P2',rx:.66,ry:.82},
    {id:'EXP-03',nome:'Balança de paletes 01',setor:'expedicao',status:'livre',ordem:'-',produto:'-',prog:0,tipo:'Balança de piso industrial',visual:'expedicao',capacidade:'2.000 kg',op:'-',fabricante:'Toledo',modelo:'2098',rx:.86,ry:.74},
    {id:'USI-06',nome:'Serra de fita automática 01',setor:'injecao',status:'livre',ordem:'-',produto:'Corte de barras',prog:0,tipo:'Serra de fita industrial',visual:'corte',capacidade:'Ø 320 mm',op:'-',fabricante:'Kasto',modelo:'win A 3.3',observacao:'Abastece as células de usinagem com material cortado.',rx:.32,ry:.82},
    {id:'USI-07',nome:'Centro CNC horizontal 01',setor:'injecao',status:'operando',ordem:'MP-1116',produto:'Flange industrial F-80',prog:63,tipo:'Centro CNC horizontal 4 eixos',visual:'usinagem',capacidade:'800 × 630 mm',op:'Marcos A.',fabricante:'Mazak',modelo:'HCN-5000',observacao:'Célula de usinagem para séries de maior volume.'},
    {id:'USI-08',nome:'Torno CNC 03',setor:'injecao',status:'operando',ordem:'MP-1117',produto:'Eixo de transmissão',prog:47,tipo:'Torno CNC com alimentador',visual:'rotativa',capacidade:'Ø 280 × 850 mm',op:'João P.',fabricante:'Romi',modelo:'GL 280',observacao:'Linha de eixos com alimentador de barras.'},
    {id:'USI-09',nome:'Bancada de metrologia 01',setor:'injecao',status:'setup',ordem:'MP-1118',produto:'Pino guia 12 mm',prog:0,tipo:'Bancada de inspeção dimensional',visual:'usinagem',capacidade:'1.000 mm',op:'Camila S.',fabricante:'Mitutoyo',modelo:'Crysta-Apex',observacao:'Liberação de primeira peça da célula CNC.'},
    {id:'SOL-05',nome:'Corte a plasma CNC 01',setor:'acabamento',status:'operando',ordem:'MP-1119',produto:'Chapa estrutural SB-24',prog:71,tipo:'Mesa de corte a plasma',visual:'corte',capacidade:'3.000 × 1.500 mm',op:'Leandro R.',fabricante:'Hypertherm',modelo:'XPR300',observacao:'Corte de chapas programado por nesting.'},
    {id:'SOL-06',nome:'Célula robotizada MIG 02',setor:'acabamento',status:'operando',ordem:'MP-1120',produto:'Suporte estrutural',prog:39,tipo:'Robô de solda MIG/MAG',visual:'solda',capacidade:'1.600 mm',op:'Márcia T.',fabricante:'ABB',modelo:'IRB 2600',observacao:'Solda repetitiva com posicionador de duas estações.'},
    {id:'SOL-07',nome:'Bancada de montagem soldada',setor:'acabamento',status:'livre',ordem:'-',produto:'Conjuntos especiais',prog:0,tipo:'Bancada com gabarito modular',visual:'solda',capacidade:'2.000 mm',op:'-',fabricante:'AriLine',modelo:'BM-20',observacao:'Montagem e ponteamento de conjuntos especiais.'},
    {id:'PIN-05',nome:'Jateadora automática 01',setor:'montagem',status:'operando',ordem:'MP-1121',produto:'Flange DN80',prog:58,tipo:'Jateadora de granalha',visual:'rotativa',capacidade:'800 kg/h',op:'Roberto M.',fabricante:'CMV',modelo:'TG-800',observacao:'Preparação de superfície antes da pintura.'},
    {id:'PIN-06',nome:'Cabine de pintura pó 02',setor:'montagem',status:'operando',ordem:'MP-1122',produto:'Base estrutural',prog:66,tipo:'Cabine eletrostática',visual:'pintura',capacidade:'24 peças/h',op:'Fernanda L.',fabricante:'Wagner',modelo:'Sprint Air',observacao:'Aplicação de tinta epóxi com recuperação de pó.'},
    {id:'PIN-07',nome:'Estufa de cura 01',setor:'montagem',status:'operando',ordem:'MP-1123',produto:'Lote pintado',prog:81,tipo:'Estufa contínua de cura',visual:'pintura',capacidade:'32 peças/h',op:'Diego C.',fabricante:'Weg',modelo:'EC-32',observacao:'Ciclo de cura monitorado por temperatura.'},
    {id:'PIN-08',nome:'Posto de inspeção final',setor:'montagem',status:'livre',ordem:'-',produto:'Controle de qualidade',prog:0,tipo:'Bancada de inspeção visual',visual:'usinagem',capacidade:'40 peças/h',op:'-',fabricante:'AriLine',modelo:'QI-40',observacao:'Inspeção de acabamento antes da expedição.'},
    {id:'EXP-04',nome:'Envolvedora de paletes 01',setor:'expedicao',status:'operando',ordem:'MP-1124',produto:'Paletes F-80',prog:74,tipo:'Envolvedora semiautomática',visual:'expedicao',capacidade:'20 paletes/h',op:'Paulo V.',fabricante:'Robopac',modelo:'Masterplat',observacao:'Embalagem final com filme e etiqueta de rastreio.'},
    {id:'EXP-05',nome:'Doca de carregamento 02',setor:'expedicao',status:'livre',ordem:'-',produto:'Aguardando coleta',prog:0,tipo:'Doca niveladora',visual:'expedicao',capacidade:'8 t',op:'-',fabricante:'Hormann',modelo:'DL-8',observacao:'Área de consolidação para transporte rodoviário.'},
    {id:'EXP-06',nome:'Leitor de expedição 01',setor:'expedicao',status:'operando',ordem:'MP-1125',produto:'Pedido industrial',prog:92,tipo:'Pórtico de leitura RFID',visual:'expedicao',capacidade:'60 paletes/h',op:'Lúcio F.',fabricante:'Zebra',modelo:'FX9600',observacao:'Conferência automática de palete e romaneio.'},
  ],
  'ARL-MAUA-5P1XZ':[
    {id:'MIS-03',nome:'Tacho de preparo 01',setor:'injecao',status:'operando',ordem:'AF-0397',produto:'Mix Granola Premium',prog:43,tipo:'Tacho encamisado 600 L',visual:'rotativa',rx:.10,ry:.48,capacidade:'600 L',op:'Beatriz C.',fabricante:'Incalfer',modelo:'TC-600',observacao:'Mistura de ingredientes conforme receita rev. 06.'},
    {id:'ENV-04',nome:'Seladora de potes 02',setor:'acabamento',status:'setup',ordem:'AF-0398',produto:'Molho de tomate 500 g',prog:0,tipo:'Seladora automática',visual:'rotativa',rx:.42,ry:.49,capacidade:'4.000 potes/h',op:'Denis O.',fabricante:'Cetro',modelo:'SC-4000',observacao:'Ajuste de temperatura para novo filme de vedação.'},
    {id:'ROT-03',nome:'Inspeção de rótulos 01',setor:'montagem',status:'operando',ordem:'AF-0399',produto:'Iogurte natural 1 kg',prog:69,tipo:'Inspecionadora de embalagens',visual:'rotativa',rx:.70,ry:.48,capacidade:'5.000 embalagens/h',op:'Priscila V.',fabricante:'Omron',modelo:'FH-3050',observacao:'Leitura de lote, validade e alinhamento do rótulo.'},
    {id:'EXP-02',nome:'Paletizadora sanitária 01',setor:'expedicao',status:'operando',ordem:'AF-0400',produto:'Pedidos refrigerados',prog:58,tipo:'Paletizadora',visual:'expedicao',rx:.90,ry:.25,capacidade:'32 caixas/min',op:'Wagner L.',fabricante:'Sotemapack',modelo:'Pallet-Food',observacao:'Área refrigerada mantida entre 2 °C e 5 °C.'},
    {id:'MIS-04',nome:'Misturador de líquidos 01',setor:'injecao',status:'operando',ordem:'AF-0401',produto:'Suco de uva 1 L',prog:32,tipo:'Misturador sanitário 1.200 L',visual:'rotativa',capacidade:'1.200 L',op:'Camila R.',fabricante:'Inoxpa',modelo:'ME-1200',observacao:'CIP concluído antes da preparação do lote.',rx:.21,ry:.30},
    {id:'ENV-05',nome:'Envasadora cartonada 01',setor:'acabamento',status:'operando',ordem:'AF-0402',produto:'Leite UHT 1 L',prog:77,tipo:'Envasadora asséptica',visual:'rotativa',capacidade:'6.000 embalagens/h',op:'Thiago M.',fabricante:'Tetra Pak',modelo:'A3 Flex',observacao:'Controle de temperatura e volume ativo.',rx:.52,ry:.65},
    {id:'ROT-04',nome:'Rotuladora de caixas 01',setor:'montagem',status:'setup',ordem:'AF-0403',produto:'Caixa mista refrigerada',prog:0,tipo:'Rotuladora automática',visual:'rotativa',capacidade:'4.500 caixas/h',op:'Priscila V.',fabricante:'Videojet',modelo:'Print & Apply',observacao:'Troca de etiqueta para novo destino.',rx:.68,ry:.83},
    {id:'EXP-03',nome:'Túnel de resfriamento 02',setor:'expedicao',status:'livre',ordem:'-',produto:'-',prog:0,tipo:'Túnel de resfriamento',visual:'expedicao',capacidade:'1.800 caixas/h',op:'-',fabricante:'Refrisat',modelo:'TR-18',rx:.90,ry:.76},
    {id:'MIS-05',nome:'Peneira vibratória 01',setor:'injecao',status:'livre',ordem:'-',produto:'Pré-processo de ingredientes',prog:0,tipo:'Peneira sanitária vibratória',visual:'rotativa',capacidade:'900 kg/h',op:'-',fabricante:'Vibramax',modelo:'SV-900',observacao:'Separação e inspeção inicial de ingredientes secos.',rx:.18,ry:.78},
  ],
  'ARL-PAP-6N4QZ':[
    {id:'IMP-03',nome:'Impressora digital 01',setor:'injecao',status:'operando',ordem:'PN-6212',produto:'Cartucho farmacêutico 40 g',prog:61,tipo:'Impressora digital industrial',visual:'impressao',rx:.16,ry:.47,capacidade:'4.200 folhas/h',op:'Rafael G.',fabricante:'HP Indigo',modelo:'7K',observacao:'Arquivo de impressão aprovado na revisão 03.'},
    {id:'COR-03',nome:'Guilhotina industrial 01',setor:'acabamento',status:'operando',ordem:'PN-6213',produto:'Berço papel cartão',prog:46,tipo:'Guilhotina automática',visual:'corte',rx:.46,ry:.47,capacidade:'1.300 cortes/h',op:'Elisa R.',fabricante:'Polar',modelo:'N 115',observacao:'Esquadro e faca conferidos no início do turno.'},
    {id:'ACA-03',nome:'Dobradeira de caixas 01',setor:'montagem',status:'setup',ordem:'PN-6214',produto:'Caixa kraft 32 × 24',prog:0,tipo:'Dobradeira de embalagens',visual:'rotativa',rx:.74,ry:.47,capacidade:'3.600 caixas/h',op:'Caio M.',fabricante:'Bobst',modelo:'Expertfold 80',observacao:'Preparação de faca e ajuste de vinco.'},
    {id:'EXP-02',nome:'Paletizadora de fardos 01',setor:'expedicao',status:'operando',ordem:'PN-6215',produto:'Fardos de papel cartão',prog:81,tipo:'Paletizadora',visual:'expedicao',rx:.92,ry:.75,capacidade:'24 fardos/min',op:'Patrícia S.',fabricante:'Mosca',modelo:'RO-M Fusion',observacao:'Fardos identificados por ordem e gramatura.'},
    {id:'IMP-04',nome:'Impressora flexográfica 03',setor:'injecao',status:'operando',ordem:'PN-6216',produto:'Sacola delivery M',prog:38,tipo:'Flexográfica 6 cores',visual:'impressao',capacidade:'160 m/min',op:'Juliana P.',fabricante:'Flexotecnica',modelo:'FX-6',observacao:'Controle de viscosidade e registro de cor ativo.',rx:.10,ry:.82},
    {id:'COR-04',nome:'Onduladeira de papelão 01',setor:'acabamento',status:'setup',ordem:'PN-6217',produto:'Caixa dupla onda 60 × 40',prog:0,tipo:'Onduladeira modular',visual:'rotativa',capacidade:'180 m/min',op:'Marcos L.',fabricante:'BHS',modelo:'Value Line',observacao:'Ajuste de gramatura e temperatura do adesivo.',rx:.40,ry:.82},
    {id:'ACA-04',nome:'Coladeira de caixas 02',setor:'montagem',status:'operando',ordem:'PN-6218',produto:'Caixa kraft 32 × 24',prog:72,tipo:'Coladeira automática',visual:'rotativa',capacidade:'9.000 caixas/h',op:'Caio M.',fabricante:'Jagenberg',modelo:'Diana Easy',observacao:'Viscosidade da cola verificada por lote.',rx:.76,ry:.82},
    {id:'EXP-03',nome:'Esteira de inspeção final 01',setor:'expedicao',status:'livre',ordem:'-',produto:'-',prog:0,tipo:'Esteira de roletes com leitor',visual:'expedicao',capacidade:'18 paletes/h',op:'-',fabricante:'Interroll',modelo:'Flow-18',rx:.92,ry:.20},
    {id:'IMP-05',nome:'Rebobinadeira 01',setor:'injecao',status:'livre',ordem:'-',produto:'Ajuste de bobina',prog:0,tipo:'Rebobinadeira automática',visual:'rotativa',capacidade:'140 m/min',op:'-',fabricante:'Atlas',modelo:'CW800',observacao:'Preparação de bobinas para impressão e acabamento.',rx:.24,ry:.47},
    {id:'IMP-06',nome:'Mesa de preparação de tinta',setor:'injecao',status:'operando',ordem:'PN-6219',produto:'Tinta flexográfica azul',prog:52,tipo:'Dosadora de tinta',visual:'rotativa',capacidade:'180 kg/h',op:'Lucas F.',fabricante:'GSE',modelo:'Colorsat',observacao:'Dosagem e controle de viscosidade da tinta de impressão.'},
    {id:'IMP-07',nome:'Tratador corona 01',setor:'injecao',status:'operando',ordem:'PN-6220',produto:'Filme laminado',prog:68,tipo:'Tratamento de superfície',visual:'rotativa',capacidade:'150 m/min',op:'Renata P.',fabricante:'Vetaphone',modelo:'VE1A',observacao:'Preparação de substrato para aderência de tinta.'},
    {id:'IMP-08',nome:'Inspeção de impressão 01',setor:'injecao',status:'setup',ordem:'PN-6221',produto:'Cartucho farmacêutico',prog:0,tipo:'Câmera de inspeção',visual:'usinagem',capacidade:'8.000 folhas/h',op:'Eduardo V.',fabricante:'BST',modelo:'iPQ Center',observacao:'Ajuste de referência de cor e registro.'},
    {id:'COR-05',nome:'Corte e vinco plano 02',setor:'acabamento',status:'operando',ordem:'PN-6222',produto:'Caixa display',prog:57,tipo:'Corte e vinco automático',visual:'corte',capacidade:'5.500 folhas/h',op:'Joana M.',fabricante:'Bobst',modelo:'Novacut 106',observacao:'Corte de embalagens com faca de produção.'},
    {id:'COR-06',nome:'Separadora de aparas 01',setor:'acabamento',status:'livre',ordem:'-',produto:'Reciclagem interna',prog:0,tipo:'Esteira separadora',visual:'rotativa',capacidade:'600 kg/h',op:'-',fabricante:'AriLine',modelo:'SA-600',observacao:'Separação de aparas para retorno controlado.'},
    {id:'ACA-05',nome:'Aplicadora de verniz 01',setor:'montagem',status:'operando',ordem:'PN-6223',produto:'Cartucho premium',prog:64,tipo:'Verniz base água',visual:'rotativa',capacidade:'6.000 folhas/h',op:'Bianca R.',fabricante:'Steinemann',modelo:'Colibri',observacao:'Aplicação de verniz para proteção e acabamento.'},
    {id:'ACA-06',nome:'Mesa de controle final',setor:'montagem',status:'operando',ordem:'PN-6224',produto:'Caixa kraft',prog:79,tipo:'Inspeção de qualidade',visual:'usinagem',capacidade:'4.000 un/h',op:'Carlos H.',fabricante:'AriLine',modelo:'CQ-04',observacao:'Conferência de colagem, impressão e dimensional.'},
    {id:'EXP-04',nome:'Formadora de paletes 01',setor:'expedicao',status:'operando',ordem:'PN-6225',produto:'Fardos de caixas',prog:71,tipo:'Paletizadora automática',visual:'expedicao',capacidade:'22 paletes/h',op:'Paulo S.',fabricante:'Robopac',modelo:'Helix 4',observacao:'Formação de paletes por rota de expedição.'},
    {id:'EXP-05',nome:'Doca de carregamento 02',setor:'expedicao',status:'livre',ordem:'-',produto:'Aguardando coleta',prog:0,tipo:'Doca niveladora',visual:'expedicao',capacidade:'8 t',op:'-',fabricante:'Hormann',modelo:'DL-8',observacao:'Consolidação de carga para transporte rodoviário.'},
  ],
  'ARL-QUI-4H7VX':[
    {id:'PES-02',nome:'Dosadora de líquidos 01',setor:'injecao',status:'operando',ordem:'QS-4111',produto:'Aditivo Flex Q',prog:73,tipo:'Dosadora volumétrica',visual:'rotativa',rx:.12,ry:.76,capacidade:'1.000 L/h',op:'Larissa F.',fabricante:'Prominent',modelo:'DULCO',observacao:'Vazão e calibração conferidas antes da batelada.'},
    {id:'TAN-03',nome:'Tanque misturador R-06',setor:'acabamento',status:'operando',ordem:'QS-4112',produto:'Resina base AQ-40',prog:51,tipo:'Tanque misturador',visual:'rotativa',rx:.45,ry:.48,capacidade:'2.000 L',op:'Diego M.',fabricante:'Inoxil',modelo:'TQ-2000',observacao:'Agitação e temperatura registradas por etapa.'},
    {id:'ENV-02',nome:'Envasadora de bombonas 01',setor:'montagem',status:'setup',ordem:'QS-4113',produto:'Selante industrial',prog:0,tipo:'Envasadora química',visual:'rotativa',rx:.70,ry:.48,capacidade:'240 bombonas/h',op:'Renato P.',fabricante:'Packo',modelo:'EQ-20',observacao:'Troca de bico e conferência de vedação.'},
    {id:'EXP-02',nome:'Estação de carregamento 02',setor:'expedicao',status:'operando',ordem:'QS-4114',produto:'Lote de aditivo Flex Q',prog:64,tipo:'Bomba de carregamento',visual:'rotativa',rx:.92,ry:.78,capacidade:'4.000 L/h',op:'Fábio L.',fabricante:'Wilden',modelo:'P8',observacao:'Mangueira aterrada e checklist de compatibilidade concluído.'},
    {id:'PES-03',nome:'Balança de precisão 03',setor:'injecao',status:'operando',ordem:'QS-4115',produto:'Resina base AQ-40',prog:35,tipo:'Balança industrial com dosagem',visual:'rotativa',capacidade:'1.500 kg',op:'Larissa F.',fabricante:'Toledo',modelo:'9094 Plus',observacao:'Pesagem dupla conferida para matéria-prima crítica.',rx:.11,ry:.22},
    {id:'TAN-04',nome:'Reator encamisado R-08',setor:'acabamento',status:'setup',ordem:'QS-4116',produto:'Primer industrial',prog:0,tipo:'Reator com agitador',visual:'rotativa',capacidade:'3.500 L',op:'Diego M.',fabricante:'Zegla',modelo:'RE-3500',observacao:'Limpeza validada; aguardando liberação de qualidade.',rx:.32,ry:.82},
    {id:'ENV-03',nome:'Cabine de análise 02',setor:'montagem',status:'operando',ordem:'QS-4117',produto:'Selante industrial',prog:88,tipo:'Bancada de ensaio físico-químico',visual:'usinagem',capacidade:'12 amostras/h',op:'Nina R.',fabricante:'Metrohm',modelo:'905 Titrando',observacao:'Viscosidade e pH dentro da faixa da especificação.',rx:.77,ry:.84},
    {id:'EXP-03',nome:'Balança de carregamento 01',setor:'expedicao',status:'livre',ordem:'-',produto:'-',prog:0,tipo:'Balança de piso industrial',visual:'expedicao',capacidade:'3.000 kg',op:'-',fabricante:'Toledo',modelo:'2098',rx:.92,ry:.22},
    {id:'TAN-05',nome:'Tanque pulmão 01',setor:'acabamento',status:'livre',ordem:'-',produto:'Produto intermediário',prog:0,tipo:'Tanque de transferência 1.500 L',visual:'rotativa',capacidade:'1.500 L',op:'-',fabricante:'Inoxil',modelo:'TP-1500',observacao:'Pulmão entre mistura e envase com controle de nível.',rx:.54,ry:.82},
  ],
};
Object.entries(MAQUINAS_DEMO_COMPLEMENTARES).forEach(([token,maquinas])=>{
  if(EMPRESA_DATA[token]){
    maquinas.forEach(maquina=>maquina.demonstracao=true);
    EMPRESA_DATA[token].maquinas.push(...maquinas);
  }
});

/* Mais recursos por setor para deixar o mapa da demonstração mais completo,
   mantendo a mesma leitura visual original dos cartões de máquina. */
const MAQUINAS_DEMO_ADICIONAIS = {
  'ARL-DIAD-7F3K9':[
    {id:'INJ-08',nome:'Injetora 08 · 180 t',setor:'injecao',status:'operando',ordem:'OP-2859',produto:'Tampa de proteção',prog:58,tipo:'Injetora hidráulica 180 t',visual:'rotativa',capacidade:'180 t',op:'Lucas A.',fabricante:'Romi',modelo:'R-180'},
    {id:'ACB-05',nome:'Esteira de acabamento 02',setor:'acabamento',status:'operando',ordem:'OP-2860',produto:'Corpo Válvula A3',prog:41,tipo:'Esteira com inspeção',visual:'rotativa',capacidade:'900 peças/h',op:'Bruna T.',fabricante:'Interroll',modelo:'EA-09'},
    {id:'MON-05',nome:'Posto de montagem 05',setor:'montagem',status:'setup',ordem:'OP-2861',produto:'Conector X7',prog:0,tipo:'Bancada semiautomática',visual:'usinagem',capacidade:'650 peças/h',op:'Ricardo B.',fabricante:'AriLine',modelo:'MS-05'},
    {id:'EXP-04',nome:'Seladora de caixas 01',setor:'expedicao',status:'operando',ordem:'OP-2862',produto:'Pedido consolidado',prog:76,tipo:'Seladora automática',visual:'expedicao',capacidade:'16 caixas/min',op:'Marcos V.',fabricante:'Wexxar',modelo:'WF-20'},
  ],
  'ARL-SBC-2M8QR':[
    {id:'USI-10',nome:'Centro CNC vertical 06',setor:'injecao',status:'operando',ordem:'MP-1126',produto:'Bucha de fixação',prog:54,tipo:'Centro CNC 3 eixos',visual:'usinagem',capacidade:'600 × 500 mm',op:'Rafael S.',fabricante:'Romi',modelo:'D 800'},
    {id:'SOL-08',nome:'Mesa de solda robotizada 03',setor:'acabamento',status:'operando',ordem:'MP-1127',produto:'Estrutura L-40',prog:62,tipo:'Robô de solda MIG',visual:'solda',capacidade:'1.400 mm',op:'Márcia T.',fabricante:'ABB',modelo:'IRB 2600'},
    {id:'PIN-09',nome:'Lavadora industrial 03',setor:'montagem',status:'operando',ordem:'MP-1128',produto:'Flange DN80',prog:35,tipo:'Lavadora por aspersão',visual:'rotativa',capacidade:'800 kg/ciclo',op:'Sandra K.',fabricante:'Tecwash',modelo:'TW-800'},
    {id:'EXP-07',nome:'Conferência de despacho 01',setor:'expedicao',status:'livre',ordem:'-',produto:'Aguardando coleta',prog:0,tipo:'Posto de conferência',visual:'expedicao',capacidade:'45 paletes/h',op:'-',fabricante:'Zebra',modelo:'DS-2278'},
  ],
  'ARL-MAUA-5P1XZ':[
    {id:'MIS-06',nome:'Misturador de pó 02',setor:'injecao',status:'operando',ordem:'AF-0404',produto:'Base para granola',prog:49,tipo:'Misturador sanitário',visual:'rotativa',capacidade:'800 kg',op:'Beatriz C.',fabricante:'Incalfer',modelo:'MP-800'},
    {id:'ENV-06',nome:'Envasadora de sachês 01',setor:'acabamento',status:'operando',ordem:'AF-0405',produto:'Molho de tomate',prog:64,tipo:'Envasadora vertical',visual:'rotativa',capacidade:'5.200 sachês/h',op:'Denis O.',fabricante:'Focke',modelo:'VS-52'},
    {id:'ROT-05',nome:'Detector de metais 01',setor:'montagem',status:'operando',ordem:'AF-0406',produto:'Linha refrigerada',prog:82,tipo:'Detector industrial',visual:'usinagem',capacidade:'4.800 embalagens/h',op:'Priscila V.',fabricante:'Sesotec',modelo:'Rapiscan'},
    {id:'EXP-04',nome:'Separadora de pedidos 01',setor:'expedicao',status:'setup',ordem:'AF-0407',produto:'Pedidos varejo',prog:0,tipo:'Esteira classificadora',visual:'expedicao',capacidade:'36 caixas/min',op:'Wagner L.',fabricante:'Interroll',modelo:'Sort-36'},
  ],
  'ARL-PAP-6N4QZ':[
    {id:'IMP-09',nome:'Impressora flexográfica 04',setor:'injecao',status:'operando',ordem:'PN-6226',produto:'Filme para embalagem',prog:55,tipo:'Flexográfica 8 cores',visual:'impressao',capacidade:'180 m/min',op:'Juliana P.',fabricante:'Flexotecnica',modelo:'FX-8'},
    {id:'COR-07',nome:'Refiladora de bobinas 01',setor:'acabamento',status:'operando',ordem:'PN-6227',produto:'Bobina laminada',prog:46,tipo:'Refiladora automática',visual:'corte',capacidade:'140 m/min',op:'Elisa R.',fabricante:'Atlas',modelo:'CW-1000'},
    {id:'ACA-07',nome:'Montadora de caixas 01',setor:'montagem',status:'operando',ordem:'PN-6228',produto:'Caixa delivery',prog:69,tipo:'Montadora automática',visual:'rotativa',capacidade:'7.500 caixas/h',op:'Caio M.',fabricante:'Bobst',modelo:'Matic-75'},
    {id:'EXP-06',nome:'Leitura de romaneio 01',setor:'expedicao',status:'livre',ordem:'-',produto:'Aguardando separação',prog:0,tipo:'Portal de leitura',visual:'expedicao',capacidade:'55 paletes/h',op:'-',fabricante:'Zebra',modelo:'FX-9600'},
  ],
  'ARL-QUI-4H7VX':[
    {id:'PES-04',nome:'Estação de pesagem 04',setor:'injecao',status:'operando',ordem:'QS-4118',produto:'Catalisador CX-12',prog:44,tipo:'Dosagem gravimétrica',visual:'rotativa',capacidade:'1.200 kg/h',op:'Larissa F.',fabricante:'Toledo',modelo:'DG-1200'},
    {id:'TAN-06',nome:'Tanque de mistura R-10',setor:'acabamento',status:'operando',ordem:'QS-4119',produto:'Selante industrial',prog:67,tipo:'Tanque com agitador',visual:'rotativa',capacidade:'2.500 L',op:'Diego M.',fabricante:'Inoxil',modelo:'TM-2500'},
    {id:'ENV-04',nome:'Rotuladora de bombonas 01',setor:'montagem',status:'operando',ordem:'QS-4120',produto:'Primer industrial',prog:72,tipo:'Rotuladora automática',visual:'rotativa',capacidade:'300 bombonas/h',op:'Renato P.',fabricante:'Videojet',modelo:'LA-300'},
    {id:'EXP-04',nome:'Doca de químicos 03',setor:'expedicao',status:'livre',ordem:'-',produto:'Aguardando carga',prog:0,tipo:'Doca com contenção',visual:'expedicao',capacidade:'6 t',op:'-',fabricante:'Hormann',modelo:'DL-6'},
  ],
};
Object.entries(MAQUINAS_DEMO_ADICIONAIS).forEach(([token,maquinas])=>{
  if(EMPRESA_DATA[token]){
    maquinas.forEach(maquina=>maquina.demonstracao=true);
    EMPRESA_DATA[token].maquinas.push(...maquinas);
  }
});

/* Volume operacional adicional: duas máquinas por setor deixam a separação
   física da planta clara mesmo em telas amplas. */
const MAQUINAS_DEMO_VOLUME = {
  'ARL-DIAD-7F3K9':[
    {id:'INJ-09',nome:'Injetora 09 · 220 t',setor:'injecao',status:'operando',ordem:'OP-2863',produto:'Corpo de válvula',prog:69,tipo:'Injetora hidráulica',visual:'rotativa',capacidade:'220 t',op:'Paulo R.'},
    {id:'INJ-10',nome:'Secador de resina 02',setor:'injecao',status:'operando',ordem:'OP-2864',produto:'ABS preto',prog:52,tipo:'Desumidificador industrial',visual:'rotativa',capacidade:'160 kg/h',op:'Lucas A.'},
    {id:'ACB-06',nome:'Rebarbadora automática 01',setor:'acabamento',status:'operando',ordem:'OP-2865',produto:'Tampa CR-12',prog:63,tipo:'Acabamento de peças',visual:'rotativa',capacidade:'1.200 peças/h',op:'Bruna T.'},
    {id:'ACB-07',nome:'Célula de inspeção 02',setor:'acabamento',status:'livre',ordem:'-',produto:'Controle de qualidade',prog:0,tipo:'Inspeção visual',visual:'usinagem',capacidade:'800 peças/h',op:'-'},
    {id:'MON-06',nome:'Montagem semiautomática 06',setor:'montagem',status:'operando',ordem:'OP-2866',produto:'Kit de conexão',prog:47,tipo:'Célula de montagem',visual:'usinagem',capacidade:'600 peças/h',op:'Ricardo B.'},
    {id:'MON-07',nome:'Teste de estanqueidade 01',setor:'montagem',status:'setup',ordem:'OP-2867',produto:'Válvula A3',prog:0,tipo:'Bancada de teste',visual:'usinagem',capacidade:'450 peças/h',op:'Ana K.'},
    {id:'EXP-05',nome:'Etiquetadora de caixas 01',setor:'expedicao',status:'operando',ordem:'OP-2868',produto:'Lote consolidado',prog:84,tipo:'Aplicadora de etiqueta',visual:'expedicao',capacidade:'22 caixas/min',op:'Marcos V.'},
    {id:'EXP-06',nome:'Doca de coleta 03',setor:'expedicao',status:'livre',ordem:'-',produto:'Aguardando coleta',prog:0,tipo:'Doca niveladora',visual:'expedicao',capacidade:'7 t',op:'-'},
  ],
  'ARL-SBC-2M8QR':[
    {id:'USI-11',nome:'Torno CNC 04',setor:'injecao',status:'operando',ordem:'MP-1129',produto:'Eixo de transmissão',prog:71,tipo:'Torno CNC',visual:'rotativa',capacidade:'Ø 300 mm',op:'João P.'},
    {id:'USI-12',nome:'Retífica plana 01',setor:'injecao',status:'operando',ordem:'MP-1130',produto:'Placa estrutural',prog:43,tipo:'Retífica industrial',visual:'usinagem',capacidade:'800 mm',op:'Rodrigo A.'},
    {id:'SOL-09',nome:'Estação de ponteamento 02',setor:'acabamento',status:'operando',ordem:'MP-1131',produto:'Suporte L-40',prog:56,tipo:'Solda MIG',visual:'solda',capacidade:'1.000 mm',op:'Fábio N.'},
    {id:'SOL-10',nome:'Mesa de corte plasma 02',setor:'acabamento',status:'setup',ordem:'MP-1132',produto:'Chapa estrutural',prog:0,tipo:'Corte plasma CNC',visual:'corte',capacidade:'2.500 × 1.250 mm',op:'Leandro R.'},
    {id:'PIN-10',nome:'Cabine de pintura líquida 01',setor:'montagem',status:'operando',ordem:'MP-1133',produto:'Base estrutural',prog:68,tipo:'Pintura industrial',visual:'pintura',capacidade:'20 peças/h',op:'Fernanda L.'},
    {id:'PIN-11',nome:'Esteira de resfriamento 01',setor:'montagem',status:'operando',ordem:'MP-1134',produto:'Peças pintadas',prog:77,tipo:'Esteira aérea',visual:'rotativa',capacidade:'28 peças/h',op:'Diego C.'},
    {id:'EXP-08',nome:'Paletizadora de peças 02',setor:'expedicao',status:'operando',ordem:'MP-1135',produto:'Lote F-80',prog:61,tipo:'Paletizadora automática',visual:'expedicao',capacidade:'14 paletes/h',op:'Paulo V.'},
    {id:'EXP-09',nome:'Doca de expedição 03',setor:'expedicao',status:'livre',ordem:'-',produto:'Aguardando transporte',prog:0,tipo:'Doca niveladora',visual:'expedicao',capacidade:'8 t',op:'-'},
  ],
  'ARL-MAUA-5P1XZ':[
    {id:'MIS-07',nome:'Peneira sanitária 02',setor:'injecao',status:'operando',ordem:'AF-0408',produto:'Ingredientes secos',prog:61,tipo:'Peneira vibratória',visual:'rotativa',capacidade:'1.000 kg/h',op:'Beatriz C.'},
    {id:'MIS-08',nome:'Dosadora de ingredientes 01',setor:'injecao',status:'operando',ordem:'AF-0409',produto:'Mix de cereais',prog:38,tipo:'Dosagem gravimétrica',visual:'rotativa',capacidade:'700 kg/h',op:'Camila R.'},
    {id:'ENV-07',nome:'Lavadora de frascos 01',setor:'acabamento',status:'operando',ordem:'AF-0410',produto:'Potes 500 g',prog:72,tipo:'Lavadora sanitária',visual:'rotativa',capacidade:'4.500 frascos/h',op:'Denis O.'},
    {id:'ENV-08',nome:'Túnel de pasteurização 01',setor:'acabamento',status:'setup',ordem:'AF-0411',produto:'Bebida pronta',prog:0,tipo:'Pasteurizador contínuo',visual:'rotativa',capacidade:'3.200 L/h',op:'Thiago M.'},
    {id:'ROT-06',nome:'Codificadora de lote 01',setor:'montagem',status:'operando',ordem:'AF-0412',produto:'Iogurte natural',prog:86,tipo:'Impressora de lote',visual:'rotativa',capacidade:'5.000 embalagens/h',op:'Priscila V.'},
    {id:'ROT-07',nome:'Balança verificadora 01',setor:'montagem',status:'operando',ordem:'AF-0413',produto:'Embalagem refrigerada',prog:58,tipo:'Checkweigher',visual:'usinagem',capacidade:'4.000 un/h',op:'Caio M.'},
    {id:'EXP-05',nome:'Esteira refrigerada 03',setor:'expedicao',status:'operando',ordem:'AF-0414',produto:'Pedidos frios',prog:65,tipo:'Esteira de transporte',visual:'expedicao',capacidade:'28 caixas/min',op:'Wagner L.'},
    {id:'EXP-06',nome:'Doca frigorificada 02',setor:'expedicao',status:'livre',ordem:'-',produto:'Aguardando coleta',prog:0,tipo:'Doca refrigerada',visual:'expedicao',capacidade:'6 t',op:'-'},
  ],
  'ARL-PAP-6N4QZ':[
    {id:'IMP-10',nome:'Laminadora térmica 01',setor:'injecao',status:'operando',ordem:'PN-6229',produto:'Filme laminado',prog:62,tipo:'Laminadora industrial',visual:'impressao',capacidade:'130 m/min',op:'Rafael G.'},
    {id:'IMP-11',nome:'Misturador de tinta 02',setor:'injecao',status:'operando',ordem:'PN-6230',produto:'Tinta flexográfica',prog:48,tipo:'Dosadora de tinta',visual:'rotativa',capacidade:'220 kg/h',op:'Lucas F.'},
    {id:'COR-08',nome:'Guilhotina industrial 02',setor:'acabamento',status:'operando',ordem:'PN-6231',produto:'Papel cartão',prog:74,tipo:'Guilhotina automática',visual:'corte',capacidade:'1.500 cortes/h',op:'Elisa R.'},
    {id:'COR-09',nome:'Mesa de separação 01',setor:'acabamento',status:'livre',ordem:'-',produto:'Aparas de papel',prog:0,tipo:'Separação de corte',visual:'corte',capacidade:'700 kg/h',op:'-'},
    {id:'ACA-08',nome:'Coladeira de caixas 03',setor:'montagem',status:'operando',ordem:'PN-6232',produto:'Caixa display',prog:66,tipo:'Coladeira automática',visual:'rotativa',capacidade:'8.500 caixas/h',op:'Caio M.'},
    {id:'ACA-09',nome:'Inspeção de acabamento 02',setor:'montagem',status:'setup',ordem:'PN-6233',produto:'Cartucho premium',prog:0,tipo:'Inspeção óptica',visual:'usinagem',capacidade:'5.000 folhas/h',op:'Bianca R.'},
    {id:'EXP-07',nome:'Envolvedora de fardos 01',setor:'expedicao',status:'operando',ordem:'PN-6234',produto:'Fardos de caixas',prog:79,tipo:'Envolvedora automática',visual:'expedicao',capacidade:'18 paletes/h',op:'Paulo S.'},
    {id:'EXP-08',nome:'Área de carregamento 03',setor:'expedicao',status:'livre',ordem:'-',produto:'Aguardando transporte',prog:0,tipo:'Doca niveladora',visual:'expedicao',capacidade:'8 t',op:'-'},
  ],
  'ARL-QUI-4H7VX':[
    {id:'PES-05',nome:'Peneira de matéria-prima 01',setor:'injecao',status:'operando',ordem:'QS-4121',produto:'Resina acrílica',prog:53,tipo:'Peneira industrial',visual:'rotativa',capacidade:'900 kg/h',op:'Larissa F.'},
    {id:'PES-06',nome:'Estação de dosagem 06',setor:'injecao',status:'operando',ordem:'QS-4122',produto:'Aditivo Flex Q',prog:46,tipo:'Dosagem volumétrica',visual:'rotativa',capacidade:'1.100 L/h',op:'Fábio L.'},
    {id:'TAN-07',nome:'Reator encamisado R-11',setor:'acabamento',status:'operando',ordem:'QS-4123',produto:'Resina AQ-45',prog:64,tipo:'Reator com agitador',visual:'rotativa',capacidade:'3.000 L',op:'Diego M.'},
    {id:'TAN-08',nome:'Tanque pulmão 02',setor:'acabamento',status:'livre',ordem:'-',produto:'Produto intermediário',prog:0,tipo:'Tanque de transferência',visual:'rotativa',capacidade:'1.800 L',op:'-'},
    {id:'ENV-05',nome:'Tampadora de bombonas 01',setor:'montagem',status:'operando',ordem:'QS-4124',produto:'Selante industrial',prog:81,tipo:'Tampadora automática',visual:'rotativa',capacidade:'260 bombonas/h',op:'Renato P.'},
    {id:'ENV-06',nome:'Laboratório de processo 03',setor:'montagem',status:'operando',ordem:'QS-4125',produto:'Primer industrial',prog:59,tipo:'Bancada de análise',visual:'usinagem',capacidade:'16 amostras/h',op:'Nina R.'},
    {id:'EXP-05',nome:'Linha de carregamento 03',setor:'expedicao',status:'operando',ordem:'QS-4126',produto:'Lote de resina',prog:70,tipo:'Bomba de transferência',visual:'expedicao',capacidade:'4.200 L/h',op:'Fábio L.'},
    {id:'EXP-06',nome:'Doca com contenção 04',setor:'expedicao',status:'livre',ordem:'-',produto:'Aguardando carga',prog:0,tipo:'Doca de químicos',visual:'expedicao',capacidade:'6 t',op:'-'},
  ],
};
Object.entries(MAQUINAS_DEMO_VOLUME).forEach(([token,maquinas])=>{
  if(EMPRESA_DATA[token]){
    maquinas.forEach(maquina=>maquina.demonstracao=true);
    EMPRESA_DATA[token].maquinas.push(...maquinas);
  }
});

/* dados ativos — preenchidos em mostrarApp() conforme o token */
let MAQUINAS = [];
let ORDENS   = [];
let ESTOQUE  = [];
let APONTAMENTOS = [];
let EXPEDICOES = [];
let TURNOS_ENCERRADOS = [];

const STATUS_COR  = {operando:'#1FAE72',setup:'#C99A1A',parada:'#C03030',livre:'#5A8070'};
const STATUS_TEXTO_MAPA = {operando:'--map-operating-text',setup:'--map-setup-text',parada:'--map-stopped-text'};

/* ── LAYOUTS DE PLANTA POR EMPRESA ─────────────────────────────────────────
   Cada token tem seu próprio mapa de setores (áreas + cores + labels)
   e posições fixas de máquinas. Empresas sem token mapeado usam auto-layout.
   ─────────────────────────────────────────────────────────────────────────── */
const EMPRESA_LAYOUTS = {

  /* Plastik Diadema — Plástico e Borracha
     Layout: grande área de Injeção à esq, Acabamento e Montagem à dir, Expedição canto */
  'ARL-DIAD-7F3K9': {
    setores: [
      {id:'injecao',   label:'INJEÇÃO',    cor:'#3B8FEA', rx:0.03,ry:0.05,rw:0.44,rh:0.60},
      {id:'acabamento',label:'ACABAMENTO', cor:'#1FAE72', rx:0.51,ry:0.05,rw:0.30,rh:0.38},
      {id:'montagem',  label:'MONTAGEM',   cor:'#C99A1A', rx:0.51,ry:0.47,rw:0.30,rh:0.46},
      {id:'expedicao', label:'EXPEDIÇÃO',  cor:'#7B52C4', rx:0.85,ry:0.05,rw:0.12,rh:0.88},
    ],
    posicoes: {
      'INJ-01':{rx:0.08,ry:0.18},'INJ-02':{rx:0.26,ry:0.18},
      'INJ-03':{rx:0.08,ry:0.52},'INJ-04':{rx:0.26,ry:0.52},
      'ACB-01':{rx:0.60,ry:0.18},'ACB-02':{rx:0.72,ry:0.18},
      'MON-01':{rx:0.60,ry:0.60},'MON-02':{rx:0.60,ry:0.80},
      'EXP-01':{rx:0.91,ry:0.55},
    },
  },

  /* MetalParts S. Bernardo — Metal-mecânica
     Layout horizontal: Usinagem (maior, esq), Solda (centro-topo),
     Pintura (centro-baixo), Expedição (direita, estreita) */
  'ARL-SBC-2M8QR': {
    setores: [
      {id:'injecao',   label:'USINAGEM',   cor:'#3B8FEA', rx:0.03,ry:0.05,rw:0.35,rh:0.88},
      {id:'acabamento',label:'SOLDA',      cor:'#1FAE72', rx:0.42,ry:0.05,rw:0.28,rh:0.42},
      {id:'montagem',  label:'PINTURA',    cor:'#E07B39', rx:0.42,ry:0.52,rw:0.28,rh:0.41},
      {id:'expedicao', label:'EXPEDIÇÃO',  cor:'#7B52C4', rx:0.74,ry:0.05,rw:0.23,rh:0.88},
    ],
    posicoes: {
      'USI-01':{rx:0.10,ry:0.22},'USI-02':{rx:0.25,ry:0.22},
      'USI-03':{rx:0.17,ry:0.62},
      'SOL-01':{rx:0.50,ry:0.18},'SOL-02':{rx:0.62,ry:0.18},
      'PIN-01':{rx:0.50,ry:0.65},'PIN-02':{rx:0.62,ry:0.65},
      'EXP-01':{rx:0.86,ry:0.50},
    },
  },

  /* AlimFlex Mauá — Alimentos e Bebidas
     Layout em linha de processo: Mistura (topo-esq), Envase (centro, maior),
     Rotulagem (centro-dir), Expedição/Frio (dir) */
  'ARL-MAUA-5P1XZ': {
    setores: [
      {id:'injecao',   label:'MISTURA',    cor:'#C99A1A', rx:0.03,ry:0.05,rw:0.20,rh:0.88},
      {id:'acabamento',label:'ENVASE',     cor:'#1FAE72', rx:0.27,ry:0.05,rw:0.30,rh:0.88},
      {id:'montagem',  label:'ROTULAGEM',  cor:'#3B8FEA', rx:0.61,ry:0.05,rw:0.18,rh:0.88},
      {id:'expedicao', label:'CÂMARA FRIA',cor:'#7B52C4', rx:0.83,ry:0.05,rw:0.14,rh:0.88},
    ],
    posicoes: {
      'MIS-01':{rx:0.10,ry:0.30},'MIS-02':{rx:0.10,ry:0.65},
      'ENV-01':{rx:0.33,ry:0.25},'ENV-02':{rx:0.45,ry:0.25},'ENV-03':{rx:0.39,ry:0.65},
      'ROT-01':{rx:0.68,ry:0.30},'ROT-02':{rx:0.68,ry:0.65},
      'EXP-01':{rx:0.90,ry:0.50},
    },
  },

  'ARL-PAP-6N4QZ': {
    setores: [
      {id:'injecao',label:'IMPRESSÃO',cor:'#9A78C4',rx:0.03,ry:0.05,rw:0.26,rh:0.88},
      {id:'acabamento',label:'CORTE E VINCO',cor:'#3B8FEA',rx:0.33,ry:0.05,rw:0.26,rh:0.88},
      {id:'montagem',label:'ACABAMENTO',cor:'#C97943',rx:0.63,ry:0.05,rw:0.20,rh:0.88},
      {id:'expedicao',label:'EXPEDIÇÃO',cor:'#1FAE72',rx:0.87,ry:0.05,rw:0.10,rh:0.88},
    ],
    posicoes: {
      'IMP-01':{rx:0.10,ry:0.28},'IMP-02':{rx:0.20,ry:0.65},
      'COR-01':{rx:0.40,ry:0.28},'COR-02':{rx:0.51,ry:0.65},
      'ACA-01':{rx:0.70,ry:0.28},'ACA-02':{rx:0.76,ry:0.65},
      'EXP-01':{rx:0.92,ry:0.50},
    },
  },

  'ARL-QUI-4H7VX': {
    setores: [
      {id:'injecao',label:'PESAGEM',cor:'#6AA9D3',rx:0.03,ry:0.05,rw:0.18,rh:0.88},
      {id:'acabamento',label:'TANQUES',cor:'#3B8FEA',rx:0.25,ry:0.05,rw:0.32,rh:0.88},
      {id:'montagem',label:'ENVASE E LAB',cor:'#7B52C4',rx:0.61,ry:0.05,rw:0.22,rh:0.88},
      {id:'expedicao',label:'EXPEDIÇÃO',cor:'#1FAE72',rx:0.87,ry:0.05,rw:0.10,rh:0.88},
    ],
    posicoes: {
      'PES-01':{rx:0.11,ry:0.50},'TAN-01':{rx:0.35,ry:0.28},'TAN-02':{rx:0.48,ry:0.66},
      'ENV-01':{rx:0.69,ry:0.28},'LAB-01':{rx:0.77,ry:0.66},'EXP-01':{rx:0.92,ry:0.50},
    },
  },
};

/* Layout genérico para empresas novas sem mapeamento */
const LAYOUT_GENERICO = {
  setores: [
    {id:'injecao',   label:'SETOR A', cor:'#3B8FEA', rx:0.03,ry:0.05,rw:0.44,rh:0.88},
    {id:'acabamento',label:'SETOR B', cor:'#1FAE72', rx:0.51,ry:0.05,rw:0.44,rh:0.42},
    {id:'montagem',  label:'SETOR C', cor:'#C99A1A', rx:0.51,ry:0.52,rw:0.26,rh:0.41},
    {id:'expedicao', label:'SETOR D', cor:'#7B52C4', rx:0.81,ry:0.52,rw:0.14,rh:0.41},
  ],
  posicoes: {},
};

/* Retorna o layout ativo baseado no token da empresa atual */
const EXPANSAO_MODULO_X = 0.085;
const EXPANSAO_MODULO_Y = 0.11;
function getLayoutAtivo(){
  const base = EMPRESA_LAYOUTS[empresaDemoKey || empresaToken] || LAYOUT_GENERICO;
  const setoresBase=EMPRESA_LAYOUTS[empresaDemoKey || empresaToken] ? base.setores :
    base.setores.map((area,index)=>({...area,label:SETORES_POR_SEGMENTO[getTipoSegmento()][index]}));
  const expansoes = LAYOUT_PLANTA?.expansoes || {};
  let worldW = 1, worldH = 1;
  for(const area of base.setores){
    const extra = expansoes[area.id] || {};
    worldW += Math.max(0, Number(extra.largura) || 0) * EXPANSAO_MODULO_X;
    worldH += Math.max(0, Number(extra.profundidade) || 0) * EXPANSAO_MODULO_Y;
  }
  const deslocarPonto = (rx, ry, setorProprio)=>{
    let x=rx, y=ry;
    for(const setor of base.setores){
      if(setor.id===setorProprio) continue;
      const extra=expansoes[setor.id] || {};
      const dx=Math.max(0,Number(extra.largura)||0)*EXPANSAO_MODULO_X;
      const dy=Math.max(0,Number(extra.profundidade)||0)*EXPANSAO_MODULO_Y;
      if(dx && rx >= setor.rx+setor.rw-0.001) x+=dx;
      if(dy && ry >= setor.ry+setor.rh-0.001) y+=dy;
    }
    return {rx:x,ry:y};
  };
  const setores=setoresBase.map(area=>{
    const extra=expansoes[area.id] || {};
    const deslocado=deslocarPonto(area.rx,area.ry,area.id);
    const largura=Math.max(0,Number(extra.largura)||0)*EXPANSAO_MODULO_X;
    const profundidade=Math.max(0,Number(extra.profundidade)||0)*EXPANSAO_MODULO_Y;
    return {...area,rx:deslocado.rx,ry:deslocado.ry,rw:area.rw+largura,rh:area.rh+profundidade,
      expansao:{rx:deslocado.rx,ry:deslocado.ry,rw:area.rw,rh:area.rh,largura,profundidade,
        modulosLargura:Number(extra.largura)||0,modulosProfundidade:Number(extra.profundidade)||0}};
  });
  const posicoes={};
  for(const [id,pos] of Object.entries(base.posicoes || {})){
    const setor=base.setores.find(area=>pos.rx>=area.rx && pos.rx<=area.rx+area.rw && pos.ry>=area.ry && pos.ry<=area.ry+area.rh);
    posicoes[id]=deslocarPonto(pos.rx,pos.ry,setor?.id);
  }
  return {setores,posicoes,worldW,worldH};
}

function getSetorArea(setor){
  return getLayoutAtivo().setores.find(a=>a.id===setor) || getLayoutAtivo().setores[0];
}

/* ── SIDEBAR DINÂMICA ────────────────────────────────────────────────────── */
function renderSidebar(){
  const container = document.getElementById('setorFilter');
  if(!container) return;

  const layout = getLayoutAtivo();
  const setoresPresentes = layout.setores.filter(s =>
    MAQUINAS.some(m => m.setor === s.id)
  );

  /* empresa sem dados ainda → mostra placeholder */
  if(MAQUINAS.length === 0){
    container.innerHTML = `<div style="padding:10px 12px;font-size:11px;color:var(--text3)">Nenhum setor cadastrado</div>`;
    return;
  }

  const chips = [
    /* chip "Todos" sempre primeiro */
    `<div class="setor-chip active" data-setor="all" onclick="filterSetor('all',this)">
      <div class="setor-dot" style="background:var(--accent)"></div>
      <span class="setor-label">Todos</span>
      <span class="setor-count">${MAQUINAS.length}</span>
    </div>`,
    /* um chip por setor que tem ao menos 1 máquina */
    ...setoresPresentes.map(s => {
      const count = MAQUINAS.filter(m => m.setor === s.id).length;
      return `<div class="setor-chip" data-setor="${s.id}" onclick="filterSetor('${s.id}',this)">
        <div class="setor-dot" style="background:${s.cor}"></div>
        <span class="setor-label">${s.label.charAt(0) + s.label.slice(1).toLowerCase()}</span>
        <span class="setor-count">${count}</span>
      </div>`;
    }),
  ];

  container.innerHTML = chips.join('');
  /* reaplica filtro ativo se ainda existir, senão volta pra 'all' */
  const chipAtivo = container.querySelector(`[data-setor="${filtroSetor}"]`);
  if(chipAtivo){
    container.querySelectorAll('.setor-chip').forEach(c=>c.classList.remove('active'));
    chipAtivo.classList.add('active');
  } else {
    filtroSetor = 'all';
    container.querySelector('[data-setor="all"]')?.classList.add('active');
  }
}

/* SETOR_CORES dinâmico — lido do layout ativo */
function getSetorCor(setor){
  const s = getLayoutAtivo().setores.find(a=>a.id===setor);
  return s?.cor || '#3B8FEA';
}

function montarPosicoesMaquinas(layout, maquinas=MAQUINAS, larguraMapa=mapW, alturaMapa=mapH){
  const posicoes=new Map();
  const sx=larguraMapa/layout.worldW, sy=alturaMapa/layout.worldH;
  if(!sx || !sy) return posicoes;
  const setorDe=maquina=>layout.setores.find(area=>area.id===(maquina.setor || 'injecao')) || layout.setores[0];
  const grupos=layout.setores.map(area=>({area, maquinas:maquinas.filter(m=>setorDe(m)===area)}));
  // All cards share one scale. Reserve the sector title and the exit/corridor label.
  let escala=1;
  for(const {area,maquinas} of grupos){
    if(!maquinas.length) continue;
    const w=Math.max(1,area.rw*sx-12), h=Math.max(1,area.rh*sy-38);
    let ajuste=0;
    for(let colunas=1;colunas<=maquinas.length;colunas++){
      ajuste=Math.max(ajuste,Math.min(w/(colunas*102),h/(Math.ceil(maquinas.length/colunas)*62)));
    }
    escala=Math.min(escala,ajuste);
  }
  const largura=94*escala, altura=54*escala;
  for(const {area,maquinas} of grupos){
    if(!maquinas.length) continue;
    const x=area.rx*sx+6, y=area.ry*sy+21;
    const w=Math.max(1,area.rw*sx-12), h=Math.max(1,area.rh*sy-38);
    const cols=Math.min(maquinas.length,Math.max(1,Math.floor(w/(102*escala)+1e-8)));
    const rows=Math.ceil(maquinas.length/cols);
    const encaixadas=[];
    const livres=[];
    const livre=(px,py)=>encaixadas.every(p=>Math.abs(p.x-px)>=100*escala || Math.abs(p.y-py)>=60*escala);
    const adicionar=(m,px,py)=>{
      posicoes.set(m.id,{rx:px/sx,ry:py/sy,escala});
      encaixadas.push({x:px,y:py});
    };
    const ordenadas=[...maquinas].sort((a,b)=>a.id.localeCompare(b.id,undefined,{numeric:true}));
    for(const m of ordenadas){
      const salva=m.posicaoManual || machineDrag?.maquina===m ? (m.rx==null || m.ry==null ? null :
        transformarPosicaoMaquina(m,Number(m.rx),Number(m.ry),layout)) : null;
      const px=salva?.rx*sx, py=salva?.ry*sy;
      if(px>=x+largura/2 && px<=x+w-largura/2 && py>=y+altura/2 && py<=y+h-altura/2 && livre(px,py)){
        adicionar(m,px,py);
      }else livres.push(m);
    }
    const vagas=[];
    for(let linha=0;linha<rows;linha++){
      for(let coluna=0;coluna<cols;coluna++){
        vagas.push({x:x+w*(coluna+.5)/cols,y:y+h*(linha+.5)/rows});
      }
    }
    vagas.sort((a,b)=>Number(livre(b.x,b.y))-Number(livre(a.x,a.y)));
    if(vagas.filter(v=>livre(v.x,v.y)).length<livres.length){
      encaixadas.length=0;
      livres.splice(0,livres.length,...ordenadas);
      for(const m of ordenadas) posicoes.delete(m.id);
    }
    livres.forEach((m,i)=>adicionar(m,vagas[i].x,vagas[i].y));
  }
  return posicoes;
}

function positionToPlantBase(rx,ry,sectorId){
  const base=EMPRESA_LAYOUTS[empresaDemoKey || empresaToken]||LAYOUT_GENERICO;
  let x=rx,y=ry;
  for(const area of base.setores){
    if(area.id===sectorId) continue;
    const extra=LAYOUT_PLANTA?.expansoes?.[area.id]||{};
    if(Number(extra.largura)>0&&x>=area.rx+area.rw-.001)x-=Number(extra.largura)*EXPANSAO_MODULO_X;
    if(Number(extra.profundidade)>0&&y>=area.ry+area.rh-.001)y-=Number(extra.profundidade)*EXPANSAO_MODULO_Y;
  }
  return {rx:x,ry:y};
}
function transformarPosicaoMaquina(maquina,rx,ry,layout){
  const base=EMPRESA_LAYOUTS[empresaDemoKey || empresaToken]||LAYOUT_GENERICO;
  const setor=base.setores.find(area=>area.id===(maquina.setor||'injecao'));
  let x=rx,y=ry;
  for(const area of base.setores){
    if(area.id===setor?.id) continue;
    const extra=LAYOUT_PLANTA?.expansoes?.[area.id]||{};
    if(Number(extra.largura)>0&&rx>=area.rx+area.rw-.001)x+=Number(extra.largura)*EXPANSAO_MODULO_X;
    if(Number(extra.profundidade)>0&&ry>=area.ry+area.rh-.001)y+=Number(extra.profundidade)*EXPANSAO_MODULO_Y;
  }
  return {rx:x,ry:y};
}

/* ── STATE ── */
let currentUser  = null;
let currentUserName = '-';
let empresaData  = null;
let empresaToken = null;
let empresaDemoKey = null;
let firebaseSalvarOP = null;
let firebaseEncerrarTurno = null;
let firebaseIniciarProducao = null;
let firebaseSalvarMaquinaPlanta = null;
let firebaseAtualizarPosicaoMaquina = null;
let firebaseAtualizarCadastroMaquina = null;
let firebaseRemoverMaquinaPlanta = null;
let firebaseSalvarExpansaoPlanta = null;
let firebaseSalvarPowerBiUrl = null;
let firebaseRemoverPowerBiUrl = null;
let LAYOUT_PLANTA = {expansoes:{}};
let firebaseSalvarApontamento = null;
let firebaseSalvarChecklistOperador = null;
let firebaseEncerrarOP = null;
let firebaseSalvarSolicitacaoCompra = null;
let firebaseSalvarProcessoLote = null;
let firebaseAtualizarProcessoLote = null;
let firebaseSalvarProcessoControles = null;
let firebaseSalvarExpedicao = null;
let firebaseAtualizarStatusExpedicao = null;
let firebaseRegistrarConferenciaExpedicao = null;
let firebaseCriarUsuarioEmpresa = null;
let firebaseRemoverUsuarioEmpresa = null;
let firebaseEditarUsuarioEmpresa = null;
let USUARIOS_EMPRESA = [];
let AUDITORIA_USUARIOS = [];
let ASSINATURA_EMPRESA = null;
let userCargo = null;
let userPodeGerir = false;
let userPodeApontar = false;
let mapScale     = 1;
let mapOffsetX   = 0;
let mapOffsetY   = 0;
let mapDragging  = false;
let mapDrawScheduled = false;
let mapDragStartX = 0;
let mapDragStartY = 0;
let mapDragOffsetX = 0;
let mapDragOffsetY = 0;
let machineDrag = null;
let ignorarProximoCliqueMaquina = false;
let filtroSetor  = 'all';
let ordensFiltro = 'todos';
let estoqueFiltro = 'todos';
let expedicaoFiltro = 'todos';
let materialDetalheAtual = null;
let expedicaoConferenciaAtual = null;
let expedicaoRomaneioAtual = null;
let ctx, mapW, mapH;

/* ── THEME ── */
const html = document.documentElement;
const themeBtn  = document.getElementById('themeBtn');
const themeIcon = document.getElementById('themeIcon');

function applyTheme(t){
  html.setAttribute('data-theme', t);
  localStorage.setItem('ari-theme', t);
  themeIcon.className = t === 'dark' ? 'ph ph-sun' : 'ph ph-moon';
  if(ctx) drawMapa();
}

const savedTheme = localStorage.getItem('ari-theme') || 'dark';
applyTheme(savedTheme);

themeBtn.addEventListener('click', ()=>{
  applyTheme(html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
});

/* ── CLOCK ── */
function tick(){
  const now = new Date();
  document.getElementById('reloj').textContent =
    now.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit',second:'2-digit'});
}
setInterval(tick,1000); tick();

/* ── NAV ── */
function showView(v, el){
  if(v === 'usuarios' && !podeAdministrarUsuarios()) return;
  document.querySelectorAll('.nav-item').forEach(i=>i.classList.remove('active'));
  el?.classList.add('active');
  document.querySelectorAll('.view').forEach(d=>d.classList.remove('active'));
  const target = document.getElementById('view-'+v);
  if(target) target.classList.add('active');
  if(v==='mapa') setTimeout(()=>{ initCanvas(); drawMapa(); },30);
  if(v==='usuarios') renderUsuarios();
  if(v==='expedicao') renderExpedicao();
  if(v==='processos') renderProcessosSegmento();
}

/* ── PAINÉIS DE PROCESSO POR INDÚSTRIA ──
   Os registros desta primeira versão ficam no navegador para demonstração.
   A integração de lotes e controles ao Firebase/servidor é uma etapa futura. */
const PROCESSOS_SEGMENTO = {
  plastico: {
    nome:'Plástico e Borracha', resumo:'Injeção, transformação e acabamento com controle de ciclo, refugo e matéria-prima.',
    metricas:[['Ciclo médio','42 s','meta 40 s','ph-timer'],['Refugo do turno','2,4%','limite 3,0%','ph-recycle'],['Resina disponível','4,98 t','1 material em atenção','ph-package'],['Lotes aguardando inspeção','3','2 liberados hoje','ph-magnifying-glass']],
    etapas:['Preparação da resina','Injeção / extrusão','Acabamento','Inspeção final','Embalagem'],
    controles:[['Receita e secagem da resina','Umidade e mistura de pigmento'],['Parâmetros de máquina','Temperatura, pressão e tempo de ciclo'],['Qualidade dimensional','Amostragem por cavidade e lote'],['Refugo e retrabalho','Separação por material e motivo']],
    lotes:[['LT-PL-2847','Corpo Válvula A3 · OP-2847','1.250 kg','Injeção',64],['LT-PL-2849','Tampa CR-12 · OP-2849','840 kg','Acabamento',82],['LT-PL-2851','Conector X7 · OP-2851','320 kg','Preparação da resina',18],['LT-PL-2853','Perfil de vedação PVC · OP-2853','1.480 kg','Extrusão',66],['LT-PL-2857','Kit válvula · OP-2857','4.600 un','Inspeção final',83]]
  },
  metalmecanica: {
    nome:'Metal-mecânica', resumo:'Usinagem, conformação e montagem com acompanhamento de ordens, tolerâncias e inspeção dimensional.',
    metricas:[['Ordens em produção','5','3 centros de usinagem ativos','ph-gear-six'],['Peças aprovadas','98,6%','meta 98,0%','ph-check-circle'],['Setup médio','26 min','meta abaixo de 30 min','ph-wrench'],['Inspeções pendentes','2','prioridade para liberação','ph-ruler']],
    etapas:['Corte e preparação','Usinagem','Conformação / soldagem','Inspeção dimensional','Montagem e expedição'],
    controles:[['Matéria-prima e desenho','Rastreabilidade do material e revisão do projeto'],['Setup de máquina','Ferramentas, fixação e parâmetros de corte'],['Tolerâncias dimensionais','Medição crítica conforme plano de inspeção'],['Acabamento e liberação','Rebarba, tratamento e aprovação final']],
    lotes:[['LT-MT-1732','Flange industrial F-80 · OP-1732','480 un','Usinagem',68],['LT-MT-1735','Suporte estrutural SB-24 · OP-1735','220 un','Inspeção dimensional',88],['LT-MT-1738','Eixo de transmissão ET-11 · OP-1738','90 un','Corte e preparação',22],['LT-MT-1110','Eixo ET-11 · MP-1110','150 un','Furação',54],['LT-MT-1114','Pino guia 12 mm · MP-1114','500 un','Usinagem CNC',28]]
  },
  papel: {
    nome:'Papel e Embalagem', resumo:'Conversão, impressão e acabamento acompanhados com controle de bobina, arte e qualidade final.',
    metricas:[['Ordens em produção','6','4 linhas ativas','ph-files'],['Aproveitamento','98,7%','meta acima de 98%','ph-chart-line-up'],['Bobinas em uso','9','2 materiais em atenção','ph-roll'],['Liberações pendentes','3','revisar acabamento','ph-eye']],
    etapas:['Separação de bobina','Impressão','Corte e vinco','Acabamento','Expedição'],
    controles:[['Bobina e gramatura','Lote, fornecedor e especificação do papel'],['Arte de impressão','Arquivo e revisão aprovados'],['Corte e acabamento','Formato, vinco, cola e qualidade visual'],['Liberação do lote','Quantidade, paletização e inspeção final']],
    lotes:[['LT-PA-6204','Caixa Kraft 32 × 24 · OP-6204','12.400 un','Impressão',74],['LT-PA-6208','Sacola Delivery M · OP-6208','8.000 un','Acabamento',86],['LT-PA-6210','Berço Papel Cartão · OP-6210','6.500 un','Separação de bobina',18],['LT-PA-6212','Cartucho farmacêutico 40 g · PN-6212','8.400 un','Impressão digital',61],['LT-PA-6218','Caixa kraft 32 × 24 · PN-6218','12.400 un','Colagem',72]]
  },
  quimica: {
    nome:'Química e Farmacêutica', resumo:'Fabricação por batelada com fórmula, pesagem, processo, análise e liberação rastreáveis.',
    metricas:[['Bateladas em processo','6','2 aguardando análise','ph-flask'],['Aprovação na 1ª análise','96,8%','meta 95%','ph-check-circle'],['Matéria-prima bloqueada','2 itens','quarentena ativa','ph-lock-key'],['Validade próxima','4 lotes','janela de 30 dias','ph-calendar-dots']],
    etapas:['Separação e pesagem','Preparação do tanque','Reação / mistura','Análise laboratorial','Liberação e envase'],
    controles:[['Fórmula e versão','Dosagem por ingrediente e revisão'],['Pesagem de insumos','Lote, validade e dupla conferência'],['Parâmetros da batelada','Tempo, temperatura e pH'],['Laudo e liberação','Amostra vinculada à ordem e ao lote']],
    lotes:[['BT-QU-4108','Resina base AQ-40 · OP-4108','2.400 kg','Reação / mistura',58],['BT-QU-4109','Aditivo Flex Q · OP-4109','860 kg','Análise laboratorial',91],['BT-QU-4110','Selante industrial · OP-4110','1.200 kg','Separação e pesagem',12],['BT-QU-4112','Resina base AQ-40 · QS-4112','2.400 kg','Mistura R-06',51],['BT-QU-4117','Selante industrial · QS-4117','1.200 kg','Análise final',88]]
  },
  alimentos: {
    nome:'Alimentos e Bebidas', resumo:'Receitas, validade, higiene e cadeia fria conectadas à produção e à rastreabilidade do lote.',
    metricas:[['Lotes em produção','7','3 linhas ativas','ph-cooking-pot'],['Conformidade de qualidade','98,2%','meta 98%','ph-seal-check'],['Itens com validade próxima','4','revisar programação FIFO','ph-hourglass-medium'],['Temperatura monitorada','4,2 °C','câmara fria · dentro da faixa','ph-thermometer']],
    etapas:['Recebimento e seleção','Preparo da receita','Processamento térmico','Envase e rotulagem','Câmara fria / expedição'],
    controles:[['Receita e alergênicos','Versão, ingredientes e segregação'],['Higienização de linha','Checklist pré-operação e CIP'],['Pontos críticos do processo','Tempo, temperatura e amostras'],['Validade e cadeia fria','FIFO, lote e temperatura de câmara']],
    lotes:[['LT-AL-0391','Mix Granola Premium · OP-0391','4.800 kg','Preparo da receita',55],['LT-AL-0392','Iogurte Natural 1 kg · OP-0392','18.000 un','Envase e rotulagem',80],['LT-AL-0395','Molho de Tomate 500 g · OP-0395','12.000 un','Recebimento e seleção',0],['LT-AL-0397','Mix Granola Premium · AF-0397','5.600 kg','Tacho de preparo',43],['LT-AL-0402','Leite UHT 1 L · AF-0402','14.400 un','Envase asséptico',77]]
  }
};
const PROCESSO_ETAPA_STATUS = ['Planejado','Em produção','Aguardando qualidade','Liberado','Bloqueado'];
const CORES_SEGMENTO = {
  plastico:{principal:'#58A78E',apoio:'#78BDA7'},
  metalmecanica:{principal:'#C97943',apoio:'#DE9569'},
  alimentos:{principal:'#C99A1A',apoio:'#E4BD4C'},
  papel:{principal:'#9A78C4',apoio:'#B798E1'},
  quimica:{principal:'#6AA9D3',apoio:'#8CC8E8'}
};
function getTipoSegmento(){
  const setor=String(empresaData?.setor || '').toLocaleLowerCase('pt-BR').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  if(setor.includes('metal') || setor.includes('mecan')) return 'metalmecanica';
  if(setor.includes('papel') || setor.includes('embalag')) return 'papel';
  if(setor.includes('quim') || setor.includes('farmac')) return 'quimica';
  if(setor.includes('aliment') || setor.includes('bebid')) return 'alimentos';
  if(setor.includes('plast') || setor.includes('borrach')) return 'plastico';
  if(empresaToken==='ARL-DIAD-7F3K9') return 'plastico';
  if(empresaToken==='ARL-SBC-2M8QR') return 'metalmecanica';
  if(empresaToken==='ARL-PAP-6N4QZ') return 'papel';
  if(empresaToken==='ARL-MAUA-5P1XZ') return 'alimentos';
  if(empresaToken==='ARL-QUI-4H7VX') return 'quimica';
  return 'plastico';
}
function chaveProcesso(){ return `ari-processos-v1-${empresaToken || 'demo'}`; }
let REGISTROS_PROCESSO_REMOTOS = null;
function carregarRegistrosProcesso(){
  if(REGISTROS_PROCESSO_REMOTOS) return REGISTROS_PROCESSO_REMOTOS;
  try { const val=JSON.parse(localStorage.getItem(chaveProcesso()) || '{}'); return {lotes:Array.isArray(val.lotes)?val.lotes:[],controles:Array.isArray(val.controles)?val.controles:[]}; }
  catch(_){ return {lotes:[],controles:[]}; }
}
function salvarRegistrosProcesso(dados){ try { localStorage.setItem(chaveProcesso(),JSON.stringify(dados)); return true; } catch(_){ return false; } }
function renderProcessosSegmento(){
  const tipo=getTipoSegmento(), cfg=PROCESSOS_SEGMENTO[tipo], registros=carregarRegistrosProcesso();
  const processosView=document.getElementById('view-processos');
  if(processosView) processosView.style.setProperty('--process-accent',CORES_SEGMENTO[tipo]?.principal || CORES_SEGMENTO.plastico.principal);
  const novoLoteBtn=document.getElementById('novoLoteBtn');
  if(novoLoteBtn) novoLoteBtn.hidden=Boolean(firebaseSalvarProcessoLote && !userPodeGerir);
  document.getElementById('processos-title').textContent=cfg.nome;
  document.getElementById('processos-sub').textContent=empresaData?.nome ? `${empresaData.nome} · produção e qualidade` : 'Visão demonstrativa · produção e qualidade';
  document.getElementById('processos-hero').innerHTML=`<div class="processos-hero-copy"><span class="processos-eyebrow">Execução industrial</span><h2>${escapeHtml(cfg.nome)}</h2><p>${escapeHtml(cfg.resumo)}</p></div><div class="processos-hero-mark"><i class="ph ${tipo==='quimica'?'ph-flask':tipo==='alimentos'?'ph-cooking-pot':tipo==='metalmecanica'?'ph-gear-six':tipo==='papel'?'ph-files':'ph-drop-half-bottom'}"></i><span>OP <b>${ORDENS.filter(o=>o.status!=='concluido').length || '—'}</b></span><span>LINHAS <b>${MAQUINAS.length || '—'}</b></span></div>`;
  document.getElementById('processos-kpis').innerHTML=cfg.metricas.map(k=>`<article class="processos-kpi"><div class="processos-kpi-top"><span>${escapeHtml(k[0])}</span><i class="ph ${k[3]}"></i></div><strong>${escapeHtml(k[1])}</strong><small>${escapeHtml(k[2])}</small></article>`).join('');
  document.getElementById('processos-flow').innerHTML=cfg.etapas.map((etapa,i)=>`<div class="process-step"><span class="process-step-no">0${i+1}</span><span class="process-step-dot"></span><div><b>${escapeHtml(etapa)}</b><small>${i===0?'entrada do processo':i===cfg.etapas.length-1?'saída e rastreio':'operação e apontamento'}</small></div></div>`).join('');
  const concluidos=new Set(registros.controles);
  const podeMarcarControle=!(firebaseSalvarProcessoControles || firebaseSalvarProcessoLote) || userPodeApontar || userPodeGerir;
  document.getElementById('processos-controls').innerHTML=cfg.controles.map((c,i)=>`<button class="process-control ${concluidos.has(i)?'done':''}" type="button" data-process-control="${i}" aria-pressed="${concluidos.has(i)}" ${podeMarcarControle?'':'disabled title="Apenas operador, supervisor ou gestor pode atualizar controles."'}><span class="process-control-check"><i class="ph ${concluidos.has(i)?'ph-check':'ph-plus'}"></i></span><span><b>${escapeHtml(c[0])}</b><small>${escapeHtml(c[1])}</small></span><i class="ph ph-arrow-up-right process-control-arrow"></i></button>`).join('');
  const lotes=[...registros.lotes,...cfg.lotes.map((l,i)=>({codigo:l[0],produto:l[1],quantidade:l[2],etapa:l[3],progresso:l[4],demonstracao:true,ordem:i}))];
  document.getElementById('lotes-count').textContent=`${lotes.length} ${lotes.length===1?'lote':'lotes'}`;
  document.getElementById('lotes-list').innerHTML=lotes.map((l,i)=>`<article class="lote-row"><div class="lote-identity"><span class="lote-code">${escapeHtml(l.codigo)}</span><b>${escapeHtml(l.produto)}</b><small>${escapeHtml(l.quantidade)} · ${l.demonstracao?'exemplo do segmento':l.responsavel?`resp. ${escapeHtml(l.responsavel)}`:'cadastro'}</small></div><div class="lote-stage"><span>Etapa atual</span><b>${escapeHtml(l.etapa)}</b></div><div class="lote-progress"><div><span>Progresso</span><b>${Number(l.progresso)||0}%</b></div><div class="prog-track"><div class="prog-fill" style="width:${Math.max(0,Math.min(100,Number(l.progresso)||0))}%"></div></div></div><label class="lote-status"><span>Status</span><select data-lote-status="${i}" ${(l.demonstracao || (firebaseAtualizarProcessoLote && !userPodeGerir))?'disabled':''}>${PROCESSO_ETAPA_STATUS.map(s=>`<option ${s===l.status?'selected':''}>${s}</option>`).join('')}</select></label></article>`).join('');
  document.querySelectorAll('[data-process-control]').forEach(btn=>btn.addEventListener('click',async()=>{
    if((firebaseSalvarProcessoControles || firebaseSalvarProcessoLote) && !(userPodeApontar || userPodeGerir)) return;
    const current=carregarRegistrosProcesso(), id=Number(btn.dataset.processControl); current.controles=current.controles.includes(id)?current.controles.filter(x=>x!==id):[...current.controles,id];
    try { if(firebaseSalvarProcessoControles) await firebaseSalvarProcessoControles(current.controles); else salvarRegistrosProcesso(current); REGISTROS_PROCESSO_REMOTOS={...current}; renderProcessosSegmento(); }
    catch(err){ alert(err.message || 'Não foi possível atualizar o controle.'); }
  }));
  document.querySelectorAll('[data-lote-status]').forEach(select=>select.addEventListener('change',async()=>{
    const current=carregarRegistrosProcesso(), idx=Number(select.dataset.loteStatus), lote={...current.lotes[idx],status:select.value};
    try { if(firebaseAtualizarProcessoLote) await firebaseAtualizarProcessoLote(lote); else { current.lotes[idx]=lote; salvarRegistrosProcesso(current); } REGISTROS_PROCESSO_REMOTOS={...current,lotes:current.lotes.map((l,i)=>i===idx?lote:l)}; renderProcessosSegmento(); }
    catch(err){ alert(err.message || 'Não foi possível atualizar o lote.'); }
  }));
}
function abrirLoteModal(){
  const cfg=PROCESSOS_SEGMENTO[getTipoSegmento()], form=document.getElementById('loteForm');
  document.getElementById('loteModalTitle').textContent=`Novo lote · ${cfg.nome}`;
  document.getElementById('loteStatus').innerHTML=PROCESSO_ETAPA_STATUS.map((s,i)=>`<option value="${s}">${escapeHtml(cfg.etapas[Math.min(i,cfg.etapas.length-1)])} · ${s}</option>`).join('');
  document.getElementById('loteCodigo').value=''; document.getElementById('loteProduto').value=''; document.getElementById('loteQuantidade').value=''; document.getElementById('loteResponsavel').value=''; document.getElementById('loteFormMsg').textContent='';
  document.getElementById('loteModal').classList.add('active'); document.getElementById('loteModal').setAttribute('aria-hidden','false');
}
function fecharLoteModal(){ document.getElementById('loteModal').classList.remove('active'); document.getElementById('loteModal').setAttribute('aria-hidden','true'); }
document.getElementById('novoLoteBtn')?.addEventListener('click',abrirLoteModal);
document.getElementById('fecharLoteModal')?.addEventListener('click',fecharLoteModal);
document.getElementById('cancelarLote')?.addEventListener('click',fecharLoteModal);
document.getElementById('loteModal')?.addEventListener('click',e=>{ if(e.target.id==='loteModal') fecharLoteModal(); });
document.getElementById('loteForm')?.addEventListener('submit',e=>{
  e.preventDefault(); const dados=carregarRegistrosProcesso(), codigo=document.getElementById('loteCodigo').value.trim();
  if([...dados.lotes].some(l=>l.codigo.toLocaleLowerCase('pt-BR')===codigo.toLocaleLowerCase('pt-BR'))){ document.getElementById('loteFormMsg').textContent='Já existe um lote com este código.'; document.getElementById('loteFormMsg').className='form-msg error'; return; }
  const etapaStatus=document.getElementById('loteStatus').value, cfg=PROCESSOS_SEGMENTO[getTipoSegmento()];
  dados.lotes.unshift({codigo,produto:document.getElementById('loteProduto').value.trim(),quantidade:document.getElementById('loteQuantidade').value.trim(),responsavel:document.getElementById('loteResponsavel').value.trim(),etapa:cfg.etapas[PROCESSO_ETAPA_STATUS.indexOf(etapaStatus)] || etapaStatus,status:etapaStatus,progresso:0});
  const novoLote=dados.lotes[0];
  (async()=>{
    try {
      if(firebaseSalvarProcessoLote) await firebaseSalvarProcessoLote(novoLote);
      else if(!salvarRegistrosProcesso(dados)) throw new Error('Não foi possível salvar neste navegador.');
      if(REGISTROS_PROCESSO_REMOTOS && !REGISTROS_PROCESSO_REMOTOS.lotes.some(l=>l.codigo===novoLote.codigo)) REGISTROS_PROCESSO_REMOTOS={...REGISTROS_PROCESSO_REMOTOS,lotes:[novoLote,...REGISTROS_PROCESSO_REMOTOS.lotes]};
      fecharLoteModal(); renderProcessosSegmento();
    } catch(err){ const msg=document.getElementById('loteFormMsg'); msg.textContent=err.message || 'Não foi possível salvar o lote.'; msg.className='form-msg error'; }
  })();
});

/* ── SETOR FILTER ── */
function filterSetor(s, el){
  filtroSetor = s;
  document.querySelectorAll('.setor-chip').forEach(c=>c.classList.remove('active'));
  el.classList.add('active');
  if(ctx) drawMapa();
}

/* ── CANVAS MAP ── */
function initCanvas(){
  const canvas = document.getElementById('plantaCanvas');
  const wrap   = canvas.parentElement;
  mapW = wrap.clientWidth;
  mapH = wrap.clientHeight;
  canvas.width  = mapW * devicePixelRatio;
  canvas.height = mapH * devicePixelRatio;
  canvas.style.width  = mapW+'px';
  canvas.style.height = mapH+'px';
  ctx = canvas.getContext('2d');
  ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);

  canvas.oncontextmenu = e=>e.preventDefault();
  canvas.onmousedown = onMapMouseDown;
  canvas.onmousemove = onMapMouseMove;
  canvas.onmouseup = onMapMouseUp;
  canvas.onwheel = onMapWheel;
  canvas.onclick = onMapClick;
  canvas.onmouseleave = ()=>{ document.getElementById('tooltip').style.display='none'; };
  window.onmouseup = onMapMouseUp;
}

function corTextoStatusMapa(status, estilos = getComputedStyle(document.documentElement)){
  return estilos.getPropertyValue(STATUS_TEXTO_MAPA[status] || '--text2').trim();
}

function drawMapa(){
  if(!ctx) return;
  ctx.clearRect(0,0,mapW,mapH);

  const plantaSemMaquinas=MAQUINAS.length===0;

  ctx.save();
  ctx.translate(mapOffsetX,mapOffsetY);
  ctx.translate(mapW/2,mapH/2);
  ctx.scale(mapScale,mapScale);
  ctx.translate(-mapW/2,-mapH/2);

  const estilos     = getComputedStyle(document.documentElement);
  const textPrimary = estilos.getPropertyValue('--text').trim();
  const textMuted   = estilos.getPropertyValue('--text2').trim();
  const textSubtle  = estilos.getPropertyValue('--text3').trim();
  const cardBg      = estilos.getPropertyValue('--card-bg').trim();
  const layout      = getLayoutAtivo();

  /* setor areas */
  layout.setores.forEach(a=>{
    const dim = filtroSetor!=='all' && a.id!==filtroSetor;
    const cor = a.cor;
    const sx=mapW/layout.worldW, sy=mapH/layout.worldH;
    const x=a.rx*sx, y=a.ry*sy, w=a.rw*sx, h=a.rh*sy;

    ctx.globalAlpha = dim ? 0.15 : 1;
    ctx.fillStyle = cor+'12';
    ctx.fillRect(x,y,w,h);
    ctx.strokeStyle = cor+'30';
    ctx.lineWidth = 1;
    ctx.strokeRect(x,y,w,h);

    if(a.label){
      ctx.font = '700 9px "Barlow",system-ui';
      ctx.fillStyle = textMuted;
      ctx.fillText(a.label, x+8, y+14);
    }
    if(a.expansao&&(a.expansao.largura||a.expansao.profundidade)){
      const base=a.expansao,bx=base.rx*sx,by=base.ry*sy,bw=base.rw*sx,bh=base.rh*sy;
      ctx.save();ctx.globalAlpha=dim?.22:.88;ctx.strokeStyle=cor+'AA';ctx.lineWidth=1.5;ctx.setLineDash([5,4]);
      if(base.largura){ctx.beginPath();ctx.moveTo(bx+bw,by);ctx.lineTo(bx+bw,by+h);ctx.stroke();}
      if(base.profundidade){ctx.beginPath();ctx.moveTo(bx,by+bh);ctx.lineTo(bx+w,by+bh);ctx.stroke();}
      ctx.setLineDash([]);ctx.fillStyle=textMuted;ctx.font='700 9px "Barlow",system-ui';ctx.fillText('EXPANSÃO +'+(base.modulosLargura+base.modulosProfundidade)+' MÓD.',x+8,y+h-8);ctx.restore();
    }
    ctx.globalAlpha = 1;
  });

  /* corredores: dão leitura de fluxo e separam as linhas de máquinas no chão de fábrica */
  layout.setores.forEach(a=>{
    const dim=filtroSetor!=='all' && a.id!==filtroSetor;
    const sx=mapW/layout.worldW, sy=mapH/layout.worldH;
    const x=a.rx*sx, y=a.ry*sy, w=a.rw*sx, h=a.rh*sy;
    const horizontal=w>=h;
    ctx.save();
    ctx.globalAlpha=dim ? .08 : .32;
    ctx.strokeStyle=a.cor;
    ctx.lineWidth=1;
    ctx.setLineDash([8,7]);
    ctx.beginPath();
    if(horizontal){ctx.moveTo(x+14,y+h/2);ctx.lineTo(x+w-14,y+h/2);}
    else {ctx.moveTo(x+w/2,y+22);ctx.lineTo(x+w/2,y+h-14);}
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha=dim ? .15 : 1;
    ctx.fillStyle=textSubtle;
    ctx.font='700 7px "Barlow",system-ui';
    ctx.textAlign='right';
    ctx.fillText('CORREDOR',x+w-8,y+h-8);
    ctx.restore();
  });

  if(plantaSemMaquinas){
    ctx.save();ctx.fillStyle=textMuted;ctx.textAlign='center';
    ctx.font='700 13px "Barlow",system-ui';ctx.fillText('Planta pronta para receber máquinas',mapW/2,mapH/2-8);
    ctx.font='400 11px "Barlow",system-ui';ctx.fillText('Adicione equipamentos compatíveis com o segmento desta empresa.',mapW/2,mapH/2+14);
    ctx.restore();
  }

  const posicoes=montarPosicoesMaquinas(layout);
  /* machines */
  MAQUINAS.forEach(m=>{
    const pos = posicoes.get(m.id);
    if(!pos) return;
    const dim = filtroSetor!=='all' && m.setor!==filtroSetor;
    ctx.globalAlpha = dim ? 0.12 : 1;

    const x=pos.rx*mapW/layout.worldW, y=pos.ry*mapH/layout.worldH;
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(pos.escala,pos.escala);
    ctx.translate(-x,-y);
    const bw=94, bh=54;
    const cor = STATUS_COR[m.status] || '#444';

    /* card shadow */
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.fillRect(x-bw/2+2, y-bh/2+2, bw, bh);

    /* card bg */
    ctx.fillStyle = cardBg;
    ctx.fillRect(x-bw/2, y-bh/2, bw, bh);

    /* accent left border */
    ctx.fillStyle = cor;
    ctx.fillRect(x-bw/2, y-bh/2, 3, bh);

    /* card border */
    ctx.strokeStyle = cor+'50';
    ctx.lineWidth = 1;
    ctx.strokeRect(x-bw/2, y-bh/2, bw, bh);

    /* status dot top right */
    ctx.fillStyle = cor;
    ctx.beginPath();
    ctx.arc(x+bw/2-8, y-bh/2+8, 3.5, 0, Math.PI*2);
    ctx.fill();

    /* machine id */
    ctx.font = '800 10px "Barlow Condensed","Barlow",system-ui';
    ctx.textAlign = 'center';
    ctx.fillStyle = textPrimary;
    ctx.fillText(m.id, x, y-13);

    /* product truncated */
    ctx.font = '400 9px "Barlow",system-ui';
    ctx.fillStyle = textMuted;
    const pt = m.produto.length>16 ? m.produto.slice(0,15)+'…' : m.produto;
    ctx.fillText((m.produto && m.produto!=='-') ? pt : String(m.tipo||m.nome||'').slice(0,16), x, y+1);

    /* progress bar */
    if(m.status==='operando' && m.prog>0){
      const bx=x-36, by=y+12, blen=72;
      ctx.fillStyle = cor+'20';
      ctx.fillRect(bx, by, blen, 2.5);
      ctx.fillStyle = cor;
      ctx.fillRect(bx, by, blen*(m.prog/100), 2.5);
      ctx.font='700 8px "Barlow",system-ui';
      ctx.fillStyle=corTextoStatusMapa(m.status, estilos);
      ctx.fillText(m.prog+'%', x, y+26);
    } else if(m.status!=='operando'){
      ctx.font='700 8px "Barlow",system-ui';
      ctx.fillStyle=corTextoStatusMapa(m.status, estilos);
      ctx.fillText(({parada:'PARADA',setup:'SETUP',livre:'LIVRE'}[m.status] || String(m.status).toUpperCase()), x, y+22);
    }

    ctx.restore();
    ctx.globalAlpha=1;
    ctx.textAlign='left';
  });

  ctx.restore();
}

function agendarDesenhoMapa(){
  if(mapDrawScheduled) return;
  mapDrawScheduled=true;
  requestAnimationFrame(()=>{mapDrawScheduled=false;drawMapa();});
}

function screenToMap(mx,my){
  return {
    x: ((mx - mapOffsetX - mapW/2) / mapScale) + mapW/2,
    y: ((my - mapOffsetY - mapH/2) / mapScale) + mapH/2,
  };
}

function getMaquinaAt(mx,my){
  const p=screenToMap(mx,my);
  const layout=getLayoutAtivo();
  const posicoes=montarPosicoesMaquinas(layout);
  for(const maquina of MAQUINAS){
    const pos=posicoes.get(maquina.id);
    if(!pos) continue;
    const x=pos.rx*mapW/layout.worldW, y=pos.ry*mapH/layout.worldH;
    if(Math.abs(p.x-x)<=47*pos.escala && Math.abs(p.y-y)<=27*pos.escala) return maquina;
  }
  return null;
}
const tourPlantaDialog=document.getElementById('tourPlanta');
let sessaoTourPlanta;
let carregamentoTourPlanta;
document.getElementById('abrirTourPlanta')?.addEventListener('click',async ()=>{
  if(tourPlantaDialog.open || !empresaToken) return;
  const layout=getLayoutAtivo();
  const larguraTour=mapW > 0 ? mapW : 1200;
  const alturaTour=mapH > 0 ? mapH : 800;
  const posicoes=montarPosicoesMaquinas(layout, MAQUINAS, larguraTour, alturaTour);
  const maquinas=MAQUINAS.flatMap(m=>{
    const pos=posicoes.get(m.id);
    if(!pos) return [];
    const modelo=setorVisualMaquina(m);
    return [{...m,...pos,visualTour:modelo.id,
      statusTexto:statusLabel(m.status),cor:STATUS_COR[m.status] || '#91b5ab'}];
  });
  const mensagem=document.getElementById('tourMensagem');
  document.getElementById('tourEmpresa').textContent=empresaData?.nome || 'Empresa conectada';
  mensagem.textContent='Carregando o mapa da fábrica…';
  const carregamento=new AbortController();
  carregamentoTourPlanta=carregamento;
  tourPlantaDialog.showModal();
  try{
    if(maquinas.length!==MAQUINAS.length) throw new Error('Não foi possível posicionar todas as máquinas no tour.');
    const { abrirTour }=await import('./tour-planta.mjs?v=10');
    if(carregamento.signal.aborted) return;
    const tokenTour=empresaToken;
    const lerMaquina=id=>{
      const m=empresaToken===tokenTour && MAQUINAS.find(maquina=>maquina.id===id);
      return m ? {...m,statusTexto:statusLabel(m.status),cor:STATUS_COR[m.status] || '#91b5ab'} : null;
    };
    const fechar=await abrirTour(tourPlantaDialog,{layout,maquinas,mapW:larguraTour,mapH:alturaTour,lerMaquina},carregamento.signal);
    if(carregamento.signal.aborted) fechar();
    else sessaoTourPlanta=fechar;
  }catch(error){
    console.error(error);
    if(!carregamento.signal.aborted && tourPlantaDialog.open) mensagem.textContent='Não foi possível carregar o tour 3D. Verifique a conexão e o suporte a WebGL.';
  }
});
document.getElementById('tourFechar')?.addEventListener('click',()=>tourPlantaDialog.close());
tourPlantaDialog?.addEventListener('close',()=>{
  carregamentoTourPlanta?.abort();
  sessaoTourPlanta?.();
  sessaoTourPlanta=null;
});
function zoomMapAt(mx,my,f){
  const before=screenToMap(mx,my);
  mapScale=Math.min(3,Math.max(0.4,mapScale*f));
  mapOffsetX=mx-(mapW/2+(before.x-mapW/2)*mapScale);
  mapOffsetY=my-(mapH/2+(before.y-mapH/2)*mapScale);
  drawMapa();
}

function onMapMouseDown(e){
  if(e.button===0 && operadorPodeEditarPlanta()){
    const rect=e.currentTarget.getBoundingClientRect();
    const maquina=getMaquinaAt(e.clientX-rect.left,e.clientY-rect.top);
    if(maquina && maquinaEhEditavelNoMapa(maquina)){
      const layout=getLayoutAtivo(), visible=montarPosicoesMaquinas(layout).get(maquina.id);
      const base=positionToPlantBase(visible.rx,visible.ry,maquina.setor);
      machineDrag={maquina,startX:e.clientX,startY:e.clientY,moved:false,original:base};
      document.getElementById('tooltip').style.display='none';
      return;
    }
  }
  if(e.button!==2) return;
  e.preventDefault();mapDragging=true;mapDragStartX=e.clientX;mapDragStartY=e.clientY;
  mapDragOffsetX=mapOffsetX;mapDragOffsetY=mapOffsetY;e.currentTarget.style.cursor='grabbing';
  document.getElementById('tooltip').style.display='none';
}

async function onMapMouseUp(){
  if(machineDrag){
    const drag=machineDrag;
    if(drag.moved){
      const layout=getLayoutAtivo();
      const pos=montarPosicoesMaquinas(layout).get(drag.maquina.id);
      machineDrag=null;
      const base=positionToPlantBase(pos.rx,pos.ry,drag.maquina.setor);
      drag.maquina.rx=base.rx;drag.maquina.ry=base.ry;
      ignorarProximoCliqueMaquina=true;
      setTimeout(()=>{ignorarProximoCliqueMaquina=false;},250);
      try{
        if(typeof firebaseAtualizarPosicaoMaquina!=='function') throw new Error('Conecte-se a empresa para salvar a posicao.');
        await firebaseAtualizarPosicaoMaquina(drag.maquina.id,{rx:drag.maquina.rx,ry:drag.maquina.ry});
        drag.maquina.posicaoManual=true;
        const hint=document.getElementById('mapaEdicaoHint');if(hint)hint.textContent='Posição salva. Ela continuará neste local.';
      }catch(error){
        drag.maquina.rx=drag.original.rx;drag.maquina.ry=drag.original.ry;
        const hint=document.getElementById('mapaEdicaoHint');if(hint)hint.textContent=error.message||'Nao foi possivel salvar a posicao.';
        drawMapa();
      }
    }
  }
  machineDrag=null;
  mapDragging = false;
  const canvas = document.getElementById('plantaCanvas');
  if(canvas) canvas.style.cursor = 'default';
}

function onMapWheel(e){
  e.preventDefault();
  const r=e.currentTarget.getBoundingClientRect();
  const mx=e.clientX-r.left, my=e.clientY-r.top;
  zoomMapAt(mx,my,e.deltaY<0 ? 1.12 : 0.88);
}

function onMapMouseMove(e){
  const canvas=document.getElementById('plantaCanvas');
  const r=canvas.getBoundingClientRect();
  const mx=e.clientX-r.left, my=e.clientY-r.top;
  if(machineDrag){
    const drag=machineDrag;
    if(!drag.moved && Math.hypot(e.clientX-drag.startX,e.clientY-drag.startY)<4) return;
    drag.moved=true;
    const layout=getLayoutAtivo(), p=screenToMap(mx,my), area=getSetorArea(drag.maquina.setor);
    const escala=montarPosicoesMaquinas(layout).get(drag.maquina.id).escala;
    const padX=(6+47*escala)*layout.worldW/mapW, padY=27*escala*layout.worldH/mapH;
    const visibleRx=Math.max(area.rx+padX,Math.min(area.rx+area.rw-padX,p.x*layout.worldW/mapW));
    const visibleRy=Math.max(area.ry+21*layout.worldH/mapH+padY,Math.min(area.ry+area.rh-17*layout.worldH/mapH-padY,p.y*layout.worldH/mapH));
    const base=positionToPlantBase(visibleRx,visibleRy,drag.maquina.setor);
    drag.maquina.rx=base.rx;drag.maquina.ry=base.ry;
    e.target.style.cursor='grabbing';
    document.getElementById('tooltip').style.display='none';
    agendarDesenhoMapa();
    return;
  }
  if(mapDragging){
    mapOffsetX = mapDragOffsetX + (e.clientX - mapDragStartX);
    mapOffsetY = mapDragOffsetY + (e.clientY - mapDragStartY);
    agendarDesenhoMapa();
    e.target.style.cursor='grabbing';
    return;
  }
  const m=getMaquinaAt(mx,my);
  const tip=document.getElementById('tooltip');
  if(m){
    e.target.style.cursor='pointer';
    const cor=STATUS_COR[m.status]||'#888';
    const slbl={operando:'Operando',setup:'Em setup',parada:'Parada'}[m.status]||m.status;
    const pbar = m.prog>0
      ? `<div class="tip-progress">
          <div class="tip-row"><span class="tip-k">Progresso</span><span class="tip-v" style="color:${corTextoStatusMapa(m.status)}">${m.prog}%</span></div>
          <div class="tip-prog-bar"><div class="tip-prog-fill" style="width:${m.prog}%;background:${cor}"></div></div>
         </div>` : '';
    tip.innerHTML=`
      <div class="tip-hd">
        <div class="tip-dot" style="background:${cor}"></div>
        <div class="tip-name">${m.nome}</div>
      </div>
      <div class="tip-row"><span class="tip-k">Tipo</span><span class="tip-v">${m.tipo}</span></div>
      <div class="tip-row"><span class="tip-k">Status</span><span class="tip-v" style="color:${cor}">${slbl}</span></div>
      <div class="tip-sep"></div>
      <div class="tip-row"><span class="tip-k">Ordem</span><span class="tip-v">${m.ordem}</span></div>
      <div class="tip-row"><span class="tip-k">Produto</span><span class="tip-v">${m.produto}</span></div>
      <div class="tip-row"><span class="tip-k">Layout</span><span class="tip-v">${maquinaEhEditavelNoMapa(m) ? 'Ajustável' : 'Fixo'}</span></div>
      ${m.status==='parada' && m.motivoParada ? `<div class="tip-row"><span class="tip-k">Motivo</span><span class="tip-v">${m.motivoParada}</span></div>` : ''}
      ${pbar}
      <div class="tip-sep"></div>
      <div class="tip-row"><span class="tip-k">Operador</span><span class="tip-v">${m.op}</span></div>
    `;
    let tx=mx+14, ty=my-10;
    if(tx+220>mapW) tx=mx-234;
    if(ty+230>mapH) ty=mapH-235;
    tip.style.left=tx+'px'; tip.style.top=Math.max(4,ty)+'px';
    tip.style.display='block';
  } else {
    e.target.style.cursor='default';
    tip.style.display='none';
  }
}


function onMapClick(e){
  if(e.button!==0) return;
  if(ignorarProximoCliqueMaquina){ignorarProximoCliqueMaquina=false;return;}
  const r=e.target.getBoundingClientRect();
  const mx=e.clientX-r.left, my=e.clientY-r.top;
  const m=getMaquinaAt(mx,my);
  if(m) abrirMaquinaModal(m.id);
}

function zoomMap(f){ zoomMapAt(mapW/2,mapH/2,f); }
function resetZoom(){ mapScale=1; mapOffsetX=0; mapOffsetY=0; drawMapa(); }
window.addEventListener('resize',()=>{ if(ctx){ initCanvas(); drawMapa(); } });
window.addEventListener('mousemove',e=>{
  const canvas=document.getElementById('plantaCanvas');
  if((machineDrag||mapDragging) && e.target!==canvas) onMapMouseMove(e);
});

/* ── ORDENS ── */
function ordemStatusFiltro(o){
  return o.status === 'operando' ? 'andamento' : (o.status || 'andamento');
}
function ordensFiltradas(){
  if(ordensFiltro === 'todos') return ORDENS;
  return ORDENS.filter(o=>ordemStatusFiltro(o) === ordensFiltro);
}
function renderOrdens(){
  const sub=document.getElementById('ordens-sub');
  if(empresaData) sub.textContent=`${empresaData.nome} - ${ORDENS.length} ordens ativas`;
  const grid=document.getElementById('ordensGrid');
  if(!grid) return;
  const lista=ordensFiltradas();
  const statusMap={
    andamento:{cls:'s-green',lbl:'Em andamento'},
    setup:    {cls:'s-yellow',lbl:'Setup'},
    concluido:{cls:'s-green',lbl:'Concluido'},
    parada:   {cls:'s-red',lbl:'Parada'},
    operando: {cls:'s-green',lbl:'Em andamento'},
  };
  if(!lista.length){
    grid.innerHTML='<div class="ordens-empty">Nenhuma ordem encontrada neste filtro.</div>';
    return;
  }
  grid.innerHTML=lista.map(o=>{
    const s=statusMap[o.status]||{cls:'',lbl:o.status};
    const maquina=MAQUINAS.find(m=>m.id===o.maq);
    const inicioBloqueado=!maquina || Boolean(acaoInicioMaquina(maquina).motivo);
    const demonstracao=o.demonstracao?' disabled title="Disponível para ordens registradas na empresa"':'';
    return `<div class="ordem-card">
      <div class="ordem-top">
        <div class="ordem-id">${o.id}</div>
        <span class="status-pill ${s.cls}">${s.lbl}</span>
      </div>
      <div class="ordem-prod">${o.prod}</div>
      <div class="ordem-meta">Turno ${o.turno}${o.demonstracao?' · amostra demonstrativa':''}</div>
      <div class="prog-label"><span>Progresso</span><span>${o.prog}%</span></div>
      <div class="prog-track"><div class="prog-fill" style="width:${o.prog}%"></div></div>
      <div class="ordem-footer">
        <span class="ordem-maquina">${o.maq}</span>
        <span class="ordem-qty">${o.qty}</span>
      </div>
      <div class="ordem-actions">
        ${((userPodeApontar||userPodeGerir) && o.status==='setup') ? `<button class="btn-sm primary"${inicioBloqueado?' disabled title="Verifique o status e o vínculo da máquina"':''} onclick="abrirInicioProducao('${o.id}')"><i class="ph ph-play-circle"></i> Iniciar</button>` : ''}
        <button class="btn-sm" onclick="abrirTimeline('${o.id}')"><i class="ph ph-clock-counter-clockwise"></i> Timeline</button>
        ${userPodeApontar ? `<button class="btn-sm operator"${demonstracao} onclick="abrirApontModal('${o.maq}')"><i class="ph ph-warning"></i> Apontar</button>` : ''}
        ${userPodeGerir ? `<button class="btn-sm primary"${demonstracao} onclick="encerrarOP('${o.id}','${o.maq}')"><i class="ph ph-check"></i> Encerrar</button>` : ''}
      </div>
    </div>`;
  }).join('');
}

function aplicarFiltroOrdens(filtro, btn){
  ordensFiltro=filtro || 'todos';
  document.querySelectorAll('[data-ordens-filter]').forEach(el=>{
    const ativo = el === btn || el.dataset.ordensFilter === ordensFiltro;
    el.classList.toggle('active', ativo);
    el.setAttribute('aria-checked', ativo ? 'true' : 'false');
  });
  renderOrdens();
}

const ordensFilterBtn=document.getElementById('ordensFilterBtn');
const ordensFilterMenu=document.getElementById('ordensFilterMenu');
function fecharMenuFiltroOrdens(){
  ordensFilterMenu?.classList.remove('open');
  ordensFilterBtn?.setAttribute('aria-expanded','false');
}
ordensFilterBtn?.addEventListener('click', e=>{
  e.stopPropagation();
  const aberto=ordensFilterMenu?.classList.toggle('open');
  ordensFilterBtn.setAttribute('aria-expanded', aberto ? 'true' : 'false');
});
ordensFilterMenu?.addEventListener('click', e=>{
  const btn=e.target.closest('[data-ordens-filter]');
  if(!btn) return;
  aplicarFiltroOrdens(btn.dataset.ordensFilter, btn);
  fecharMenuFiltroOrdens();
});
document.addEventListener('click', e=>{
  if(!e.target.closest('.ordens-filter-wrap')) fecharMenuFiltroOrdens();
});

/* ── ESTOQUE ── */
function escapeHtml(value){
  return String(value ?? '').replace(/[&<>'"]/g, ch=>({ '&':'&amp;', '<':'&lt;', '>':'&gt;', "'":'&#39;', '"':'&quot;' }[ch]));
}
function estoqueNivel(e){
  const qtd=Number(e.qtd || 0);
  const min=Number(e.min || 0);
  if(qtd <= 0) return 'critico';
  if(min > 0 && qtd < min * 0.5) return 'critico';
  if(min > 0 && qtd < min) return 'baixo';
  if(min > 0 && qtd < min * 1.3) return 'atencao';
  return 'ok';
}
function estoqueStatusInfo(e){
  const nivel=estoqueNivel(e);
  const mapa={
    ok:{texto:'OK', classe:'s-green', cor:'var(--green)'},
    atencao:{texto:'Atencao', classe:'s-yellow', cor:'var(--yellow)'},
    baixo:{texto:'Abaixo do minimo', classe:'s-red', cor:'var(--red)'},
    critico:{texto:'Critico', classe:'s-red', cor:'var(--red)'},
  };
  return mapa[nivel] || mapa.ok;
}
function estoqueReposicaoSugerida(e){
  const qtd=Number(e.qtd || 0);
  const min=Number(e.min || 0);
  return Math.max(Math.ceil((min * 2) - qtd), min || 1, 1);
}
function estoqueFiltrado(){
  if(estoqueFiltro === 'todos') return ESTOQUE;
  return ESTOQUE.filter(e=>estoqueNivel(e) === estoqueFiltro);
}
function renderEstoque(){
  const body=document.getElementById('estoqueBody');
  if(!body) return;
  const lista=estoqueFiltrado();
  if(!lista.length){
    body.innerHTML='<tr><td class="estoque-empty" colspan="6">Nenhum material encontrado neste filtro.</td></tr>';
    return;
  }
  body.innerHTML=lista.map(e=>{
    const qtd=Number(e.qtd || 0);
    const min=Number(e.min || 0);
    const pct=Math.round((qtd/Math.max(qtd,min*2,1))*100);
    const info=estoqueStatusInfo(e);
    const alerta=estoqueNivel(e)==='baixo' || estoqueNivel(e)==='critico';
    return `<tr data-material-cod="${escapeHtml(e.cod)}" title="Ver detalhes do material">
      <td>${escapeHtml(e.mat)}</td>
      <td style="font-family:'JetBrains Mono',monospace;font-size:11px">${escapeHtml(e.cod)}</td>
      <td class="${alerta?'estoque-alerta':''}">${qtd.toLocaleString('pt-BR')} ${escapeHtml(e.un)}</td>
      <td style="color:var(--text3)">${min.toLocaleString('pt-BR')} ${escapeHtml(e.un)}</td>
      <td><div class="stock-bar-wrap"><div class="stock-bar"><div class="stock-fill" style="width:${Math.min(pct,100)}%;background:${info.cor}"></div></div></div></td>
      <td><span class="status-pill ${info.classe}">${info.texto}</span></td>
    </tr>`;
  }).join('');
  body.querySelectorAll('tr[data-material-cod]').forEach(row=>{
    row.addEventListener('click',()=>abrirMaterialModal(row.dataset.materialCod));
  });
}

function exportarEstoque(){
  const linhas = estoqueFiltrado().map(e=>[
    e.cod, e.mat, Number(e.qtd || 0), Number(e.min || 0), e.un, estoqueStatusInfo(e).texto,
  ]);
  const cabecalho = ['Código', 'Material', 'Quantidade', 'Mínimo', 'Unidade', 'Status'];
  const csv = [cabecalho, ...linhas].map(linha=>linha.map(valor=>{
    if(typeof valor === 'number') return String(valor).replace('.', ',');
    const texto = String(valor ?? '');
    const seguro = /^[\s\uFEFF]*[=+@-]|^[\t\r\n]/.test(texto) ? "'" + texto : texto;
    return '"' + seguro.replace(/"/g, '""') + '"';
  }).join(';')).join('\r\n');
  const url = URL.createObjectURL(new Blob(['\uFEFF', csv], {type:'text/csv;charset=utf-8'}));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'estoque-ariline.csv';
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(()=>URL.revokeObjectURL(url), 1000);
}

document.getElementById('exportarEstoqueBtn')?.addEventListener('click', exportarEstoque);

function aplicarFiltroEstoque(filtro, btn){
  estoqueFiltro=filtro || 'todos';
  document.querySelectorAll('[data-estoque-filter]').forEach(el=>{
    const ativo = el === btn || el.dataset.estoqueFilter === estoqueFiltro;
    el.classList.toggle('active', ativo);
    el.setAttribute('aria-checked', ativo ? 'true' : 'false');
  });
  renderEstoque();
}

const estoqueFilterBtn=document.getElementById('estoqueFilterBtn');
const estoqueFilterMenu=document.getElementById('estoqueFilterMenu');
function fecharMenuFiltroEstoque(){
  estoqueFilterMenu?.classList.remove('open');
  estoqueFilterBtn?.setAttribute('aria-expanded','false');
}
estoqueFilterBtn?.addEventListener('click', e=>{
  e.stopPropagation();
  const aberto=estoqueFilterMenu?.classList.toggle('open');
  estoqueFilterBtn.setAttribute('aria-expanded', aberto ? 'true' : 'false');
});
estoqueFilterMenu?.addEventListener('click', e=>{
  const btn=e.target.closest('[data-estoque-filter]');
  if(!btn) return;
  aplicarFiltroEstoque(btn.dataset.estoqueFilter, btn);
  fecharMenuFiltroEstoque();
});
document.addEventListener('click', e=>{
  if(!e.target.closest('.estoque-filter-wrap')) fecharMenuFiltroEstoque();
});
/* ── BAR CHART DASHBOARD ── */
/* EXPEDICAO */
const EXPEDICAO_STATUS = {
  pendente:   { label:'Pendente',    cls:'s-yellow' },
  separacao:  { label:'Separação',   cls:'s-blue' },
  conferencia:{ label:'Conferência', cls:'s-purple' },
  pronto:     { label:'Pronto',      cls:'s-green' },
  enviado:    { label:'Enviado',     cls:'s-green' },
  cancelado:  { label:'Cancelado',   cls:'s-red' },
};

function expedicaoStatusInfo(status){
  return EXPEDICAO_STATUS[status] || EXPEDICAO_STATUS.pendente;
}

function expedicaoStatusSeguinte(status){
  return {
    pendente: 'separacao',
    separacao: 'conferencia',
    conferencia: 'pronto',
    pronto: 'enviado',
  }[status] || '';
}

function expedicaoStatusAcaoLabel(status){
  return {
    pendente: 'Iniciar separação',
    separacao: 'Conferir',
    conferencia: 'Registrar conferencia',
    pronto: 'Confirmar envio',
  }[status] || '';
}

function expedicaoPodeAvancar(status){
  if(status === 'pendente' || status === 'pronto') return userPodeGerir;
  if(status === 'separacao' || status === 'conferencia') return userPodeApontar || userPodeGerir;
  return false;
}

function expedicaoDataLabel(value){
  if(!value) return '-';
  const data = new Date(String(value).includes('T') ? value : `${value}T00:00:00`);
  if(Number.isNaN(data.getTime())) return String(value);
  return data.toLocaleDateString('pt-BR');
}

function expedicaoHoje(value){
  if(!value) return false;
  const data = new Date(value);
  if(Number.isNaN(data.getTime())) return false;
  const hoje = new Date();
  return data.getFullYear() === hoje.getFullYear()
    && data.getMonth() === hoje.getMonth()
    && data.getDate() === hoje.getDate();
}

function encontrarExpedicao(id){
  return EXPEDICOES.find(e=>String(e.id || e.codigo) === String(id));
}

function expedicaoQuantidadeLabel(valor, unidade){
  const numero = Number(valor);
  const texto = Number.isFinite(numero) ? numero.toLocaleString('pt-BR') : '-';
  return `${texto} ${unidade || ''}`.trim();
}

function expedicaoConferida(expedicao){
  return Number.isFinite(Number(expedicao?.quantidadeConferida));
}

function expedicaoTemDivergencia(expedicao){
  if(!expedicaoConferida(expedicao)) return false;
  return Number(expedicao.quantidadeConferida) !== Number(expedicao.quantidade || 0);
}

function expedicoesFiltradas(){
  if(expedicaoFiltro === 'todos') return EXPEDICOES;
  return EXPEDICOES.filter(e=>String(e.status || 'pendente') === expedicaoFiltro);
}

function expedicaoResumo(){
  return {
    pendentes: EXPEDICOES.filter(e=>(e.status || 'pendente') === 'pendente').length,
    separacao: EXPEDICOES.filter(e=>['separacao','conferencia'].includes(e.status)).length,
    prontos: EXPEDICOES.filter(e=>e.status === 'pronto').length,
    enviadosHoje: EXPEDICOES.filter(e=>e.status === 'enviado' && expedicaoHoje(e.enviadoEm || e.atualizadoEm)).length,
  };
}

function renderExpedicao(){
  const sub=document.getElementById('expedicao-sub');
  if(sub && empresaData) sub.textContent=`${empresaData.nome} - pedidos de saída manuais`;

  const resumo=expedicaoResumo();
  const setText=(id,value)=>{ const el=document.getElementById(id); if(el) el.textContent=value; };
  setText('expKpiPendentes', resumo.pendentes);
  setText('expKpiSeparacao', resumo.separacao);
  setText('expKpiProntos', resumo.prontos);
  setText('expKpiEnviadosHoje', resumo.enviadosHoje);
  setText('expedicaoCount', `${EXPEDICOES.length} pedido${EXPEDICOES.length === 1 ? '' : 's'}`);

  const grid=document.getElementById('expedicoesGrid');
  if(!grid) return;

  const lista=expedicoesFiltradas().slice().sort((a,b)=>String(b.criadoEm || b.previsao || '').localeCompare(String(a.criadoEm || a.previsao || '')));
  if(!lista.length){
    grid.innerHTML='<div class="expedicao-empty">Nenhum pedido de saída encontrado neste filtro.</div>';
    return;
  }

  grid.innerHTML=lista.map(e=>{
    const status=String(e.status || 'pendente');
    const info=expedicaoStatusInfo(status);
    const proximo=expedicaoStatusSeguinte(status);
    const acaoConferencia=status === 'conferencia' && expedicaoPodeAvancar(status);
    const podeAvancar=proximo && expedicaoPodeAvancar(status) && !acaoConferencia;
    const podeCancelar=userPodeGerir && !['enviado','cancelado'].includes(status);
    const conferida=expedicaoConferida(e);
    const divergente=expedicaoTemDivergencia(e) || e.divergencia === true;
    const conferenciaClasse=conferida ? (divergente ? 'conferencia-diff' : 'conferencia-ok') : '';
    const conferenciaTexto=conferida
      ? expedicaoQuantidadeLabel(e.quantidadeConferida, e.unidade)
      : '';
    const conferenciaResumo=conferida ? (divergente ? 'Divergência' : 'OK') : '';
    const id=escapeHtml(e.id || e.codigo);
    return `<article class="expedicao-card">
      <div class="expedicao-card-head">
        <span class="expedicao-icone" aria-hidden="true"><i class="ph ph-package"></i></span>
        <div class="expedicao-identidade">
          <div class="expedicao-codigo">${escapeHtml(e.codigo || e.id)}</div>
          ${e.demonstracao?'<div style="font-size:9px;color:var(--text3);margin-top:2px">Registro demonstrativo</div>':''}
          <h3 class="expedicao-produto" title="${escapeHtml(e.produto)}">${escapeHtml(e.produto)}</h3>
          <div class="expedicao-destino" title="${escapeHtml(e.destino || "Destino não informado")}"><i class="ph ph-map-pin" aria-hidden="true"></i> ${escapeHtml(e.destino || "Destino não informado")}</div>
        </div>
        <span class="status-pill ${info.cls}">${info.label}</span>
      </div>
      <div class="expedicao-meta">
        <div><div class="expedicao-meta-k">Quantidade prevista</div><div class="expedicao-meta-v">${escapeHtml(expedicaoQuantidadeLabel(e.quantidade, e.unidade))}</div></div>
        <div><div class="expedicao-meta-k">Previsão</div><div class="expedicao-meta-v">${escapeHtml(expedicaoDataLabel(e.previsao))}</div></div>
        <div><div class="expedicao-meta-k">Transportadora</div><div class="expedicao-meta-v">${escapeHtml(e.transportadora || 'Não definida')}</div></div>
        <div><div class="expedicao-meta-k">OP / lote</div><div class="expedicao-meta-v">${escapeHtml(e.opRef || 'Sem vínculo')}</div></div>
      </div>
      <div class="expedicao-conferencia ${conferenciaClasse}">
        <i class="ph ph-clipboard-text" aria-hidden="true"></i>
        <span>${conferida ? `Conferido: <strong>${escapeHtml(conferenciaTexto)}</strong>` : "Conferência pendente"}</span>
        ${conferida ? `<strong>${escapeHtml(conferenciaResumo)}</strong>` : ""}
      </div>
      ${e.observacao ? `<div class="expedicao-obs"><strong>Observação</strong><br>${escapeHtml(e.observacao)}</div>` : ''}
      ${e.conferenciaObs ? `<div class="expedicao-obs"><strong>Observação da conferência</strong><br>${escapeHtml(e.conferenciaObs)}</div>` : ''}
      <div class="expedicao-actions">
        <button class="btn-sm" type="button" data-expedicao-romaneio="${id}"><i class="ph ph-file-text"></i> Romaneio</button>
        ${acaoConferencia ? `<button class="btn-sm primary" type="button" data-expedicao-conferencia="${id}">${expedicaoStatusAcaoLabel(status)}</button>` : ''}
        ${podeAvancar ? `<button class="btn-sm primary" type="button" data-expedicao-id="${id}" data-expedicao-status="${proximo}">${expedicaoStatusAcaoLabel(status)}</button>` : ''}
        ${podeCancelar ? `<button class="btn-sm danger" type="button" data-expedicao-id="${id}" data-expedicao-status="cancelado">Cancelar</button>` : ''}
      </div>
    </article>`;
  }).join('');

  grid.querySelectorAll('[data-expedicao-id][data-expedicao-status]').forEach(btn=>{
    btn.addEventListener('click',()=>atualizarStatusExpedicao(btn.dataset.expedicaoId, btn.dataset.expedicaoStatus));
  });
  grid.querySelectorAll('[data-expedicao-conferencia]').forEach(btn=>{
    btn.addEventListener('click',()=>abrirConferenciaExpedicao(btn.dataset.expedicaoConferencia));
  });
  grid.querySelectorAll('[data-expedicao-romaneio]').forEach(btn=>{
    btn.addEventListener('click',()=>abrirRomaneioExpedicao(btn.dataset.expedicaoRomaneio));
  });
}

function aplicarFiltroExpedicao(filtro, btn){
  expedicaoFiltro=filtro || 'todos';
  document.querySelectorAll('[data-expedicao-filter]').forEach(el=>{
    const ativo = el === btn || el.dataset.expedicaoFilter === expedicaoFiltro;
    el.classList.toggle('active', ativo);
    el.setAttribute('aria-checked', ativo ? 'true' : 'false');
  });
  renderExpedicao();
}

const expedicaoFilterBtn=document.getElementById('expedicaoFilterBtn');
const expedicaoFilterMenu=document.getElementById('expedicaoFilterMenu');
function fecharMenuFiltroExpedicao(){
  expedicaoFilterMenu?.classList.remove('open');
  expedicaoFilterBtn?.setAttribute('aria-expanded','false');
}
expedicaoFilterBtn?.addEventListener('click', e=>{
  e.stopPropagation();
  const aberto=expedicaoFilterMenu?.classList.toggle('open');
  expedicaoFilterBtn.setAttribute('aria-expanded', aberto ? 'true' : 'false');
});
expedicaoFilterMenu?.addEventListener('click', e=>{
  const btn=e.target.closest('[data-expedicao-filter]');
  if(!btn) return;
  aplicarFiltroExpedicao(btn.dataset.expedicaoFilter, btn);
  fecharMenuFiltroExpedicao();
});
document.addEventListener('click', e=>{
  if(!e.target.closest('.expedicao-filter-wrap')) fecharMenuFiltroExpedicao();
});

const expedicaoModal=document.getElementById('expedicaoModal');
const expedicaoForm=document.getElementById('expedicaoForm');
const expedicaoFormMsg=document.getElementById('expedicaoFormMsg');
const novaExpedicaoBtn=document.getElementById('novaExpedicaoBtn');
const fecharExpedicaoModal=document.getElementById('fecharExpedicaoModal');
const cancelarExpedicao=document.getElementById('cancelarExpedicao');
const expedicaoConferenciaModal=document.getElementById('expedicaoConferenciaModal');
const expedicaoConferenciaForm=document.getElementById('expedicaoConferenciaForm');
const conferenciaFormMsg=document.getElementById('conferenciaFormMsg');
const fecharConferenciaModal=document.getElementById('fecharConferenciaModal');
const cancelarConferencia=document.getElementById('cancelarConferencia');
const expedicaoRomaneioModal=document.getElementById('expedicaoRomaneioModal');
const fecharRomaneioModal=document.getElementById('fecharRomaneioModal');
const fecharRomaneioBtn=document.getElementById('fecharRomaneioBtn');
const imprimirRomaneioBtn=document.getElementById('imprimirRomaneioBtn');

function gerarExpedicaoCodigo(){
  const d=new Date();
  const stamp=String(d.getFullYear()).slice(2)
    + String(d.getMonth()+1).padStart(2,'0')
    + String(d.getDate()).padStart(2,'0')
    + '-'
    + String(d.getHours()).padStart(2,'0')
    + String(d.getMinutes()).padStart(2,'0')
    + String(d.getSeconds()).padStart(2,'0');
  return 'EXP-' + stamp;
}

function validarExpedicao(expedicao){
  if(!expedicao.codigo) return { ok:false, mensagem:'Informe o código do pedido.' };
  if(!expedicao.destino) return { ok:false, mensagem:'Informe o cliente ou destino.' };
  if(!expedicao.produto) return { ok:false, mensagem:'Informe o produto ou carga.' };
  if(!Number.isFinite(Number(expedicao.quantidade)) || Number(expedicao.quantidade) <= 0) {
    return { ok:false, mensagem:'Informe uma quantidade válida.' };
  }
  if(!expedicao.unidade) return { ok:false, mensagem:'Informe a unidade.' };
  return { ok:true };
}

function abrirExpedicaoModal(){
  if(!userPodeGerir || !expedicaoModal) return;
  expedicaoForm?.reset();
  document.getElementById('expedicaoCodigo').value=gerarExpedicaoCodigo();
  document.getElementById('expedicaoPrevisao').value=new Date().toISOString().slice(0,10);
  if(expedicaoFormMsg){
    expedicaoFormMsg.textContent='OP/lote é opcional. Use apenas quando esse pedido precisar de rastreio.';
    expedicaoFormMsg.className='form-msg';
  }
  expedicaoModal.classList.add('active');
  expedicaoModal.setAttribute('aria-hidden','false');
  setTimeout(()=>document.getElementById('expedicaoDestino')?.focus(),30);
}

function fecharModalExpedicao(){
  if(!expedicaoModal) return;
  expedicaoModal.classList.remove('active');
  expedicaoModal.setAttribute('aria-hidden','true');
}

function setElementText(id, value){
  const el=document.getElementById(id);
  if(el) el.textContent=value;
}

function setInputValue(id, value){
  const el=document.getElementById(id);
  if(el) el.value=value;
}

function abrirConferenciaExpedicao(id){
  const expedicao=encontrarExpedicao(id);
  if(!expedicao || !expedicaoConferenciaModal) return;
  expedicaoConferenciaAtual=expedicao;
  const quantidadePrevista=expedicaoQuantidadeLabel(expedicao.quantidade, expedicao.unidade);
  setInputValue('conferenciaExpedicaoId', expedicao.id || expedicao.codigo || '');
  setElementText('confPedidoCodigo', expedicao.codigo || expedicao.id || '-');
  setElementText('confPedidoProduto', expedicao.produto || '-');
  setElementText('confPedidoDestino', expedicao.destino || '-');
  setElementText('confQuantidadePrevista', quantidadePrevista);
  setInputValue('conferenciaQuantidade', expedicaoConferida(expedicao) ? Number(expedicao.quantidadeConferida) : Number(expedicao.quantidade || 0));
  setInputValue('conferenciaResponsavel', currentUserName || '-');
  setInputValue('conferenciaObs', expedicao.conferenciaObs || '');
  if(conferenciaFormMsg){
    conferenciaFormMsg.textContent='Confira a quantidade física antes de liberar para pronto.';
    conferenciaFormMsg.className='form-msg';
  }
  expedicaoConferenciaModal.classList.add('active');
  expedicaoConferenciaModal.setAttribute('aria-hidden','false');
  setTimeout(()=>document.getElementById('conferenciaQuantidade')?.focus(),30);
}

function fecharModalConferencia(){
  if(!expedicaoConferenciaModal) return;
  expedicaoConferenciaAtual=null;
  expedicaoConferenciaModal.classList.remove('active');
  expedicaoConferenciaModal.setAttribute('aria-hidden','true');
}

async function registrarConferenciaExpedicao(e){
  e?.preventDefault();
  if(!expedicaoConferenciaAtual || !expedicaoConferenciaForm) return;
  const form=new FormData(expedicaoConferenciaForm);
  const quantidadeConferida=Number(form.get('quantidadeConferida'));
  if(!Number.isFinite(quantidadeConferida) || quantidadeConferida < 0){
    if(conferenciaFormMsg){
      conferenciaFormMsg.textContent='Informe uma quantidade conferida valida.';
      conferenciaFormMsg.className='form-msg error';
    }
    return;
  }
  const observacao=String(form.get('observacao') || '').trim();
  const payload={
    quantidadeConferida,
    observacao,
    conferidoPor: currentUser?.uid || '',
    conferidoPorNome: currentUserName || '-',
    divergencia: quantidadeConferida !== Number(expedicaoConferenciaAtual.quantidade || 0),
  };
  try{
    if(conferenciaFormMsg){
      conferenciaFormMsg.textContent='Registrando conferencia...';
      conferenciaFormMsg.className='form-msg';
    }
    if(expedicaoConferenciaAtual.demonstracao){
      Object.assign(expedicaoConferenciaAtual, {
        quantidadeConferida,
        conferenciaObs: observacao,
        conferidoPor: payload.conferidoPor,
        conferidoPorNome: payload.conferidoPorNome,
        conferidoEm: new Date().toISOString(),
        divergencia: payload.divergencia,
        status: 'pronto',
        atualizadoEm: new Date().toISOString(),
      });
      renderExpedicao();
    } else if(typeof firebaseRegistrarConferenciaExpedicao === 'function'){
      await firebaseRegistrarConferenciaExpedicao(expedicaoConferenciaAtual.id || expedicaoConferenciaAtual.codigo, payload);
    } else {
      Object.assign(expedicaoConferenciaAtual, {
        quantidadeConferida,
        conferenciaObs: observacao,
        conferidoPor: payload.conferidoPor,
        conferidoPorNome: payload.conferidoPorNome,
        conferidoEm: new Date().toISOString(),
        divergencia: payload.divergencia,
        status: 'pronto',
        atualizadoEm: new Date().toISOString(),
      });
      renderExpedicao();
    }
    fecharModalConferencia();
  }catch(err){
    console.error(err);
    if(conferenciaFormMsg){
      conferenciaFormMsg.textContent='Nao foi possivel registrar a conferencia.';
      conferenciaFormMsg.className='form-msg error';
    }
  }
}

function abrirRomaneioExpedicao(id){
  const expedicao=encontrarExpedicao(id);
  if(!expedicao || !expedicaoRomaneioModal) return;
  expedicaoRomaneioAtual=expedicao;
  const info=expedicaoStatusInfo(expedicao.status || 'pendente');
  const conferida=expedicaoConferida(expedicao);
  const divergente=expedicaoTemDivergencia(expedicao) || expedicao.divergencia === true;
  setElementText('romaneioCodigo', expedicao.codigo || expedicao.id || '-');
  setElementText('romaneioDestino', expedicao.destino || '-');
  setElementText('romaneioProduto', expedicao.produto || '-');
  setElementText('romaneioQtdPrevista', expedicaoQuantidadeLabel(expedicao.quantidade, expedicao.unidade));
  setElementText('romaneioQtdConferida', conferida ? expedicaoQuantidadeLabel(expedicao.quantidadeConferida, expedicao.unidade) : 'Nao conferida');
  setElementText('romaneioTransportadora', expedicao.transportadora || 'Nao definida');
  setElementText('romaneioPrevisao', expedicaoDataLabel(expedicao.previsao));
  setElementText('romaneioOpRef', expedicao.opRef || 'Sem vinculo');
  setElementText('romaneioStatus', info.label || '-');
  setElementText('romaneioDivergencia', conferida ? (divergente ? 'Divergencia de quantidade' : 'Conferencia OK') : 'Aguardando conferencia');
  setElementText('romaneioObs', expedicao.conferenciaObs || expedicao.observacao || '-');
  document.getElementById('romaneioDivergencia')?.parentElement?.classList.toggle('romaneio-alert', divergente);
  expedicaoRomaneioModal.classList.add('active');
  expedicaoRomaneioModal.setAttribute('aria-hidden','false');
}

function fecharModalRomaneio(){
  if(!expedicaoRomaneioModal) return;
  expedicaoRomaneioAtual=null;
  expedicaoRomaneioModal.classList.remove('active');
  expedicaoRomaneioModal.setAttribute('aria-hidden','true');
}

function imprimirRomaneioExpedicao(){
  if(!expedicaoRomaneioAtual) return;
  window.print();
}

async function salvarExpedicao(e){
  e?.preventDefault();
  if(!userPodeGerir || !expedicaoForm) return;
  const form=new FormData(expedicaoForm);
  const codigo=String(form.get('codigo') || gerarExpedicaoCodigo()).trim().toUpperCase();
  const expedicao={
    id: codigo,
    codigo,
    destino: String(form.get('destino') || '').trim(),
    produto: String(form.get('produto') || '').trim(),
    quantidade: Number(form.get('quantidade') || 0),
    unidade: String(form.get('unidade') || 'un'),
    transportadora: String(form.get('transportadora') || '').trim(),
    previsao: String(form.get('previsao') || '').trim(),
    opRef: String(form.get('opRef') || '').trim(),
    observacao: String(form.get('observacao') || '').trim(),
    status: 'pendente',
  };
  const validacao=validarExpedicao(expedicao);
  if(!validacao.ok){
    if(expedicaoFormMsg){
      expedicaoFormMsg.textContent=validacao.mensagem;
      expedicaoFormMsg.className='form-msg error';
    }
    return;
  }
  try{
    if(expedicaoFormMsg){
      expedicaoFormMsg.textContent='Salvando pedido de saída...';
      expedicaoFormMsg.className='form-msg';
    }
    if(typeof firebaseSalvarExpedicao === 'function'){
      await firebaseSalvarExpedicao(expedicao);
    } else {
      EXPEDICOES.unshift({ ...expedicao, criadoEm:new Date().toISOString(), criadoPorNome:currentUserName });
      renderExpedicao();
    }
    fecharModalExpedicao();
    showView('expedicao', document.querySelector('[data-view="expedição"], [data-view="expedicao"]'));
  }catch(err){
    console.error(err);
    if(expedicaoFormMsg){
      expedicaoFormMsg.textContent='Não foi possível salvar o pedido de saída.';
      expedicaoFormMsg.className='form-msg error';
    }
  }
}

async function atualizarStatusExpedicao(id, status){
  const expedicao=encontrarExpedicao(id);
  if(!expedicao || !status) return;
  if(status === 'pronto' && !expedicaoConferida(expedicao)){
    abrirConferenciaExpedicao(id);
    return;
  }
  if(status === 'cancelado' && !confirm(`Cancelar o pedido ${expedicao.codigo || id}?`)) return;
  try{
    if(expedicao.demonstracao){
      expedicao.status=status;
      expedicao.atualizadoEm=new Date().toISOString();
      if(status === 'enviado') expedicao.enviadoEm=expedicao.atualizadoEm;
      renderExpedicao();
    } else if(typeof firebaseAtualizarStatusExpedicao === 'function'){
      await firebaseAtualizarStatusExpedicao(id, status);
    } else {
      expedicao.status=status;
      expedicao.atualizadoEm=new Date().toISOString();
      if(status === 'enviado') expedicao.enviadoEm=expedicao.atualizadoEm;
      renderExpedicao();
    }
  }catch(err){
    console.error(err);
    alert('Não foi possível atualizar o status da expedição.');
  }
}

novaExpedicaoBtn?.addEventListener('click', abrirExpedicaoModal);
fecharExpedicaoModal?.addEventListener('click', fecharModalExpedicao);
cancelarExpedicao?.addEventListener('click', fecharModalExpedicao);
expedicaoModal?.addEventListener('click', e=>{ if(e.target === expedicaoModal) fecharModalExpedicao(); });
expedicaoForm?.addEventListener('submit', salvarExpedicao);
fecharConferenciaModal?.addEventListener('click', fecharModalConferencia);
cancelarConferencia?.addEventListener('click', fecharModalConferencia);
expedicaoConferenciaModal?.addEventListener('click', e=>{ if(e.target === expedicaoConferenciaModal) fecharModalConferencia(); });
expedicaoConferenciaForm?.addEventListener('submit', registrarConferenciaExpedicao);
fecharRomaneioModal?.addEventListener('click', fecharModalRomaneio);
fecharRomaneioBtn?.addEventListener('click', fecharModalRomaneio);
expedicaoRomaneioModal?.addEventListener('click', e=>{ if(e.target === expedicaoRomaneioModal) fecharModalRomaneio(); });
imprimirRomaneioBtn?.addEventListener('click', imprimirRomaneioExpedicao);

const SETORES_POR_SEGMENTO = {
  metalmecanica:['Usinagem','Solda','Pintura','Expedição'],
  plastico:['Injeção','Acabamento','Montagem','Expedição'],
  alimentos:['Mistura','Envase','Rotulagem','Expedição e frio'],
  papel:['Impressão','Corte e vinco','Acabamento','Expedição'],
  quimica:['Pesagem','Tanques','Envase e laboratório','Expedição'],
};
const CATALOGO_MAQUINAS_PLANTA = {
  metalmecanica:{
    injecao:[['Centro de usinagem CNC','CNC','CNC','usinagem'],['Torno CNC','TOR','Torno CNC','torno'],['Retífica industrial','RET','Retífica','retifica'],['Furadeira radial','FUR','Furadeira radial','furadeira']],
    acabamento:[['Célula de solda robotizada','SOL','Solda robotizada','solda'],['Estação MIG/TIG','MIG','Estação MIG/TIG','bancada'],['Corte a plasma','PLA','Corte a plasma','corte']],
    montagem:[['Cabine de pintura','PIN','Cabine de pintura','pintura'],['Lavadora industrial de peças','LAV','Lavadora industrial','lavadora'],['Prensa hidráulica','PRE','Prensa hidráulica','prensa']],
    expedicao:[['Doca de expedição','DOC','Doca de expedição','expedicao'],['Esteira de roletes','EST','Esteira de roletes','esteira'],['Empilhadeira elétrica','EMP','Empilhadeira','empilhadeira']],
  },
  plastico:{
    injecao:[['Injetora de termoplástico','INJ','Injetora','injetora'],['Extrusora de polímeros','EXT','Extrusora','extrusora'],['Sopradora industrial','SOP','Sopradora','sopradora']],
    acabamento:[['Moinho granulador','MOL','Moinho granulador','moinho'],['Rebarbadora de peças','REB','Rebarbadora','corte'],['Impressora tampográfica','TAM','Impressora tampográfica','tampografia']],
    montagem:[['Prensa de montagem','PRE','Prensa de montagem','prensa'],['Bancada de montagem','BAN','Bancada de montagem','bancada'],['Soldadora ultrassônica','SOL','Soldadora ultrassônica','solda']],
    expedicao:[['Doca de expedição','DOC','Doca de expedição','expedicao'],['Esteira de caixas','EST','Esteira de caixas','esteira'],['Paletizadora','PAL','Paletizadora','paletizadora']],
  },
  alimentos:{
    injecao:[['Misturador industrial','MIS','Misturador','misturador'],['Tacho encamisado','TAC','Tacho encamisado','tacho'],['Pasteurizador','PAS','Pasteurizador','pasteurizador']],
    acabamento:[['Envasadora automática','ENV','Envasadora','envasadora'],['Tampadora de embalagens','TAM','Tampadora','tampadora'],['Seladora industrial','SEL','Seladora','seladora']],
    montagem:[['Rotuladora automática','ROT','Rotuladora','rotuladora'],['Inspecionadora de embalagens','INS','Inspecionadora','inspecao'],['Esteira sanitária','EST','Esteira sanitária','esteira']],
    expedicao:[['Câmara fria','CAM','Câmara fria','camara'],['Esteira de caixas','EST','Esteira de caixas','esteira'],['Paletizadora','PAL','Paletizadora','paletizadora']],
  },
  papel:{
    injecao:[['Impressora flexográfica','IMP','Impressora flexográfica','impressao'],['Impressora offset','OFF','Impressora offset','offset'],['Impressora digital industrial','DIG','Impressora digital','impressoraDigital']],
    acabamento:[['Cortadora e vinco rotativa','COR','Corte e vinco','corteRotativo'],['Guilhotina industrial','GUI','Guilhotina','corte'],['Onduladeira de papelão','OND','Onduladeira','onduladeira']],
    montagem:[['Coladeira de caixas','COL','Coladeira de caixas','coladeira'],['Dobradeira de embalagens','DOB','Dobradeira','dobradeira'],['Grampeadeira de caixas','GRA','Grampeadeira de caixas','grampeadeira']],
    expedicao:[['Doca de expedição','DOC','Doca de expedição','expedicao'],['Esteira de fardos','EST','Esteira de fardos','esteira'],['Paletizadora','PAL','Paletizadora','paletizadora']],
  },
  quimica:{
    injecao:[['Balança de pesagem industrial','BAL','Balança industrial','balanca'],['Dosadora de líquidos','DOS','Dosadora','dosadora'],['Balança de plataforma','PLA','Balança de plataforma','plataforma']],
    acabamento:[['Reator com agitador','REA','Reator industrial','reator'],['Tanque misturador','MIS','Tanque misturador','misturador'],['Filtro prensa','FIL','Filtro prensa','filtro']],
    montagem:[['Envasadora de produtos químicos','ENV','Envasadora química','envasadora'],['Cabine de exaustão laboratorial','CAB','Cabine de exaustão','exaustao'],['Bancada de análise','LAB','Bancada de análise','bancada']],
    expedicao:[['Doca para produtos químicos','DOC','Doca química','expedicao'],['Bomba de carregamento','BOM','Bomba de carregamento','bomba'],['Esteira de bombonas','EST','Esteira de bombonas','esteira']],
  },
};
function catalogoDoSetor(id){
  const segmento=CATALOGO_MAQUINAS_PLANTA[getTipoSegmento()] || CATALOGO_MAQUINAS_PLANTA.metalmecanica;
  return segmento[id] || [];
}
function abrirModalMapa(id){
  const modal=document.getElementById(id);
  if(!modal) return;
  modal.classList.add('active'); modal.setAttribute('aria-hidden','false');
}
function fecharModalMapa(id){
  const modal=document.getElementById(id);
  modal?.classList.remove('active'); modal?.setAttribute('aria-hidden','true');
}
function operadorPodeEditarPlanta(){ return Boolean(userPodeApontar || userPodeGerir); }
function maquinaEhEditavelNoMapa(maquina){ return maquina?.editavelNoMapa === true; }
function prepararControlesMapa(){
  const pode=operadorPodeEditarPlanta();
  document.querySelectorAll('.map-edit-actions button').forEach(button=>button.classList.toggle('hidden-by-role',!pode));
  const hint=document.getElementById('mapaEdicaoHint');
  hint?.classList.toggle('hidden-by-role',!pode);
  if(hint) hint.textContent='Máquinas existentes são fixas. Arraste apenas máquinas adicionadas.';
  const setores=getLayoutAtivo().setores;
  const opcoes=setores.map(area=>'<option value="'+escapeHtml(area.id)+'">'+escapeHtml(area.label)+'</option>').join('');
  if(!document.getElementById('mapaMaquinaModal').classList.contains('active')){
    document.getElementById('mapaMaquinaSetor').innerHTML=opcoes;
    atualizarCatalogoMaquinaPlanta();
  }
  document.getElementById('mapaExpansaoSetor').innerHTML=opcoes;
}
function atualizarCatalogoMaquinaPlanta(){
  const setor=document.getElementById('mapaMaquinaSetor')?.value || getLayoutAtivo().setores[0]?.id;
  const lista=catalogoDoSetor(setor);
  const select=document.getElementById('mapaMaquinaTipo');
  if(!select) return;
  select.innerHTML=lista.map(item=>'<option value="'+escapeHtml(item[1])+'">'+escapeHtml(item[0])+'</option>').join('');
  selecionarTipoMaquinaPlanta();
}
function gerarCodigoMaquina(prefixo){
  const usados=new Set(MAQUINAS.map(maquina=>maquina.id));
  let numero=1, codigo='';
  do {codigo=prefixo+'-'+String(numero).padStart(2,'0');numero++;} while(usados.has(codigo));
  return codigo;
}
function tipoMaquinaSelecionado(){
  const setor=document.getElementById('mapaMaquinaSetor')?.value;
  const tipo=document.getElementById('mapaMaquinaTipo')?.value;
  return catalogoDoSetor(setor).find(item=>item[1]===tipo);
}
function selecionarTipoMaquinaPlanta(){
  const item=tipoMaquinaSelecionado();
  if(!item) return;
  const codigo=gerarCodigoMaquina(item[1]);
  document.getElementById('mapaMaquinaCodigo').value=codigo;
  document.getElementById('mapaMaquinaNome').value=item[2]+' '+codigo.split('-').at(-1);
  atualizarPreviaMaquinaPlanta();
}
function atualizarPreviaMaquinaPlanta(){
  const item=tipoMaquinaSelecionado();
  const canvas=document.getElementById('mapaMaquinaPrevia');
  if(!item || !canvas || !canvas.clientWidth) return;
  const {c,w,h}=canvasMaquinaSetup(canvas);
  c.clearRect(0,0,w,h);
  desenharMaquinaVoando(c,w,h,{tipo:item[2],visual:item[3],status:'livre'},725);
}
function abrirAdicionarMaquinaPlanta(){
  if(!operadorPodeEditarPlanta()) return;
  prepararControlesMapa();
  document.getElementById('mapaMaquinaEmpresa').textContent=empresaData?.nome || 'Empresa conectada';
  document.getElementById('mapaMaquinaMsg').textContent='';
  document.getElementById('mapaMaquinaStatus').value='livre';
  ['Operador','Produto','Capacidade','Fabricante','Modelo','Observacao'].forEach(campo=>{const el=document.getElementById('mapaMaquina'+campo);if(el)el.value='';});
  abrirModalMapa('mapaMaquinaModal');
  atualizarPreviaMaquinaPlanta();
}
function abrirExpandirSetorPlanta(){
  if(!operadorPodeEditarPlanta()) return;
  prepararControlesMapa();
  document.getElementById('mapaExpansaoMsg').textContent='';
  document.getElementById('mapaExpansaoLargura').value='0';
  document.getElementById('mapaExpansaoProfundidade').value='0';
  atualizarResumoExpansao();
  abrirModalMapa('mapaExpansaoModal');
}
function renderMapaAtualizado(){
  renderSidebar();
  if(ctx) drawMapa();
}
document.getElementById('adicionarMaquinaPlantaBtn')?.addEventListener('click',abrirAdicionarMaquinaPlanta);
document.getElementById('expandirSetorBtn')?.addEventListener('click',abrirExpandirSetorPlanta);
document.getElementById('mapaMaquinaSetor')?.addEventListener('change',atualizarCatalogoMaquinaPlanta);
document.getElementById('mapaMaquinaTipo')?.addEventListener('change',selecionarTipoMaquinaPlanta);
const previaMaquinaCanvas=document.getElementById('mapaMaquinaPrevia');
if(previaMaquinaCanvas && typeof ResizeObserver==='function'){
  new ResizeObserver(atualizarPreviaMaquinaPlanta).observe(previaMaquinaCanvas);
}
function atualizarResumoExpansao(){
  const setor=document.getElementById('mapaExpansaoSetor')?.value;
  const area=getLayoutAtivo().setores.find(item=>item.id===setor);
  const resumo=document.getElementById('mapaExpansaoResumo');
  if(!area||!resumo)return;
  const atual=area.expansao;
  resumo.textContent=resumoExpansaoAtual(area.label,atual.modulosLargura,atual.modulosProfundidade);
}
function resumoExpansaoAtual(label,width,depth){
  const total=width+depth;
  if(total){
    const direcoes=[];
    if(width) direcoes.push('+'+width+' '+(width===1?'m\u00f3dulo':'m\u00f3dulos')+' \u00e0 direita');
    if(depth) direcoes.push('+'+depth+' '+(depth===1?'m\u00f3dulo':'m\u00f3dulos')+' abaixo');
    return label+': '+direcoes.join(' e ')+' (expansao registrada).';
  }
  return label+': sem expansao ainda.';
  return label+': '+(total?total+' módulo'+(total===1?'':'s')+' já adicionado'+(total===1?'':'s'):'sem expansão ainda')+'.';
}
document.getElementById('mapaExpansaoSetor')?.addEventListener('change',atualizarResumoExpansao);
document.querySelectorAll('[data-fechar-mapa-modal]').forEach(button=>button.addEventListener('click',()=>fecharModalMapa(button.dataset.fecharMapaModal)));
document.querySelectorAll('.modal-backdrop[id^="mapa"]')?.forEach(modal=>modal.addEventListener('click',event=>{if(event.target===modal) fecharModalMapa(modal.id);}));
document.getElementById('mapaMaquinaForm')?.addEventListener('submit',async event=>{
  event.preventDefault();
  const msg=document.getElementById('mapaMaquinaMsg');
  const codigo=document.getElementById('mapaMaquinaCodigo').value.trim().toUpperCase();
  const nome=document.getElementById('mapaMaquinaNome').value.trim();
  const setor=document.getElementById('mapaMaquinaSetor').value;
  if(!/^[A-Z0-9_-]{2,18}$/.test(codigo)){msg.textContent='Use um código curto, com letras, números ou hífen.';msg.className='form-msg error full';return;}
  if(MAQUINAS.some(maquina=>maquina.id===codigo)){msg.textContent='Esse código já está em uso nesta empresa.';msg.className='form-msg error full';return;}
  const operador=document.getElementById('mapaMaquinaOperador').value.trim();
  const status=document.getElementById('mapaMaquinaStatus').value;
  const item=tipoMaquinaSelecionado();
  if(!item){msg.textContent='Selecione uma máquina do setor.';msg.className='form-msg error full';return;}
  const maquina={id:codigo,nome,tipo:item[2],setor,status,ordem:'-',produto:document.getElementById('mapaMaquinaProduto').value.trim()||'-',prog:0,op:operador||'-',operador,capacidade:document.getElementById('mapaMaquinaCapacidade').value.trim(),fabricante:document.getElementById('mapaMaquinaFabricante').value.trim(),modelo:document.getElementById('mapaMaquinaModelo').value.trim(),observacao:document.getElementById('mapaMaquinaObservacao').value.trim(),visual:item[3],editavelNoMapa:true,posicaoManual:false,criadaEm:new Date().toISOString(),criadaPorNome:currentUserName};
  const posicao=montarPosicoesMaquinas(getLayoutAtivo(),[...MAQUINAS,maquina]).get(maquina.id);
  if(!posicao){msg.textContent='Este setor precisa de mais espaço. Expanda o setor no mapa e tente novamente.';msg.className='form-msg error full';return;}
  const posicaoBase=positionToPlantBase(posicao.rx,posicao.ry,setor);
  maquina.rx=posicaoBase.rx;maquina.ry=posicaoBase.ry;
  const submit=event.submitter; if(submit) submit.disabled=true;
  msg.textContent='Salvando máquina na planta…';msg.className='form-msg full';
  try{
    if(typeof firebaseSalvarMaquinaPlanta!=='function') throw new Error('Conecte-se à empresa para salvar uma máquina.');
    await firebaseSalvarMaquinaPlanta(maquina);
    if(!MAQUINAS.some(item=>item.id===maquina.id)) MAQUINAS.push(maquina);
    prepararControlesMapa();renderMapaAtualizado();renderMachineStatus();renderDashboardOperations(APONTAMENTOS);
    fecharModalMapa('mapaMaquinaModal');
  }catch(error){msg.textContent=error.message || 'Não foi possível salvar a máquina.';msg.className='form-msg error full';}
  finally{if(submit) submit.disabled=false;}
});
document.getElementById('mapaExpansaoForm')?.addEventListener('submit',async event=>{
  event.preventDefault();
  const msg=document.getElementById('mapaExpansaoMsg');
  const setor=document.getElementById('mapaExpansaoSetor').value;
  const largura=Number(document.getElementById('mapaExpansaoLargura').value)||0;
  const profundidade=Number(document.getElementById('mapaExpansaoProfundidade').value)||0;
  if(!largura && !profundidade){msg.textContent='Escolha ao menos um módulo para ampliar o setor.';msg.className='form-msg error full';return;}
  const expansoes={...(LAYOUT_PLANTA.expansoes || {})};
  const atual=expansoes[setor] || {largura:0,profundidade:0};
  if((Number(atual.largura)||0)+largura>8 || (Number(atual.profundidade)||0)+profundidade>8){msg.textContent='Este setor já atingiu o limite de oito módulos por direção.';msg.className='form-msg error full';return;}
  expansoes[setor]={largura:(Number(atual.largura)||0)+largura,profundidade:(Number(atual.profundidade)||0)+profundidade};
  const novoLayout={...LAYOUT_PLANTA,expansoes,atualizadoEm:new Date().toISOString()};
  const submit=event.submitter;if(submit)submit.disabled=true;
  msg.textContent='Atualizando desenho da planta…';msg.className='form-msg full';
  try{
    if(typeof firebaseSalvarExpansaoPlanta!=='function') throw new Error('Conecte-se à empresa para salvar a expansão.');
    await firebaseSalvarExpansaoPlanta(novoLayout);
    LAYOUT_PLANTA=novoLayout;renderMapaAtualizado();
    fecharModalMapa('mapaExpansaoModal');
  }catch(error){msg.textContent=error.message || 'Não foi possível salvar a expansão.';msg.className='form-msg error full';}
  finally{if(submit)submit.disabled=false;}
});

function aplicarTemaDashboard(){
  const cores=CORES_SEGMENTO[getTipoSegmento()] || CORES_SEGMENTO.plastico;
  const raiz=document.documentElement;
  raiz.style.setProperty('--accent',cores.principal);
  raiz.style.setProperty('--accent2',cores.apoio);
  raiz.style.setProperty('--accent-dim',`color-mix(in srgb,${cores.principal} 12%,transparent)`);
  const dashboard=document.getElementById('view-dashboard');
  if(dashboard) dashboard.style.setProperty('--dashboard-accent',cores.principal);
}

function productionHistory(apontamentos, agora = new Date()){
  const dataLocal = new Intl.DateTimeFormat('pt-BR', {
    timeZone:'America/Sao_Paulo', day:'2-digit', month:'2-digit', year:'numeric',
  });
  const [dia, mes, ano] = dataLocal.format(agora).split('/').map(Number);
  const dias = new Map();
  for(let offset = 6; offset >= 0; offset--){
    const data = new Date(Date.UTC(ano, mes - 1, dia - offset, 12));
    dias.set(dataLocal.format(data), {quantidade:0, refugo:0, registros:0});
  }
  for(const apontamento of apontamentos){
    if(apontamento.produzido == null || String(apontamento.produzido).trim() === '') continue;
    const quantidade = Number(apontamento.produzido);
    const data = new Date(apontamento.criadoEm ?? NaN);
    if(!Number.isFinite(quantidade) || quantidade < 0 || !Number.isFinite(data.getTime())) continue;
    const registro = dias.get(dataLocal.format(data));
    if(!registro) continue;
    const refugo = Number(apontamento.refugo);
    registro.quantidade += quantidade;
    if(Number.isFinite(refugo) && refugo >= 0) registro.refugo += refugo;
    registro.registros++;
  }
  return [...dias.entries()];
}

function renderDashboardOperations(apontamentos){
  const dias = productionHistory(apontamentos);
  const formatar = valor=>valor.toLocaleString('pt-BR');
  const hoje = dias.at(-1)[1];
  const totalRegistros = dias.reduce((total, [, dia])=>total + dia.registros, 0);
  document.getElementById('kpi-prod').textContent = hoje.registros ? formatar(hoje.quantidade) : '–';
  document.getElementById('kpi-prod-d').textContent = hoje.registros ? 'registrado em apontamentos' : 'sem apontamentos hoje';
  document.getElementById('dashStockBelow').textContent = ESTOQUE.filter(e=>Number(e.qtd) < Number(e.min)).length;
  document.getElementById('dashShipChecking').textContent = EXPEDICOES.filter(e=>e.status === 'conferencia').length;
  document.getElementById('dashShipReady').textContent = expedicaoResumo().prontos;
  document.getElementById('erpProductionCaption').textContent = 'Últimos 7 dias · apontamentos de produção' + (apontamentos.some(registro=>registro.demonstracao) ? ' · inclui amostra demonstrativa' : '');
  document.getElementById('erpProductionConfirmation').textContent = hoje.registros
    ? 'Hoje · ' + hoje.registros + (hoje.registros === 1 ? ' apontamento' : ' apontamentos') + ' · Refugo registrado: ' + formatar(hoje.refugo)
    : 'Sem apontamentos de produção hoje.';
  const chart = document.getElementById('barChart');
  if(!totalRegistros){
    chart.innerHTML = '<p class="chart-empty">Nenhum apontamento de produção no período.</p>';
    return;
  }

  const limite = Math.max(...dias.map(([, dia])=>dia.quantidade), 1);
  chart.innerHTML = '<ul class="bar-chart">' + dias.map(([data, dia], indice)=>{
    const atual = indice === dias.length - 1;
    return '<li class="bar-col' + (atual ? ' current' : '') + '">' +
      '<strong class="bar-value">' + (dia.registros ? formatar(dia.quantidade) : '–') + '</strong>' +
      '<div class="bar-track" aria-hidden="true"><div class="bar-fill" style="height:' + (100 * dia.quantidade / limite) + '%"></div></div>' +
      '<span class="bar-lbl">' + (atual ? 'Hoje' : data.slice(0,5)) + '</span></li>';
  }).join('') + '</ul>';
}

function formatarDataHora(valor){
  const data=new Date(valor);
  if(!Number.isFinite(data.getTime())) return 'Horário não informado';
  return new Intl.DateTimeFormat('pt-BR',{dateStyle:'short',timeStyle:'short',timeZone:'America/Sao_Paulo'}).format(data);
}
function renderPassagemTurno(){
  const container=document.getElementById('passagemTurnoContent');if(!container) return;
  const ultimo=[...TURNOS_ENCERRADOS].sort((a,b)=>String(b.encerradoEm||'').localeCompare(String(a.encerradoEm||'')))[0];
  if(!ultimo){
    container.innerHTML='<div class="passagem-turno-empty">Nenhum turno foi encerrado ainda. Ao finalizar, registre pendências e o responsável da próxima equipe para garantir uma passagem segura.</div>';
    return;
  }
  const resumo=ultimo.resumo||{};
  const pendencias=String(ultimo.pendencias||'').trim()||'Nenhuma pendência registrada.';
  const proximo=String(ultimo.proximoResponsavel||'').trim()||'Não informado';
  container.innerHTML=`<div class="passagem-turno-grid">
    <div class="passagem-turno-meta"><b>Turno ${escapeHtml(ultimo.turno||'-')} encerrado</b><span>${escapeHtml(formatarDataHora(ultimo.encerradoEm))}<br>por ${escapeHtml(ultimo.encerradoPorNome||'Usuário não informado')}<br>Próximo: ${escapeHtml(proximo)}</span></div>
    <div class="passagem-turno-pendencias"><strong>Pendências para a próxima equipe</strong><span>${escapeHtml(pendencias)}</span></div>
    <div class="passagem-turno-kpis"><div class="passagem-turno-kpi"><b>${Number(resumo.operando)||0}</b><span>operando</span></div><div class="passagem-turno-kpi"><b>${Number(resumo.parada)||0}</b><span>paradas</span></div><div class="passagem-turno-kpi"><b>${Number(resumo.ordens)||0}</b><span>OPs abertas</span></div></div>
  </div>`;
}

function renderMachineStatus(){
  const total = MAQUINAS.length;
  const counts = {operando:0, setup:0, parada:0, inativo:0};
  for(const {status} of MAQUINAS){
    counts[Object.hasOwn(counts, status) ? status : 'inativo']++;
  }

  const estados = [
    ['Operando', counts.operando, 'operando'],
    ['Setup', counts.setup, 'setup'],
    ['Parada', counts.parada, 'parada'],
    ['Inativo', counts.inativo, 'inativo'],
  ];
  let acumulado = 0;
  const fatias = estados.map(([, quantidade, status])=>{
    const inicio = acumulado;
    acumulado += quantidade;
    return 'var(--machine-' + status + ') ' + (100 * inicio / (total || 1)) + '% ' + (100 * acumulado / (total || 1)) + '%';
  });
  document.getElementById('machineStatusRing').style.background = total ? 'conic-gradient(' + fatias.join(', ') + ')' : '';
  document.getElementById('machineStatusTotal').textContent = total;
  document.getElementById('machineStatusList').innerHTML = estados.map(([rotulo, quantidade, status])=>
    '<li class="machine-status-row"><span class="machine-status-dot" style="background:var(--machine-' + status + ')" aria-hidden="true"></span>' +
    '<span>' + rotulo + '</span><strong>' + quantidade + '</strong></li>'
  ).join('');
}

/* ── POWER BI ──
   O link é salvo separadamente por empresa neste navegador. O relatório e suas
   permissões continuam hospedados e protegidos pelo Power BI. */
const powerBiCard = document.getElementById('powerBiCard');
const powerBiFrame = document.getElementById('powerBiFrame');
const powerBiEmbedContainer = document.getElementById('powerBiEmbedContainer');
const abrirPowerBiLink = document.getElementById('abrirPowerBiLink');
const powerBiModal = document.getElementById('powerBiModal');
const powerBiForm = document.getElementById('powerBiForm');
const powerBiUrl = document.getElementById('powerBiUrl');
const powerBiEmbedToken = document.getElementById('powerBiEmbedToken');
const powerBiFormMsg = document.getElementById('powerBiFormMsg');
let powerBiEmbedKey = '';
function powerBiStorageKey(){ return `ari-powerbi-embed-v1-${empresaToken || 'demo'}`; }
function powerBiTokenStorageKey(){ return `ari-powerbi-token-v1-${empresaToken || 'demo'}`; }

function getPowerBiUrl(){
  if(empresaData?.powerBiUrl) return empresaData.powerBiUrl;
  try { return localStorage.getItem(powerBiStorageKey()) || ''; }
  catch (_) { return ''; }
}

function getPowerBiEmbedToken(){
  if(empresaData?.powerBiEmbedToken) return empresaData.powerBiEmbedToken;
  try { return sessionStorage.getItem(powerBiTokenStorageKey()) || ''; }
  catch (_) { return ''; }
}

function isPowerBiEmbedUrl(value){
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && url.hostname === 'app.powerbi.com' &&
      (url.pathname.startsWith('/reportEmbed') || url.pathname.startsWith('/view'));
  } catch (_) { return false; }
}

function getPowerBiEmbedReportId(url){
  try { return new URL(url).searchParams.get('reportId') || ''; }
  catch (_) { return ''; }
}

function powerBiThemeDaEmpresa(){
  const cores=CORES_SEGMENTO[getTipoSegmento()] || CORES_SEGMENTO.plastico;
  return {
    name:'AriLine '+(empresaData?.nome || 'Empresa'),
    dataColors:[cores.principal,cores.apoio,'#1FAE72','#C99A1A','#C03030','#5A8070'],
    background:'#FFFFFF', foreground:'#0F1923', tableAccent:cores.principal,
    visualStyles:{'*':{'*':{title:[{color:{solid:{color:'#0F1923'}}}]}}}
  };
}

function limparPowerBiEmbedded(){
  if(powerBiEmbedContainer && window.powerbi?.reset) window.powerbi.reset(powerBiEmbedContainer);
  powerBiEmbedKey='';
}

function renderPowerBi(){
  if(!powerBiCard || !powerBiFrame) return;
  const url = getPowerBiUrl();
  const connected = isPowerBiEmbedUrl(url);
  powerBiCard.classList.toggle('connected', connected);
  powerBiCard.classList.remove('embedded-themed');
  if(connected){
    if(abrirPowerBiLink) abrirPowerBiLink.href = url;
    const token=String(getPowerBiEmbedToken()).trim();
    const reportId=getPowerBiEmbedReportId(url);
    const modelos=window['powerbi-client']?.models || window.models;
    const chave=[url,token,getTipoSegmento()].join('|');
    if(token && reportId && powerBiEmbedContainer && window.powerbi?.embed && modelos){
      if(powerBiEmbedKey!==chave){
        limparPowerBiEmbedded();
        try {
          window.powerbi.embed(powerBiEmbedContainer,{
            type:'report', id:reportId, embedUrl:url, accessToken:token,
            tokenType:modelos.TokenType.Embed,
            settings:{panes:{filters:{visible:false},pageNavigation:{visible:false}}},
            theme:{themeJson:powerBiThemeDaEmpresa()}
          });
          powerBiEmbedKey=chave;
          powerBiFrame.removeAttribute('src');
          powerBiCard.classList.add('embedded-themed');
        } catch (error) { console.error('Não foi possível aplicar o tema do Power BI:',error); }
      } else powerBiCard.classList.add('embedded-themed');
    } else {
      limparPowerBiEmbedded();
      if(powerBiFrame.getAttribute('src') !== url) powerBiFrame.src = url;
    }
  } else {
    abrirPowerBiLink?.removeAttribute('href');
    limparPowerBiEmbedded();
    powerBiFrame.removeAttribute('src');
  }
}

function abrirPowerBiModal(){
  if(!powerBiModal) return;
  powerBiUrl.value = getPowerBiUrl();
  powerBiEmbedToken.value = getPowerBiEmbedToken();
  powerBiFormMsg.textContent = '';
  powerBiModal.classList.add('active');
  powerBiModal.setAttribute('aria-hidden','false');
  setTimeout(()=>powerBiUrl.focus(), 30);
}

function fecharPowerBiModal(){
  if(!powerBiModal) return;
  powerBiModal.classList.remove('active');
  powerBiModal.setAttribute('aria-hidden','true');
}

async function salvarPowerBi(event){
  event.preventDefault();
  const url = powerBiUrl.value.trim();
  const embedToken = powerBiEmbedToken.value.trim();
  if(!isPowerBiEmbedUrl(url)){
    powerBiFormMsg.textContent = 'Informe um link seguro do Power BI (app.powerbi.com/reportEmbed ou /view).';
    powerBiFormMsg.className = 'form-msg error';
    return;
  }
  try {
    if(typeof firebaseSalvarPowerBiUrl === 'function') await firebaseSalvarPowerBiUrl(url);
    empresaData = { ...(empresaData || {}), powerBiUrl: url, powerBiEmbedToken: embedToken };
    try { localStorage.setItem(powerBiStorageKey(), url); sessionStorage.setItem(powerBiTokenStorageKey(),embedToken); } catch (_) {}
    renderPowerBi();
    fecharPowerBiModal();
  } catch (erro) {
    powerBiFormMsg.textContent = erro.message || 'Nao foi possivel salvar a configuracao.';
    powerBiFormMsg.className = 'form-msg error';
  }
}

async function removerPowerBi(){
  try {
    if(typeof firebaseRemoverPowerBiUrl === 'function') await firebaseRemoverPowerBiUrl();
    empresaData = { ...(empresaData || {}), powerBiUrl: '', powerBiEmbedToken: '' };
    try { localStorage.removeItem(powerBiStorageKey()); sessionStorage.removeItem(powerBiTokenStorageKey()); } catch (_) {}
  } catch (erro) {
    powerBiFormMsg.textContent = erro.message || 'N\u00e3o foi poss\u00edvel remover a configura\u00e7\u00e3o.';
    powerBiFormMsg.className = 'form-msg error';
    return;
  }
  renderPowerBi();
  fecharPowerBiModal();
}

document.getElementById('editarPowerBiBtn')?.addEventListener('click', abrirPowerBiModal);
document.getElementById('conectarPowerBiBtn')?.addEventListener('click', abrirPowerBiModal);
document.getElementById('fecharPowerBiModal')?.addEventListener('click', fecharPowerBiModal);
document.getElementById('removerPowerBiBtn')?.addEventListener('click', removerPowerBi);
powerBiForm?.addEventListener('submit', salvarPowerBi);
powerBiModal?.addEventListener('click', event=>{ if(event.target === powerBiModal) fecharPowerBiModal(); });

/* ── SAIR ── */


function cargoLabel(cargo){
  return {gestores:'Gestor', administradores:'Administrador', admin:'Administrador', supervisores:'Supervisor', operadores:'Operador'}[cargo] || cargo || '-';
}

function podeAdministrarUsuarios(){
  return ['gestores','administradores','admin'].includes(userCargo);
}

function aplicarPermissoes(){
  userPodeGerir = userCargo === 'gestores' || userCargo === 'supervisores';
  userPodeApontar = userCargo === 'operadores' || userCargo === 'supervisores';
  const userPodeAdministrarUsuarios = podeAdministrarUsuarios();
  document.getElementById('encerrarTurnoBtn')?.classList.toggle('hidden-by-role', !(userPodeApontar || userPodeGerir));
  novaOrdemBtn?.classList.toggle('hidden-by-role', !userPodeGerir);
  novaExpedicaoBtn?.classList.toggle('hidden-by-role', !userPodeGerir);
  novoUsuarioBtn?.classList.toggle('hidden-by-role', !userPodeAdministrarUsuarios);
  document.querySelectorAll('.admin-only').forEach(el=>el.classList.toggle('hidden-by-role', !userPodeAdministrarUsuarios));
  if(!userPodeAdministrarUsuarios && document.getElementById('view-usuarios')?.classList.contains('active')){
    showView('dashboard', document.querySelector('[data-view="dashboard"]'));
  }
  renderUsuarios();
  renderExpedicao();
  atualizarUserMenu();
}

function atualizarUserMenu(){
  const setText = (id, value)=>{ const el=document.getElementById(id); if(el) el.textContent = value || '-'; };
  const cargo = cargoLabel(userCargo);
  const nome = currentUserName || '-';
  setText('userMenuName', nome);
  setText('userMenuRole', cargo);
  setText('userMenuNomeDetalhe', nome);
  setText('userMenuCargoDetalhe', cargo);
  setText('userMenuEmpresa', empresaData?.nome || document.getElementById('empNome')?.textContent || '-');
  setText('userMenuToken', empresaToken || document.getElementById('empToken')?.textContent || '-');
}

function toggleUserMenu(force){
  const menu=document.getElementById('userMenu');
  const btn=document.getElementById('userMenuBtn');
  if(!menu || !btn) return;
  const open = typeof force === 'boolean' ? force : !menu.classList.contains('open');
  menu.classList.toggle('open', open);
  btn.setAttribute('aria-expanded', String(open));
}

function abrirPerfil(){
  toggleUserMenu(false);
  alert('Perfil em desenvolvimento.');
}

function abrirDownload(){
  toggleUserMenu(false);
  alert('Download temporariamente inativo. Use o AriLine pelo navegador enquanto o instalador desktop está indisponível.');
}

const userMenuBtn = document.getElementById('userMenuBtn');
userMenuBtn?.addEventListener('click', e=>{ e.stopPropagation(); toggleUserMenu(); });
document.addEventListener('click', e=>{
  const wrap=document.querySelector('.user-menu-wrap');
  if(wrap && !wrap.contains(e.target)) toggleUserMenu(false);
});

/* USUARIOS */
const usuarioModal = document.getElementById('usuarioModal');
const usuarioForm = document.getElementById('usuarioForm');
const usuarioFormMsg = document.getElementById('usuarioFormMsg');
const novoUsuarioBtn = document.getElementById('novoUsuarioBtn');
const fecharUsuarioModal = document.getElementById('fecharUsuarioModal');
const cancelarUsuario = document.getElementById('cancelarUsuario');
const usuarioModalTitle = document.getElementById('usuarioModalTitle');
const usuarioSubmitBtn = document.getElementById('usuarioSubmitBtn');
const usuarioEmailInput = document.getElementById('usuarioEmail');
const usuarioSenhaInput = document.getElementById('usuarioSenha');
const usuarioSenhaField = document.getElementById('usuarioSenhaField');
const usuarioStatusField = document.getElementById('usuarioStatusField');
const usuarioStatusInput = document.getElementById('usuarioStatus');
const PLANO_LIMITES_USUARIOS = { basico: 5, profissional: 20, enterprise: 0 };
let usuarioEditandoUid = null;

function limiteUsuariosAtual(){
  const plano = ASSINATURA_EMPRESA?.plano || 'profissional';
  const limiteAssinatura = Number(ASSINATURA_EMPRESA?.limiteUsuarios);
  if(Number.isFinite(limiteAssinatura) && limiteAssinatura >= 0) return limiteAssinatura;
  return PLANO_LIMITES_USUARIOS[plano] ?? PLANO_LIMITES_USUARIOS.profissional;
}

function limiteUsuariosAtingido(){
  const limite = limiteUsuariosAtual();
  return limite > 0 && USUARIOS_EMPRESA.length >= limite;
}

function usuariosLimiteLabel(total){
  const limite = limiteUsuariosAtual();
  if(limite <= 0) return `${total} usuarios / ilimitado`;
  return `${total} / ${limite} usuarios`;
}

function usuarioStatusLabel(status){
  return {ativo:'Ativo', inativo:'Inativo', bloqueado:'Bloqueado'}[status] || status || 'Ativo';
}

function usuarioCriadoEmLabel(value){
  if(!value) return 'Sem data';
  const data = new Date(value);
  if(Number.isNaN(data.getTime())) return String(value);
  return data.toLocaleDateString('pt-BR');
}

function usuarioDataHoraLabel(value){
  if(!value) return 'Sem data';
  const data = typeof value === 'number' ? new Date(value) : new Date(value);
  if(Number.isNaN(data.getTime())) return String(value);
  return data.toLocaleString('pt-BR', { dateStyle:'short', timeStyle:'short' });
}

function usuarioEhAdministrador(cargo){
  return ['gestores','administradores','admin'].includes(cargo);
}

function totalAdminsAtivos(){
  return USUARIOS_EMPRESA.filter(u=>usuarioEhAdministrador(u.cargo) && (u.status || 'ativo') === 'ativo').length;
}

function setUsuariosTab(tab){
  const isAuditoria = tab === 'auditoria';
  document.getElementById('usuariosTabEquipe')?.classList.toggle('active', !isAuditoria);
  document.getElementById('usuariosTabAuditoria')?.classList.toggle('active', isAuditoria);
  document.getElementById('usuariosPanelEquipe')?.classList.toggle('active', !isAuditoria);
  document.getElementById('usuariosPanelAuditoria')?.classList.toggle('active', isAuditoria);
  if(isAuditoria) renderAuditoriaUsuarios();
}

function auditoriaAcaoLabel(acao){
  return {
    criacao_usuario: 'Usuario criado',
    edicao_usuario: 'Usuario editado',
    remocao_usuario: 'Usuario removido',
    inativacao_usuario: 'Usuario inativado',
    reativacao_usuario: 'Usuario reativado',
  }[acao] || acao || 'Acao registrada';
}

function auditoriaDiffLabel(log){
  const antes = log.antes || {};
  const depois = log.depois || {};
  const partes = [];
  if(antes.cargo && depois.cargo && antes.cargo !== depois.cargo){
    partes.push(`Cargo: ${cargoLabel(antes.cargo)} -> ${cargoLabel(depois.cargo)}`);
  }
  if(antes.status && depois.status && antes.status !== depois.status){
    partes.push(`Status: ${usuarioStatusLabel(antes.status)} -> ${usuarioStatusLabel(depois.status)}`);
  }
  if(antes.nome && depois.nome && antes.nome !== depois.nome){
    partes.push(`Nome: ${antes.nome} -> ${depois.nome}`);
  }
  return partes.join(' | ');
}

function renderAuditoriaUsuarios(){
  const list = document.getElementById('auditoriaUsuariosList');
  if(!list) return;
  if(!podeAdministrarUsuarios()){
    list.innerHTML = '<div class="usuarios-empty">Somente diretores/gestores podem acessar a auditoria.</div>';
    return;
  }
  const logs = [...AUDITORIA_USUARIOS].sort((a,b)=>{
    const da = new Date(a.criadoEm || a.editadoEm || a.removidoEm || 0).getTime() || 0;
    const db = new Date(b.criadoEm || b.editadoEm || b.removidoEm || 0).getTime() || 0;
    return db - da;
  });
  if(!logs.length){
    list.innerHTML = '<div class="usuarios-empty">Nenhum registro de auditoria encontrado.</div>';
    return;
  }
  list.innerHTML = logs.map(log=>{
    const diff = auditoriaDiffLabel(log);
    return `<div class="auditoria-item">
      <div class="auditoria-title">${escapeHtml(auditoriaAcaoLabel(log.acao))}: ${escapeHtml(log.usuarioNome || log.usuarioEmail || log.usuarioUid || '-')}</div>
      <div class="auditoria-meta">${escapeHtml(usuarioDataHoraLabel(log.criadoEm || log.editadoEm || log.removidoEm))} - Responsavel: ${escapeHtml(log.responsavelNome || log.responsavelUid || '-')}</div>
      ${diff ? `<div class="auditoria-diff">${escapeHtml(diff)}</div>` : ''}
    </div>`;
  }).join('');
}

function renderUsuarios(){
  const grid = document.getElementById('usuariosGrid');
  const count = document.getElementById('usuariosCount');
  const sub = document.getElementById('usuarios-sub');
  if(!grid) return;

  const lista = [...USUARIOS_EMPRESA].sort((a,b)=>String(a.nome || '').localeCompare(String(b.nome || '')));
  const limiteAtingido = limiteUsuariosAtingido();
  if(count) count.textContent = usuariosLimiteLabel(lista.length);
  if(sub) sub.textContent = limiteAtingido
    ? 'Capacidade maxima de usuarios alcancada para o plano atual.'
    : (empresaData ? `${empresaData.nome} - controle de acessos` : 'controle de acessos da empresa');
  novoUsuarioBtn?.toggleAttribute('disabled', limiteAtingido);

  if(!podeAdministrarUsuarios()){
    grid.innerHTML = '<div class="usuarios-empty">Somente diretores/gestores podem acessar o controle de usuarios.</div>';
    return;
  }

  if(!lista.length){
    grid.innerHTML = '<div class="usuarios-empty">Nenhum usuario vinculado a esta empresa ainda.</div>';
    return;
  }

  grid.innerHTML = lista.map(u=>`
    <div class="usuario-card">
      <div class="usuario-card-head">
        <div>
          <div class="usuario-nome">${escapeHtml(u.nome || u.email || 'Usuario')}</div>
          <div class="usuario-email">${escapeHtml(u.email || '-')}</div>
        </div>
        <div class="usuario-cargo">${escapeHtml(cargoLabel(u.cargo))}</div>
      </div>
      <div class="usuario-meta">
        <span>${escapeHtml(usuarioStatusLabel(u.status))}</span>
        <span>Criado em ${escapeHtml(usuarioCriadoEmLabel(u.criadoEm))}</span>
      </div>
      <div class="usuario-actions">
        <button class="btn-sm" type="button" data-edit-user="${escapeHtml(u.uid)}">Editar</button>
        ${u.uid === currentUser?.uid
          ? '<span class="usuario-self">Usuario atual</span>'
          : `<button class="btn-sm danger" type="button" data-remove-user="${escapeHtml(u.uid)}">Remover</button>`}
      </div>
    </div>
  `).join('');
}

function abrirUsuarioModal(){
  if(!podeAdministrarUsuarios() || !usuarioModal || !usuarioForm) return;
  if(limiteUsuariosAtingido()){
    alert('Capacidade maxima de usuarios alcancada para o plano atual.');
    return;
  }
  usuarioEditandoUid = null;
  usuarioForm.reset();
  if(usuarioModalTitle) usuarioModalTitle.textContent = 'Novo Usuario';
  if(usuarioSubmitBtn) usuarioSubmitBtn.innerHTML = '<i class="ph ph-check"></i> Criar usuario';
  if(usuarioEmailInput) usuarioEmailInput.readOnly = false;
  if(usuarioSenhaInput) usuarioSenhaInput.required = true;
  if(usuarioSenhaField) usuarioSenhaField.style.display = '';
  if(usuarioStatusField) usuarioStatusField.style.display = 'none';
  if(usuarioStatusInput) usuarioStatusInput.value = 'ativo';
  const empresaLabel = document.getElementById('usuarioEmpresaLabel');
  if(empresaLabel) empresaLabel.value = `${empresaData?.nome || 'Empresa'} - ${empresaToken || '-'}`;
  usuarioFormMsg.textContent = '';
  usuarioFormMsg.className = 'form-msg';
  usuarioModal.classList.add('active');
  usuarioModal.setAttribute('aria-hidden','false');
  setTimeout(()=>document.getElementById('usuarioNome')?.focus(), 30);
}

function abrirEditarUsuario(uid){
  if(!podeAdministrarUsuarios() || !usuarioModal || !usuarioForm) return;
  const usuario = USUARIOS_EMPRESA.find(u=>u.uid === uid);
  if(!usuario) return;
  usuarioEditandoUid = uid;
  usuarioForm.reset();
  if(usuarioModalTitle) usuarioModalTitle.textContent = 'Editar Usuario';
  if(usuarioSubmitBtn) usuarioSubmitBtn.innerHTML = '<i class="ph ph-check"></i> Salvar usuario';
  document.getElementById('usuarioNome').value = usuario.nome || '';
  document.getElementById('usuarioCargo').value = usuario.cargo || 'operadores';
  if(usuarioEmailInput){
    usuarioEmailInput.value = usuario.email || '';
    usuarioEmailInput.readOnly = true;
  }
  if(usuarioSenhaInput){
    usuarioSenhaInput.value = '';
    usuarioSenhaInput.required = false;
  }
  if(usuarioSenhaField) usuarioSenhaField.style.display = 'none';
  if(usuarioStatusField) usuarioStatusField.style.display = '';
  if(usuarioStatusInput) usuarioStatusInput.value = usuario.status || 'ativo';
  const empresaLabel = document.getElementById('usuarioEmpresaLabel');
  if(empresaLabel) empresaLabel.value = `${empresaData?.nome || 'Empresa'} - ${empresaToken || '-'}`;
  usuarioFormMsg.textContent = '';
  usuarioFormMsg.className = 'form-msg';
  usuarioModal.classList.add('active');
  usuarioModal.setAttribute('aria-hidden','false');
  setTimeout(()=>document.getElementById('usuarioNome')?.focus(), 30);
}

function fecharModalUsuario(){
  if(!usuarioModal) return;
  usuarioModal.classList.remove('active');
  usuarioModal.setAttribute('aria-hidden','true');
  usuarioEditandoUid = null;
}

novoUsuarioBtn?.addEventListener('click', abrirUsuarioModal);
fecharUsuarioModal?.addEventListener('click', fecharModalUsuario);
cancelarUsuario?.addEventListener('click', fecharModalUsuario);
usuarioModal?.addEventListener('click', e=>{ if(e.target === usuarioModal) fecharModalUsuario(); });

async function removerUsuario(uid){
  if(!podeAdministrarUsuarios()) return;
  if(uid === currentUser?.uid){
    alert('Voce nao pode remover o proprio usuario logado.');
    return;
  }
  const usuario = USUARIOS_EMPRESA.find(u=>u.uid === uid);
  if(!usuario) return;
  if(usuarioEhAdministrador(usuario.cargo) && (usuario.status || 'ativo') === 'ativo' && totalAdminsAtivos() <= 1){
    alert('Nao e possivel remover o ultimo gestor ativo da empresa.');
    return;
  }
  const label = usuario.nome || usuario.email || 'este usuario';
  const confirmar = confirm(`Remover ${label}? O acesso ao sistema sera bloqueado e a acao sera registrada em auditoria.`);
  if(!confirmar) return;
  if(typeof firebaseRemoverUsuarioEmpresa !== 'function'){
    alert('Firebase ainda nao esta pronto para remover usuarios.');
    return;
  }
  try{
    await firebaseRemoverUsuarioEmpresa(uid, usuario);
  }catch(err){
    console.error(err);
    alert(err.message || 'Nao foi possivel remover o usuario.');
  }
}

document.getElementById('usuariosGrid')?.addEventListener('click', e=>{
  const editBtn = e.target.closest('[data-edit-user]');
  if(editBtn){
    abrirEditarUsuario(editBtn.dataset.editUser);
    return;
  }
  const removeBtn = e.target.closest('[data-remove-user]');
  if(removeBtn) removerUsuario(removeBtn.dataset.removeUser);
});

document.querySelectorAll('[data-usuarios-tab]').forEach(btn=>{
  btn.addEventListener('click', ()=>setUsuariosTab(btn.dataset.usuariosTab));
});

usuarioForm?.addEventListener('submit', async e=>{
  e.preventDefault();
  if(!podeAdministrarUsuarios()) return;
  if(usuarioEditandoUid){
    if(typeof firebaseEditarUsuarioEmpresa !== 'function'){
      usuarioFormMsg.textContent = 'Firebase ainda nao esta pronto para editar usuarios.';
      usuarioFormMsg.className = 'form-msg error';
      return;
    }
    const usuarioAtual = USUARIOS_EMPRESA.find(u=>u.uid === usuarioEditandoUid);
    if(!usuarioAtual) return;
    const form = new FormData(usuarioForm);
    const usuarioEditado = {
      uid: usuarioEditandoUid,
      nome: String(form.get('nome') || '').trim(),
      cargo: String(form.get('cargo') || 'operadores'),
      status: String(form.get('status') || 'ativo'),
    };
    if(!usuarioEditado.nome){
      usuarioFormMsg.textContent = 'Informe o nome completo.';
      usuarioFormMsg.className = 'form-msg error';
      return;
    }
    const afetaAdmin = usuarioEhAdministrador(usuarioAtual.cargo) && (!usuarioEhAdministrador(usuarioEditado.cargo) || usuarioEditado.status !== 'ativo');
    if(afetaAdmin && totalAdminsAtivos() <= 1){
      usuarioFormMsg.textContent = 'Nao e possivel remover o ultimo gestor ativo da empresa.';
      usuarioFormMsg.className = 'form-msg error';
      return;
    }
    if(usuarioEditandoUid === currentUser?.uid && (!usuarioEhAdministrador(usuarioEditado.cargo) || usuarioEditado.status !== 'ativo')){
      usuarioFormMsg.textContent = 'Voce nao pode retirar seu proprio acesso de gestor.';
      usuarioFormMsg.className = 'form-msg error';
      return;
    }
    if((usuarioAtual.cargo !== usuarioEditado.cargo || usuarioAtual.status !== usuarioEditado.status) && !confirm('Confirmar alteracao de cargo/status deste usuario?')){
      return;
    }
    try{
      usuarioFormMsg.textContent = 'Salvando usuario...';
      usuarioFormMsg.className = 'form-msg';
      await firebaseEditarUsuarioEmpresa(usuarioEditado, usuarioAtual);
      usuarioFormMsg.textContent = 'Usuario atualizado.';
      usuarioFormMsg.className = 'form-msg success';
      setTimeout(fecharModalUsuario, 700);
    }catch(err){
      console.error(err);
      usuarioFormMsg.textContent = err.message || 'Nao foi possivel editar o usuario.';
      usuarioFormMsg.className = 'form-msg error';
    }
    return;
  }
  if(limiteUsuariosAtingido()){
    usuarioFormMsg.textContent = 'Capacidade maxima de usuarios alcancada para o plano atual.';
    usuarioFormMsg.className = 'form-msg error';
    return;
  }
  if(typeof firebaseCriarUsuarioEmpresa !== 'function'){
    usuarioFormMsg.textContent = 'Firebase ainda nao esta pronto para criar usuarios.';
    usuarioFormMsg.className = 'form-msg error';
    return;
  }

  const form = new FormData(usuarioForm);
  const novoUsuario = {
    nome: String(form.get('nome') || '').trim(),
    email: String(form.get('email') || '').trim(),
    senha: String(form.get('senha') || ''),
    cargo: String(form.get('cargo') || 'operadores'),
  };

  if(!novoUsuario.nome || !novoUsuario.email || novoUsuario.senha.length < 6){
    usuarioFormMsg.textContent = 'Informe nome, e-mail e senha com pelo menos 6 caracteres.';
    usuarioFormMsg.className = 'form-msg error';
    return;
  }

  try{
    usuarioFormMsg.textContent = 'Criando usuario...';
    usuarioFormMsg.className = 'form-msg';
    await firebaseCriarUsuarioEmpresa(novoUsuario);
    usuarioFormMsg.textContent = 'Usuario criado e vinculado a empresa.';
    usuarioFormMsg.className = 'form-msg success';
    setTimeout(fecharModalUsuario, 700);
  }catch(err){
    console.error(err);
    usuarioFormMsg.textContent = err.code === 'auth/email-already-in-use'
      ? 'Este e-mail ja esta cadastrado.'
      : (err.message || 'Nao foi possivel criar o usuario.');
    usuarioFormMsg.className = 'form-msg error';
  }
});


function gerarAlertas(){
  const estoqueBaixo = ESTOQUE.filter(e=>Number(e.qtd) < Number(e.min));
  const maquinasParadas = MAQUINAS.filter(m=>m.status === 'parada');
  const opsParadas = ORDENS.filter(o=>o.status === 'parada');
  const alertas = [];
  if(userPodeGerir){
    estoqueBaixo.forEach(e=>alertas.push({tipo:'Estoque minimo', texto:e.mat, sub:`${e.qtd} ${e.un} em estoque - minimo ${e.min}`, nivel:'critico'}));
  }
  maquinasParadas.forEach(m=>alertas.push({tipo:'Maquina parada', texto:`${m.id} - ${m.nome}`, sub:m.motivoParada || 'Sem motivo informado', nivel:'critico'}));
  opsParadas.forEach(o=>alertas.push({tipo:'OP parada', texto:o.id, sub:o.prod || o.produto, nivel:'critico'}));
  return alertas;
}

function renderAlertas(){
  const wrap=document.getElementById('alertasResumo');
  if(!wrap) return;
  const alertas = gerarAlertas();
  if(!alertas.length){
    wrap.innerHTML = `<div class="alert-item ok"><div class="alert-text">Nenhum alerta no momento</div></div>`;
    return;
  }
  wrap.innerHTML = alertas.slice(0,6).map(a=>`<div class="alert-item ${a.nivel}"><div class="alert-title">${a.tipo}</div><div class="alert-text">${a.texto}</div><div class="alert-sub">${a.sub || ''}</div></div>`).join('');
}

const maquinaModal=document.getElementById('maquinaModal');
const fecharMaquinaModal=document.getElementById('fecharMaquinaModal');
let maquinaDetalheAtual=null;
function statusLabel(status){ return {operando:'Operando',setup:'Setup',parada:'Parada',livre:'Livre',checklist:'Checklist'}[status] || status || '-'; }

let maquina3DAnim=null;

function canvasMaquinaSetup(canvas){
  const rect=canvas.getBoundingClientRect();
  const ratio=window.devicePixelRatio || 1;
  const width=Math.max(1, Math.floor(rect.width * ratio));
  const height=Math.max(1, Math.floor(rect.height * ratio));
  if(canvas.width!==width || canvas.height!==height){ canvas.width=width; canvas.height=height; }
  const c=canvas.getContext('2d');
  c.setTransform(ratio,0,0,ratio,0,0);
  return {c,w:rect.width,h:rect.height};
}

function projetarPonto3D(p, ang, escala, cx, cy, flutuar){
  const ca=Math.cos(ang), sa=Math.sin(ang);
  const x=p.x*ca - p.z*sa;
  const z=p.x*sa + p.z*ca;
  const y=p.y;
  const persp=1/(1 + (z + 260)/720);
  return { x:cx + x*escala*persp, y:cy + flutuar + y*escala*persp, z, persp };
}

function luminanciaFace(face){
  const a=face[0], b=face[1], c=face[2];
  const ux=b.x-a.x, uy=b.y-a.y, uz=b.z-a.z;
  const vx=c.x-a.x, vy=c.y-a.y, vz=c.z-a.z;
  const nx=uy*vz-uz*vy, ny=uz*vx-ux*vz, nz=ux*vy-uy*vx;
  const len=Math.hypot(nx,ny,nz) || 1;
  return Math.max(.28, Math.min(1, .55 + (nx*.28 - ny*.42 + nz*.62)/len*.45));
}

function corFace(base, luz, alpha=.98){
  const hex=base.replace('#','');
  const r=parseInt(hex.slice(0,2),16), g=parseInt(hex.slice(2,4),16), b=parseInt(hex.slice(4,6),16);
  return `rgba(${Math.round(r*luz)},${Math.round(g*luz)},${Math.round(b*luz)},${alpha})`;
}

function cubo3D(cx,cy,cz,w,h,d,base){
  const x=w/2, y=h/2, z=d/2;
  const p=[
    {x:cx-x,y:cy-y,z:cz-z},{x:cx+x,y:cy-y,z:cz-z},{x:cx+x,y:cy+y,z:cz-z},{x:cx-x,y:cy+y,z:cz-z},
    {x:cx-x,y:cy-y,z:cz+z},{x:cx+x,y:cy-y,z:cz+z},{x:cx+x,y:cy+y,z:cz+z},{x:cx-x,y:cy+y,z:cz+z}
  ];
  return [
    {pts:[p[0],p[1],p[2],p[3]],base}, {pts:[p[4],p[5],p[6],p[7]],base},
    {pts:[p[0],p[4],p[7],p[3]],base}, {pts:[p[1],p[5],p[6],p[2]],base},
    {pts:[p[0],p[1],p[5],p[4]],base}, {pts:[p[3],p[2],p[6],p[7]],base}
  ];
}

function desenharPoligono(c, pontos, fill, stroke){
  c.beginPath();
  pontos.forEach((p,i)=> i ? c.lineTo(p.x,p.y) : c.moveTo(p.x,p.y));
  c.closePath();
  c.fillStyle=fill;
  c.fill();
  c.strokeStyle=stroke;
  c.lineWidth=1;
  c.stroke();
}

const PECAS_VISUAIS_MAQUINA = {
  torno:[[0,12,0,225,58,92],[-75,-34,0,62,65,77],[65,-22,0,46,43,60],[0,-3,0,106,14,32]],
  retifica:[[0,21,0,210,57,100],[-48,-32,0,62,52,58],[46,-46,0,55,86,58],[5,-24,0,39,39,28]],
  furadeira:[[-65,-15,0,28,145,45],[-15,-82,0,111,24,38],[31,-42,0,14,64,14],[30,11,0,75,12,58]],
  bancada:[[0,-6,0,206,16,94],[-80,24,0,17,58,75],[80,24,0,17,58,75],[45,-29,0,45,29,44]],
  lavadora:[[0,1,0,200,100,106],[0,-9,-56,122,55,12],[76,-70,0,35,30,43]],
  prensa:[[-75,-16,0,24,123,87],[75,-16,0,24,123,87],[0,-80,0,176,25,92],[0,-45,0,38,54,39],[0,16,0,136,20,72]],
  esteira:[[0,12,0,236,21,82],[-85,34,0,18,35,75],[85,34,0,18,35,75],[0,-1,-39,226,9,9],[0,-1,39,226,9,9]],
  empilhadeira:[[-40,22,0,98,55,94],[11,-37,0,14,120,65],[-30,-75,0,81,12,76],[71,34,-22,104,11,14],[71,34,22,104,11,14]],
  injetora:[[-70,6,0,82,76,103],[37,-3,0,125,91,102],[59,-66,0,48,37,53],[12,-5,-56,61,48,10]],
  extrusora:[[-68,9,0,72,75,86],[32,-14,0,155,29,43],[-43,-47,0,24,45,27],[-43,-76,0,62,28,65],[103,6,0,25,54,62]],
  sopradora:[[0,-18,0,142,139,93],[-20,-15,-49,74,82,13],[40,-83,0,40,32,49],[85,16,0,64,27,65]],
  moinho:[[0,4,0,108,94,104],[0,-63,0,66,43,68],[0,-82,0,104,25,91],[76,26,0,44,43,51]],
  tampografia:[[-57,-15,0,39,96,70],[0,-62,0,145,23,63],[40,-35,0,26,45,27],[43,16,0,101,17,74]],
  misturador:[[0,-16,0,129,111,110],[0,-78,0,64,33,63],[0,-94,0,40,28,40],[77,25,0,35,39,43]],
  tacho:[[0,5,0,159,69,135],[0,-37,0,139,22,117],[-16,-77,0,29,61,32],[-83,34,0,21,36,85],[83,34,0,21,36,85]],
  pasteurizador:[[0,-2,0,167,95,85],[-79,-57,0,24,40,32],[79,-57,0,24,40,32],[0,-73,0,172,14,28]],
  envasadora:[[0,22,0,229,24,72],[-68,-34,0,21,89,83],[65,-34,0,21,89,83],[0,-78,0,158,23,90],[-33,-42,0,12,43,14],[28,-42,0,12,43,14]],
  tampadora:[[0,24,0,186,21,71],[0,-35,0,43,101,62],[0,-78,0,101,28,82],[0,-6,0,34,33,38]],
  seladora:[[0,18,0,224,28,91],[0,-26,0,108,71,101],[0,-44,-54,80,21,11]],
  rotuladora:[[0,20,0,219,23,79],[-58,-22,0,53,81,62],[9,-47,0,88,26,49],[55,-9,27,34,51,38]],
  inspecao:[[0,23,0,220,21,72],[-40,-24,0,15,88,77],[40,-24,0,15,88,77],[0,-67,0,103,19,80],[0,-49,-26,27,24,42]],
  camara:[[0,-17,0,184,137,126],[20,-18,-67,78,116,14],[48,-21,-77,12,59,10],[0,-96,0,91,22,65]],
  paletizadora:[[-76,-24,0,19,146,84],[76,-24,0,19,146,84],[0,-96,0,175,20,84],[0,-45,0,54,64,45],[0,22,0,113,24,96]],
  offset:[[-44,1,0,124,89,94],[51,-16,0,88,108,98],[98,6,0,38,47,93],[54,-83,0,61,27,78]],
  impressoraDigital:[[0,5,0,215,77,105],[0,-45,0,187,28,102],[0,-13,-57,148,22,13],[86,-61,0,34,17,43]],
  corteRotativo:[[0,24,0,222,24,80],[-46,-21,0,39,70,95],[46,-21,0,39,70,95],[0,-44,0,117,18,76],[0,-7,0,115,16,55]],
  onduladeira:[[-77,4,0,68,84,105],[0,-12,0,76,101,109],[77,8,0,65,76,102],[-20,-76,0,102,25,55]],
  coladeira:[[0,15,0,247,38,79],[-72,-20,0,44,56,70],[0,-12,0,55,39,79],[79,-12,0,54,36,74]],
  dobradeira:[[0,16,0,220,37,83],[-52,-27,0,51,54,78],[9,-39,0,67,59,84],[73,-7,0,61,22,76]],
  grampeadeira:[[0,15,0,149,21,75],[-40,-21,0,38,97,63],[12,-59,0,85,26,55],[47,-35,0,24,34,32]],
  balanca:[[0,24,0,143,20,122],[0,7,0,112,12,94],[63,-28,0,13,76,17],[63,-60,0,42,24,31]],
  plataforma:[[0,34,0,209,16,132],[-83,9,0,12,44,17],[-83,-14,0,36,18,28]],
  dosadora:[[0,-18,0,95,111,88],[0,-86,0,77,33,68],[0,29,-42,22,38,16],[62,-12,0,32,68,55]],
  bomba:[[-44,11,0,81,69,83],[34,15,0,65,55,68],[68,-12,0,42,22,29],[41,-34,0,28,36,30]],
  reator:[[0,-17,0,129,133,129],[0,-96,0,37,40,41],[82,-25,0,29,76,29],[-60,35,0,22,36,70],[60,35,0,22,36,70]],
  filtro:[[0,1,0,167,74,90],[-85,0,0,18,104,112],[85,0,0,18,104,112],[-35,-2,-49,12,72,10],[0,-2,-49,12,72,10],[36,-2,-49,12,72,10]],
  exaustao:[[0,-4,0,165,111,103],[0,-25,-57,142,64,13],[0,-67,0,171,23,102],[0,-94,0,48,40,44]],
  secador:[[0,-6,0,92,113,92],[0,-76,0,67,43,70],[63,-12,0,37,78,51],[-60,23,0,38,44,65]],
  tunel:[[0,21,0,240,27,91],[0,-22,0,196,63,106],[-101,-10,0,22,46,73],[101,-10,0,22,46,73],[45,-66,0,73,28,81]],
  peneira:[[0,-12,0,127,48,127],[0,-46,0,111,24,111],[0,14,0,92,23,92],[77,2,0,40,18,45],[-52,29,0,21,37,68],[52,29,0,21,37,68]],
  envolvedora:[[-78,-25,31,31,147,32],[-65,-2,-31,35,66,38],[36,42,0,144,14,125],[36,15,0,94,43,74]],
  rebobinadeira:[[0,26,0,196,25,104],[-73,-8,0,32,74,98],[73,-8,0,32,74,98],[0,-25,-22,124,35,35],[0,-3,29,124,30,30]],
  portal:[[-79,-21,0,20,139,57],[79,-21,0,20,139,57],[0,-93,0,175,20,57],[0,-76,-28,45,24,16]],
  flexografica:[[0,26,0,240,31,100],[-96,-7,0,37,66,94],[-48,-21,0,43,86,108],[0,-21,0,43,86,108],[48,-21,0,43,86,108],[96,-7,0,37,66,94]],
  detector:[[0,20,0,222,21,76],[-40,-12,0,17,53,85],[40,-12,0,17,53,85],[0,-42,0,104,19,87],[56,-21,-40,30,33,18]],
};

function normalizarTipoMaquina(tipo){
  return tipo.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
}
function setorVisualMaquina(maq){
  const nome=String(maq.tipo || maq.nome || 'Máquina industrial');
  const visuals={rotativa:'Máquina rotativa',impressao:'Impressora industrial',corte:'Corte industrial',usinagem:'Usinagem CNC',solda:'Célula de solda',pintura:'Cabine de pintura',expedicao:'Equipamento de expedição'};
  if(Object.hasOwn(PECAS_VISUAIS_MAQUINA,maq.visual)) return {id:maq.visual,nome};
  const tipo=normalizarTipoMaquina(nome);
  const catalogo=CATALOGO_MAQUINAS_PLANTA[getTipoSegmento()];
  const doSetor=catalogo[maq.setor] || [];
  const item=[...doSetor,...Object.values(catalogo).flat()].find(opcao=>
    normalizarTipoMaquina(opcao[2])===tipo || normalizarTipoMaquina(opcao[0])===tipo);
  if(item) return {id:item[3],nome};
  const chave=normalizarTipoMaquina(String(maq.tipo||'')+' '+String(maq.nome||''));
  const modelos=[
    [/flexograf/,'flexografica'],[/offset/,'offset'],[/impress.*digital/,'impressoraDigital'],
    [/tampograf/,'tampografia'],[/impress/,'impressao'],[/rebobin|refilad|laminad/,'rebobinadeira'],
    [/injetor/,'injetora'],[/extrus/,'extrusora'],[/soprad/,'sopradora'],[/moinho|granulad/,'moinho'],
    [/desumid|secador/,'secador'],[/solda/,'solda'],[/furad/,'furadeira'],[/retific/,'retifica'],
    [/torno/,'torno'],[/ondulad/,'onduladeira'],[/corte.*vinco|rotativa/,'corteRotativo'],[/corte|guilhot|serra/,'corte'],
    [/pint|cabine.*prepara|jatead/,'pintura'],[/exaust/,'exaustao'],[/lavador/,'lavadora'],
    [/envas/,'envasadora'],[/tampador/,'tampadora'],[/rotulad|etiquet/,'rotuladora'],[/selad/,'seladora'],
    [/coladeir/,'coladeira'],[/dobradeir/,'dobradeira'],[/grampead/,'grampeadeira'],[/prensa/,'prensa'],
    [/dosad|dosagem/,'dosadora'],[/balanc|pesagem|checkweigher/,'balanca'],[/bomba/,'bomba'],
    [/reator/,'reator'],[/mistur|tanque/,'misturador'],[/tacho/,'tacho'],[/pasteur/,'pasteurizador'],
    [/peneir/,'peneira'],[/tunel|estufa/,'tunel'],[/camara fria|camara.*doca|refrigerad/,'camara'],
    [/envolved/,'envolvedora'],[/palet/,'paletizadora'],[/empilh/,'empilhadeira'],[/esteira/,'esteira'],
    [/portico|portal|rfid/,'portal'],[/detector|inspec.*optic|camera.*inspec/,'detector'],
    [/exped|doca/,'expedicao'],[/cnc|usin/,'usinagem'],
    [/bancada|montagem|rebarb|acabamento|inspec|analise|ensaio|laborator|conferencia/,'bancada'],
  ];
  const identificado=modelos.find(([padrao])=>padrao.test(chave));
  if(identificado) return {id:identificado[1],nome};
  if(Object.hasOwn(visuals,maq.visual)) return {id:maq.visual,nome};
  const setor=String(maq.setor || '').toLowerCase();
  if(setor === 'injecao') return {id:'usinagem', nome:'Usinagem CNC'};
  if(setor === 'acabamento') return {id:'solda', nome:'Celula de Solda'};
  if(setor === 'montagem') return {id:'pintura', nome:'Cabine de Pintura'};
  if(setor === 'expedicao') return {id:'expedicao', nome:'Doca de Expedicao'};
  return {id:'usinagem', nome:maq.tipo || 'Maquina Industrial'};
}

function modeloPartes3D(modelo){
  const base='#1e4b43', base2='#32675e', escuro='#15342f', metal='#425c58', amarelo='#8b6f22', roxo='#3b335f';
  const pecas=PECAS_VISUAIS_MAQUINA[modelo.id];
  if(pecas){
    const cores=[base,base2,metal,amarelo];
    return [
      ...cubo3D(0,52,0,244,14,140,escuro),
      ...pecas.flatMap((dimensoes,i)=>cubo3D(...dimensoes,cores[i%cores.length])),
    ];
  }
  if(modelo.id === 'rotativa'){
    return [
      ...cubo3D(0,40,0,240,28,128,escuro),
      ...cubo3D(-78,-2,0,32,92,82,base),
      ...cubo3D(78,-2,0,32,92,82,base),
      ...cubo3D(0,-38,0,150,28,54,base2),
      ...cubo3D(0,-62,0,104,22,40,metal),
      ...cubo3D(-98,25,-54,42,16,16,amarelo),
      ...cubo3D(98,25,54,42,16,16,amarelo)
    ];
  }
  if(modelo.id === 'impressao'){
    return [
      ...cubo3D(0,38,0,234,30,126,escuro),
      ...cubo3D(-72,-8,0,32,92,106,base),
      ...cubo3D(72,-8,0,32,92,106,base),
      ...cubo3D(0,-56,0,132,22,96,base2),
      ...cubo3D(-5,-86,-46,42,24,26,metal),
      ...cubo3D(-5,-86,46,42,24,26,metal)
    ];
  }
  if(modelo.id === 'corte'){
    return [
      ...cubo3D(0,42,0,230,30,122,escuro),
      ...cubo3D(-72,-8,0,34,96,84,base),
      ...cubo3D(72,-8,0,34,96,84,base),
      ...cubo3D(0,-66,0,170,24,92,base2),
      ...cubo3D(0,-87,0,118,10,70,amarelo)
    ];
  }
  if(modelo.id === 'solda'){
    return [
      ...cubo3D(0,38,0,220,34,122,escuro),
      ...cubo3D(-78,4,0,46,92,56,base),
      ...cubo3D(-34,-42,0,86,24,40,base2),
      ...cubo3D(22,-82,0,78,22,34,base2),
      ...cubo3D(72,-55,0,24,74,24,metal),
      ...cubo3D(96,-12,0,42,18,22,amarelo),
      ...cubo3D(78,22,-48,88,48,12,'#284a44'),
      ...cubo3D(78,22,48,88,48,12,'#284a44')
    ];
  }
  if(modelo.id === 'pintura'){
    return [
      ...cubo3D(0,42,0,230,32,126,escuro),
      ...cubo3D(-78,-20,0,28,118,126,base),
      ...cubo3D(78,-20,0,28,118,126,base),
      ...cubo3D(0,-86,0,184,26,126,base2),
      ...cubo3D(0,-18,-56,150,78,16,'#223f3a'),
      ...cubo3D(-22,-18,0,46,68,38,'#345b55'),
      ...cubo3D(42,-8,0,18,44,18,amarelo),
      ...cubo3D(0,-118,0,78,34,42,metal)
    ];
  }
  if(modelo.id === 'expedicao'){
    return [
      ...cubo3D(0,48,0,250,30,126,escuro),
      ...cubo3D(-74,10,0,68,58,72,base),
      ...cubo3D(22,16,0,98,42,80,base2),
      ...cubo3D(88,-4,0,54,78,64,roxo),
      ...cubo3D(-102,-38,0,44,42,50,amarelo),
      ...cubo3D(-18,-34,0,70,34,46,'#5b4820'),
      ...cubo3D(72,38,-52,132,12,18,metal),
      ...cubo3D(72,38,52,132,12,18,metal)
    ];
  }
  return [
    ...cubo3D(0,8,0,216,74,112,base),
    ...cubo3D(-58,-52,-4,78,58,86,base2),
    ...cubo3D(46,-42,4,64,48,78,base2),
    ...cubo3D(92,-2,0,42,92,54,escuro),
    ...cubo3D(-96,34,0,24,62,120,escuro),
    ...cubo3D(0,46,-52,142,20,18,metal),
    ...cubo3D(0,46,52,142,20,18,metal),
    ...cubo3D(-10,-86,0,34,34,34,amarelo)
  ];
}

function desenharFacesModelo(c,partes,ang,escala,cx,cy,flutuar){
  const faces=[];
  partes.forEach(face=>{
    const pts=face.pts.map(p=>projetarPonto3D(p,ang,escala,cx,cy,flutuar));
    faces.push({pts,base:face.base,depth:pts.reduce((a,p)=>a+p.z,0)/pts.length,light:luminanciaFace(face.pts)});
  });
  faces.sort((a,b)=>b.depth-a.depth).forEach(face=>{
    desenharPoligono(c,face.pts,corFace(face.base,face.light),'rgba(210,245,235,.17)');
  });
}

function linha3D(c,a,b,ang,escala,cx,cy,flutuar,cor,largura=2){
  const p1=projetarPonto3D(a,ang,escala,cx,cy,flutuar);
  const p2=projetarPonto3D(b,ang,escala,cx,cy,flutuar);
  c.strokeStyle=cor; c.lineWidth=largura*escala; c.beginPath(); c.moveTo(p1.x,p1.y); c.lineTo(p2.x,p2.y); c.stroke();
  return [p1,p2];
}

function ponto3D(c,p,ang,escala,cx,cy,flutuar,cor,raio=5){
  const pr=projetarPonto3D(p,ang,escala,cx,cy,flutuar);
  c.fillStyle=cor; c.beginPath(); c.arc(pr.x,pr.y,raio*escala,0,Math.PI*2); c.fill();
  return pr;
}

function desenharDetalhesModelo(c,modelo,maq,ang,escala,cx,cy,flutuar,cor,t){
  if(modelo.id === 'rotativa'){
    const centro=projetarPonto3D({x:0,y:-61,z:0},ang,escala,cx,cy,flutuar);
    c.save();c.translate(centro.x,centro.y);c.rotate(t*.003);
    c.strokeStyle='rgba(190,220,215,.72)';c.lineWidth=7*escala;
    c.beginPath();c.ellipse(0,0,42*escala,18*escala,-.24,0,Math.PI*2);c.stroke();
    c.strokeStyle=cor;c.lineWidth=3*escala;
    for(let i=0;i<4;i++){c.rotate(Math.PI/2);c.beginPath();c.moveTo(0,0);c.lineTo(37*escala,0);c.stroke();}
    c.fillStyle=cor;c.beginPath();c.arc(0,0,7*escala,0,Math.PI*2);c.fill();c.restore();
    return;
  }
  if(modelo.id === 'impressao'){
    for(let i=0;i<4;i++){
      const p=projetarPonto3D({x:-42+i*28,y:-70,z:0},ang,escala,cx,cy,flutuar);
      c.strokeStyle=cor;c.lineWidth=5*escala;c.beginPath();c.arc(p.x,p.y,11*escala,0,Math.PI*2);c.stroke();
    }
    return;
  }
  if(modelo.id === 'corte'){
    const p=projetarPonto3D({x:0,y:-94,z:0},ang,escala,cx,cy,flutuar);
    c.strokeStyle=cor;c.lineWidth=3*escala;c.beginPath();c.moveTo(p.x-52*escala,p.y);c.lineTo(p.x+52*escala,p.y);c.stroke();
    return;
  }
  if(modelo.id === 'solda'){
    linha3D(c,{x:-76,y:-48,z:0},{x:-22,y:-76,z:0},ang,escala,cx,cy,flutuar,'rgba(190,220,215,.72)',8);
    linha3D(c,{x:-22,y:-76,z:0},{x:44,y:-60,z:0},ang,escala,cx,cy,flutuar,'rgba(190,220,215,.72)',7);
    linha3D(c,{x:44,y:-60,z:0},{x:86,y:-26,z:0},ang,escala,cx,cy,flutuar,'rgba(190,220,215,.72)',5);
    ponto3D(c,{x:86,y:-26,z:0},ang,escala,cx,cy,flutuar,cor,7);
    const brilho=ponto3D(c,{x:104,y:-4,z:0},ang,escala,cx,cy,flutuar,'#ffcf5a',3+Math.sin(t*.014)*1.4);
    c.globalAlpha=.28; c.fillStyle='#ffcf5a'; c.beginPath(); c.arc(brilho.x,brilho.y,18*escala,0,Math.PI*2); c.fill(); c.globalAlpha=1;
    return;
  }
  if(modelo.id === 'pintura'){
    linha3D(c,{x:-34,y:-22,z:-66},{x:-34,y:34,z:-66},ang,escala,cx,cy,flutuar,cor,3);
    linha3D(c,{x:18,y:-22,z:-66},{x:18,y:34,z:-66},ang,escala,cx,cy,flutuar,cor,3);
    for(let i=0;i<4;i++){
      const spray=projetarPonto3D({x:-34+i*18,y:22,z:-72},ang,escala,cx,cy,flutuar);
      c.strokeStyle='rgba(90,180,255,.28)'; c.lineWidth=1; c.beginPath(); c.moveTo(spray.x,spray.y); c.lineTo(spray.x+Math.sin(t*.004+i)*18*escala,spray.y+24*escala); c.stroke();
    }
    return;
  }
  if(modelo.id === 'expedicao'){
    for(let i=0;i<6;i++) ponto3D(c,{x:-28+i*28,y:46,z:-58},ang,escala,cx,cy,flutuar,'rgba(190,220,215,.65)',4);
    linha3D(c,{x:44,y:-38,z:-30},{x:104,y:-38,z:-30},ang,escala,cx,cy,flutuar,cor,3);
    linha3D(c,{x:44,y:-38,z:30},{x:104,y:-38,z:30},ang,escala,cx,cy,flutuar,cor,3);
    ponto3D(c,{x:-112,y:-64,z:0},ang,escala,cx,cy,flutuar,'#d0a32a',5);
    return;
  }
  linha3D(c,{x:-8,y:-118,z:0},{x:-8,y:-62,z:0},ang,escala,cx,cy,flutuar,'rgba(210,230,225,.78)',5);
  ponto3D(c,{x:-8,y:-56,z:0},ang,escala,cx,cy,flutuar,cor,7);
  linha3D(c,{x:-76,y:16,z:-62},{x:76,y:16,z:-62},ang,escala,cx,cy,flutuar,cor,3);
  ponto3D(c,{x:104,y:-68,z:-22},ang,escala,cx,cy,flutuar,cor,5);
}

function desenharMaquinaVoando(c,w,h,maq,t){
  const modelo=setorVisualMaquina(maq);
  const cor=STATUS_COR[maq.status] || '#5A8070';
  const ang=t*.00105;
  const flutuar=Math.sin(t*.0024)*9;
  const escala=Math.min(w/430,h/250,1.12);
  const cx=w*.56, cy=h*.58;

  c.fillStyle='rgba(0,0,0,.30)';
  c.beginPath(); c.ellipse(cx, h*.84, 152*escala, 18*escala, 0, 0, Math.PI*2); c.fill();
  c.strokeStyle='rgba(180,230,215,.12)'; c.lineWidth=1; c.beginPath(); c.ellipse(cx, h*.84, 180*escala, 27*escala, 0, 0, Math.PI*2); c.stroke();

  desenharFacesModelo(c,modeloPartes3D(modelo),ang,escala,cx,cy,flutuar);
  if(!Object.hasOwn(PECAS_VISUAIS_MAQUINA,modelo.id)) desenharDetalhesModelo(c,modelo,maq,ang,escala,cx,cy,flutuar,cor,t);

  const painel=projetarPonto3D({x:-74,y:-3,z:-62},ang,escala,cx,cy,flutuar);
  c.save(); c.translate(painel.x,painel.y); c.rotate(Math.sin(ang)*.08);
  c.fillStyle='rgba(2,12,10,.82)'; c.strokeStyle=cor; c.lineWidth=2;
  c.fillRect(-25*escala,-17*escala,50*escala,34*escala); c.strokeRect(-25*escala,-17*escala,50*escala,34*escala); c.restore();

  const luz=projetarPonto3D({x:112,y:-49,z:-35},ang,escala,cx,cy,flutuar);
  c.fillStyle=cor; c.beginPath(); c.arc(luz.x,luz.y,5.5*escala,0,Math.PI*2); c.fill();
  c.globalAlpha=.22; c.beginPath(); c.arc(luz.x,luz.y,15*escala,0,Math.PI*2); c.fill(); c.globalAlpha=1;

  const prog=Math.max(.05,Math.min(1,Number(maq.prog || 0)/100));
  const p1=projetarPonto3D({x:-76,y:58,z:-64},ang,escala,cx,cy,flutuar);
  const p2=projetarPonto3D({x:-76 + 152*prog,y:58,z:-64},ang,escala,cx,cy,flutuar);
  c.strokeStyle=cor; c.lineWidth=3; c.beginPath(); c.moveTo(p1.x,p1.y); c.lineTo(p2.x,p2.y); c.stroke();

  c.fillStyle='rgba(212,237,230,.78)'; c.font='700 11px Barlow, system-ui, sans-serif';
  c.fillText(modelo.nome,18,h-18);
}
function renderMaquina3D(maq){
  const canvas=document.getElementById('maquina3dCanvas');
  if(!canvas || !maq) return;
  const cor=STATUS_COR[maq.status] || '#5A8070';
  const nome=document.getElementById('maq3dNome');
  const meta=document.getElementById('maq3dMeta');
  const badge=document.getElementById('maq3dStatus');
  if(nome) nome.textContent=maq.nome || maq.id || '-';
  if(meta) meta.textContent=`${maq.id || '-'} | ${maq.tipo || 'Maquina'} | OP ${maq.ordem || '-'}`;
  if(badge){ badge.textContent=statusLabel(maq.status); badge.style.color=cor; badge.style.borderColor=cor; }

  if(maquina3DAnim) cancelAnimationFrame(maquina3DAnim);
  const {c,w,h}=canvasMaquinaSetup(canvas);
  let ultimoFrame=0;
  const frame=(t)=>{
    if(!maquinaModal?.classList.contains('active')) return;
    if(t-ultimoFrame<33){maquina3DAnim=requestAnimationFrame(frame);return;}
    ultimoFrame=t;
    c.clearRect(0,0,w,h);
    c.fillStyle='rgba(59,143,234,.06)';
    c.beginPath(); c.arc(w*.78,h*.26,58+Math.sin(t*.002)*4,0,Math.PI*2); c.fill();
    desenharMaquinaVoando(c,w,h,maq,t);
    maquina3DAnim=requestAnimationFrame(frame);
  };
  maquina3DAnim=requestAnimationFrame(frame);
}
function abrirMaquinaModal(maquinaId){
  const maq=MAQUINAS.find(m=>m.id===maquinaId); if(!maq || !maquinaModal) return;
  maquinaDetalheAtual=maq;
  const set=(id,v)=>{const el=document.getElementById(id); if(el) el.textContent=v||'-';};
  set('maqDetailNome',`${maq.id} - ${maq.nome}`); set('maqDetailStatus',statusLabel(maq.status)); set('maqDetailOP',maq.ordem); set('maqDetailProduto',maq.produto); set('maqDetailOperador',maq.op); set('maqDetailParada',maq.motivoParada || '-');
  const setor=getLayoutAtivo().setores.find(area=>area.id===maq.setor);
  set('maqDetailSetor',setor?.label || maq.setor);
  set('maqDetailCapacidade',maq.capacidade);
  set('maqDetailFabricante',[maq.fabricante,maq.modelo].filter(Boolean).join(' / '));
  set('maqDetailObservacao',maq.observacao);
  const valores={maqEditNome:maq.nome,maqEditTipo:maq.tipo,maqEditStatus:maq.status||'livre',maqEditOperador:maq.operador||maq.op,maqEditProduto:maq.produto,maqEditCapacidade:maq.capacidade,maqEditFabricante:maq.fabricante,maqEditModelo:maq.modelo,maqEditObservacao:maq.observacao};
  Object.entries(valores).forEach(([id,value])=>{const el=document.getElementById(id);if(el)el.value=value==='-'?'':(value||'');});
  const editForm=document.getElementById('maqEditForm');if(editForm)editForm.hidden=true;
  for(const id of ['maqEditarBtn','maqExcluirBtn','maqEncerrarBtn']){
    document.getElementById(id).classList.toggle('hidden-by-role', !userPodeGerir);
  }
  const iniciarBtn=document.getElementById('maqIniciarBtn');
  const avisoInicio=document.getElementById('maqInicioAviso');
  const podeIniciar=userPodeApontar || userPodeGerir;
  const apenasAcoesDisponiveis=userCargo==='operadores';
  const {motivo}=acaoInicioMaquina(maq);
  iniciarBtn.disabled=Boolean(motivo);
  iniciarBtn.classList.toggle('hidden-by-role', !podeIniciar || (apenasAcoesDisponiveis && iniciarBtn.disabled));
  if(avisoInicio){
    const avisos=[];
    if(podeIniciar && motivo) avisos.push(motivo);
    if(userPodeApontar && maq.demonstracao){
      avisos.push('Máquina de demonstração. Apontamento e checklist ficam disponíveis em máquinas operacionais.');
    }
    avisoInicio.textContent=avisos.join(' ');
    avisoInicio.hidden=avisos.length===0;
  }
  const editMsg=document.getElementById('maqEditMsg');if(editMsg){editMsg.textContent='';editMsg.className='form-msg full';}
  const temOrdem=Boolean(maq.ordem && maq.ordem!=='-');
  for(const id of ['maqApontarBtn','maqChecklistBtn']){
    const botao=document.getElementById(id);
    botao.disabled=Boolean(maq.demonstracao);
    botao.classList.toggle('hidden-by-role', !userPodeApontar || (apenasAcoesDisponiveis && botao.disabled));
  }
  const encerrarBtn=document.getElementById('maqEncerrarBtn');
  encerrarBtn.disabled=Boolean(maq.demonstracao) || !temOrdem;
  const timelineBtn=document.getElementById('maqTimelineBtn');
  timelineBtn.disabled=!temOrdem;
  timelineBtn.classList.toggle('hidden-by-role', apenasAcoesDisponiveis && timelineBtn.disabled);
  timelineBtn.title=temOrdem ? '' : 'Sem ordem de produção vinculada.';
  maquinaModal.classList.add('active'); maquinaModal.setAttribute('aria-hidden','false');
  maquinaModal.querySelector('.maquina-modal-form').scrollTop=0;
  requestAnimationFrame(()=>renderMaquina3D(maq));
}
document.getElementById('maqEditarBtn')?.addEventListener('click',()=>{
  if(!userPodeGerir) return;
  const form=document.getElementById('maqEditForm');
  if(!form) return;
  form.hidden=!form.hidden;
  if(!form.hidden) document.getElementById('maqEditNome')?.focus();
});
document.getElementById('maqEditCancelar')?.addEventListener('click',()=>{
  const form=document.getElementById('maqEditForm');if(form)form.hidden=true;
  document.getElementById('maqEditarBtn')?.focus();
});
document.getElementById('maqExcluirBtn')?.addEventListener('click',async event=>{
  const maq=maquinaDetalheAtual;
  if(!maq || !userPodeGerir) return;
  if(maq.ordem && maq.ordem!=='-'){
    alert(`A máquina ${maq.id} está vinculada à ${maq.ordem}. Encerre ou desvincule a ordem antes de excluí-la.`);
    return;
  }
  const confirmou=confirm(`Excluir a máquina ${maq.id} — ${maq.nome}? Esta ação não pode ser desfeita.`);
  if(!confirmou) return;
  const button=event.currentTarget;button.disabled=true;
  try{
    if(typeof firebaseRemoverMaquinaPlanta!=='function') throw new Error('Conecte-se à empresa para excluir a máquina.');
    await firebaseRemoverMaquinaPlanta(maq.id);
    MAQUINAS=MAQUINAS.filter(item=>item.id!==maq.id);
    fecharModalMaquina();
    renderSidebar();renderMapaAtualizado();renderMachineStatus();renderDashboardOperations(APONTAMENTOS);renderAlertas();preencherMaquinasOP();
  }catch(error){
    alert(error.message || 'Não foi possível excluir a máquina.');
  }finally{button.disabled=false;}
});
document.getElementById('maqEditForm')?.addEventListener('submit',async event=>{
  event.preventDefault();
  if(!maquinaDetalheAtual)return;
  const form=event.currentTarget,msg=document.getElementById('maqEditMsg'),submit=form.querySelector('[type="submit"]');
  if(!userPodeGerir){msg.textContent='Seu perfil não pode editar máquinas.';msg.className='form-msg error full';return;}
  const operador=document.getElementById('maqEditOperador').value.trim();
  const dados={
    nome:document.getElementById('maqEditNome').value.trim(),
    tipo:document.getElementById('maqEditTipo').value.trim(),
    status:document.getElementById('maqEditStatus').value,
    visual:document.getElementById('maqEditTipo').value.trim()===maquinaDetalheAtual.tipo ? maquinaDetalheAtual.visual || '' : '',
    produto:document.getElementById('maqEditProduto').value.trim()||'-',
    op:operador||'-',operador,
    capacidade:document.getElementById('maqEditCapacidade').value.trim(),
    fabricante:document.getElementById('maqEditFabricante').value.trim(),
    modelo:document.getElementById('maqEditModelo').value.trim(),
    observacao:document.getElementById('maqEditObservacao').value.trim(),
  };
  if(!dados.nome||!dados.tipo){msg.textContent='Preencha o nome e o tipo da maquina.';msg.className='form-msg error full';return;}
  if(submit)submit.disabled=true;msg.textContent='Salvando cadastro...';msg.className='form-msg full';
  try{
    if(typeof firebaseAtualizarCadastroMaquina!=='function')throw new Error('Conecte-se a empresa para salvar os dados.');
    await firebaseAtualizarCadastroMaquina(maquinaDetalheAtual.id,dados);
    Object.assign(maquinaDetalheAtual,dados);
    document.getElementById('maqDetailNome').textContent=maquinaDetalheAtual.id+' - '+dados.nome;
    document.getElementById('maqDetailStatus').textContent=statusLabel(dados.status);
    const status3d=document.getElementById('maq3dStatus');if(status3d)status3d.textContent=statusLabel(dados.status);
    document.getElementById('maqDetailOperador').textContent=operador||'-';
    document.getElementById('maqDetailProduto').textContent=dados.produto;
    document.getElementById('maqDetailCapacidade').textContent=dados.capacidade||'-';
    document.getElementById('maqDetailFabricante').textContent=[dados.fabricante,dados.modelo].filter(Boolean).join(' / ')||'-';
    document.getElementById('maqDetailObservacao').textContent=dados.observacao||'-';
    document.getElementById('maq3dNome').textContent=dados.nome;
    document.getElementById('maq3dMeta').textContent=`${maquinaDetalheAtual.id} | ${dados.tipo} | OP ${maquinaDetalheAtual.ordem||'-'}`;
    msg.textContent='Informacoes da maquina salvas.';msg.className='form-msg success full';
    renderMapaAtualizado();
  }catch(error){msg.textContent=error.message||'Nao foi possivel salvar o cadastro.';msg.className='form-msg error full';}
  finally{if(submit)submit.disabled=false;}
});
function fecharModalMaquina(){
  maquinaModal?.classList.remove('active'); maquinaModal?.setAttribute('aria-hidden','true');
  if(maquina3DAnim){cancelAnimationFrame(maquina3DAnim);maquina3DAnim=null;}
}
fecharMaquinaModal?.addEventListener('click', fecharModalMaquina);
maquinaModal?.addEventListener('click', e=>{ if(e.target===maquinaModal) fecharModalMaquina(); });
document.getElementById('maqApontarBtn')?.addEventListener('click',()=>{ if(maquinaDetalheAtual){ fecharModalMaquina(); abrirApontModal(maquinaDetalheAtual.id); }});
document.getElementById('maqIniciarBtn')?.addEventListener('click',()=>{
  const maquina=maquinaDetalheAtual;
  if(!maquina) return;
  const {ordem,motivo}=acaoInicioMaquina(maquina);
  if(motivo) return;
  fecharModalMaquina();
  if(ordem) abrirInicioProducao(ordem.id);
  else abrirOpModal(maquina.id);
});
document.getElementById('maqTimelineBtn')?.addEventListener('click',()=>{ if(maquinaDetalheAtual?.ordem) abrirTimeline(maquinaDetalheAtual.ordem); });
document.getElementById('maqEncerrarBtn')?.addEventListener('click',()=>{ if(maquinaDetalheAtual?.ordem) encerrarOP(maquinaDetalheAtual.ordem, maquinaDetalheAtual.id); });
document.getElementById('maqChecklistBtn')?.addEventListener('click',()=>{ if(maquinaDetalheAtual){ fecharModalMaquina(); abrirChecklistModal(maquinaDetalheAtual.id); }});

const checklistModal=document.getElementById('checklistModal');
const checklistForm=document.getElementById('checklistForm');
const checklistFormMsg=document.getElementById('checklistFormMsg');
const checklistCampos=['limpeza','material','ferramenta','primeiraPeca','seguranca'];
const checklistLabels={
  limpeza:'Maquina limpa e area organizada',
  material:'Materia-prima correta',
  ferramenta:'Ferramenta/molde conferido',
  primeiraPeca:'Peca inicial aprovada',
  seguranca:'Seguranca e EPI OK',
};

function checklistItens(formData){
  return checklistCampos.reduce((acc,campo)=>{
    acc[campo]=formData.has(campo);
    return acc;
  }, {});
}

function checklistPendencias(itens){
  return Object.entries(itens)
    .filter(([,ok])=>!ok)
    .map(([campo])=>checklistLabels[campo] || campo);
}

function abrirChecklistModal(maquinaId){
  if(!userPodeApontar || !checklistModal || !checklistForm) return;
  const maq=MAQUINAS.find(m=>m.id===maquinaId);
  if(!maq) return;
  checklistForm.reset();
  document.getElementById('checklistMaquinaId').value=maq.id;
  document.getElementById('checklistOrdemId').value=maq.ordem && maq.ordem !== '-' ? maq.ordem : '';
  document.getElementById('checklistMaquinaNome').value=`${maq.id} - ${maq.nome}`;
  document.getElementById('checklistOrdemLabel').value=maq.ordem && maq.ordem !== '-' ? `${maq.ordem} - ${maq.produto}` : 'Sem OP vinculada';
  if(checklistFormMsg){
    checklistFormMsg.textContent='Confirme os itens antes de salvar o checklist.';
    checklistFormMsg.className='form-msg';
  }
  checklistModal.classList.add('active');
  checklistModal.setAttribute('aria-hidden','false');
}

function fecharModalChecklist(){
  checklistModal?.classList.remove('active');
  checklistModal?.setAttribute('aria-hidden','true');
}

function registrarChecklistLocal(checklist){
  APONTAMENTOS.push({
    ordem: checklist.ordem,
    maquina: checklist.maquina,
    status: 'checklist',
    observacao: checklist.conforme ? 'Checklist conforme' : `Checklist com pendencia: ${checklist.resumoPendencias}`,
    criadoEm: new Date().toISOString(),
  });
}

async function salvarChecklistOperador(e){
  e?.preventDefault();
  if(!userPodeApontar || !checklistForm) return;
  const form=new FormData(checklistForm);
  const itens=checklistItens(form);
  const pendencias=checklistPendencias(itens);
  const naoConformidade=String(form.get('naoConformidade') || '').trim();
  if(pendencias.length && !naoConformidade){
    if(checklistFormMsg){
      checklistFormMsg.textContent='Descreva a nao conformidade antes de salvar.';
      checklistFormMsg.className='form-msg error';
    }
    return;
  }
  const checklist={
    maquina: String(form.get('maquina') || ''),
    ordem: String(form.get('ordem') || ''),
    itens,
    pendencias,
    resumoPendencias: pendencias.join(', '),
    naoConformidade,
    conforme: pendencias.length === 0 && !naoConformidade,
  };
  try{
    if(checklistFormMsg){
      checklistFormMsg.textContent='Salvando checklist...';
      checklistFormMsg.className='form-msg';
    }
    if(typeof firebaseSalvarChecklistOperador === 'function'){
      await firebaseSalvarChecklistOperador(checklist);
    } else {
      registrarChecklistLocal(checklist);
    }
    if(checklistFormMsg){
      checklistFormMsg.textContent='Checklist salvo.';
      checklistFormMsg.className='form-msg success';
    }
    setTimeout(fecharModalChecklist, 500);
  }catch(err){
    console.error(err);
    if(checklistFormMsg){
      checklistFormMsg.textContent='Nao foi possivel salvar o checklist.';
      checklistFormMsg.className='form-msg error';
    }
  }
}

document.getElementById('fecharChecklistModal')?.addEventListener('click', fecharModalChecklist);
document.getElementById('cancelarChecklist')?.addEventListener('click', fecharModalChecklist);
checklistModal?.addEventListener('click', e=>{ if(e.target===checklistModal) fecharModalChecklist(); });
checklistForm?.addEventListener('submit', salvarChecklistOperador);

/* ENCERRAMENTO DE TURNO */
const turnoModal=document.getElementById('turnoModal');
const turnoForm=document.getElementById('turnoForm');
const turnoFormMsg=document.getElementById('turnoFormMsg');
const encerrarTurnoBtn=document.getElementById('encerrarTurnoBtn');
function turnoAtual(){
  const hora=new Date().getHours();
  return hora>=6&&hora<14?'A':hora>=14&&hora<22?'B':'C';
}
function dataEhHoje(valor){
  if(!valor) return false;
  const data=new Date(valor),hoje=new Date();
  return data.getFullYear()===hoje.getFullYear()&&data.getMonth()===hoje.getMonth()&&data.getDate()===hoje.getDate();
}
function obterResumoTurno(){
  const apontamentosHoje=APONTAMENTOS.filter(apontamento=>dataEhHoje(apontamento.criadoEm));
  return {
    operando:MAQUINAS.filter(maquina=>maquina.status==='operando').length,
    parada:MAQUINAS.filter(maquina=>maquina.status==='parada').length,
    ordens:ORDENS.filter(ordem=>!['concluido','cancelado'].includes(ordem.status)).length,
    produzido:apontamentosHoje.reduce((total,apontamento)=>total+(Number(apontamento.produzido)||0),0),
    refugo:apontamentosHoje.reduce((total,apontamento)=>total+(Number(apontamento.refugo)||0),0),
    apontamentos:apontamentosHoje.length,
  };
}
function renderResumoTurno(resumo){
  const container=document.getElementById('turnoResumo');if(!container) return;
  container.innerHTML=[
    [resumo.operando,'máquinas operando'],[resumo.parada,'máquinas paradas'],
    [resumo.ordens,'OPs em aberto'],[resumo.produzido,'produzido hoje'],
  ].map(([valor,rotulo])=>`<div class="turno-resumo-item"><strong>${valor}</strong><span>${rotulo}</span></div>`).join('');
}
function abrirEncerramentoTurno(){
  if(!(userPodeApontar||userPodeGerir)||!turnoModal) return;
  turnoForm?.reset();
  document.getElementById('turnoEncerramento').value=turnoAtual();
  renderResumoTurno(obterResumoTurno());
  if(turnoFormMsg){turnoFormMsg.textContent='';turnoFormMsg.className='form-msg';}
  turnoModal.classList.add('active');turnoModal.setAttribute('aria-hidden','false');
}
function fecharEncerramentoTurno(){
  turnoModal?.classList.remove('active');turnoModal?.setAttribute('aria-hidden','true');
}
encerrarTurnoBtn?.addEventListener('click',abrirEncerramentoTurno);
document.getElementById('fecharTurnoModal')?.addEventListener('click',fecharEncerramentoTurno);
document.getElementById('cancelarTurno')?.addEventListener('click',fecharEncerramentoTurno);
turnoModal?.addEventListener('click',event=>{if(event.target===turnoModal) fecharEncerramentoTurno();});
turnoForm?.addEventListener('submit',async event=>{
  event.preventDefault();
  if(!(userPodeApontar||userPodeGerir)||typeof firebaseEncerrarTurno!=='function') return;
  const submit=event.submitter,form=new FormData(turnoForm),resumo=obterResumoTurno();
  const pendencias=String(form.get('pendencias')||'').trim();
  const proximoResponsavel=String(form.get('proximoResponsavel')||'').trim();
  if(submit) submit.disabled=true;
  turnoFormMsg.textContent='Registrando encerramento do turno...';turnoFormMsg.className='form-msg';
  try{
    await firebaseEncerrarTurno({turno:String(form.get('turno')||turnoAtual()),pendencias,proximoResponsavel,resumo});
    turnoFormMsg.textContent='Turno encerrado e registrado para a próxima equipe.';turnoFormMsg.className='form-msg success';
    setTimeout(fecharEncerramentoTurno,700);
  }catch(error){
    turnoFormMsg.textContent=error.message||'Não foi possível encerrar o turno.';turnoFormMsg.className='form-msg error';
  }finally{if(submit) submit.disabled=false;}
});

const timelineModal=document.getElementById('timelineModal');
function abrirTimeline(opId){
  const list=document.getElementById('timelineList'); if(!list || !timelineModal) return;
  const op=ORDENS.find(o=>o.id===opId) || {id:opId, prod:'OP'};
  const eventos=APONTAMENTOS.filter(a=>a.ordem===opId).sort((a,b)=>String(a.criadoEm||'').localeCompare(String(b.criadoEm||'')));
  const itens=[`<div class="timeline-item"><div class="timeline-title">OP ${opId} criada / em acompanhamento</div><div class="timeline-meta">${op.prod || op.produto || ''}</div></div>`].concat(eventos.map(e=>`<div class="timeline-item"><div class="timeline-title">${statusLabel(e.status)} ${e.motivo ? '- '+e.motivo : ''}</div><div class="timeline-meta">${e.criadoEm || ''} ${e.produzido ? ' - Produzido: '+e.produzido : ''} ${e.refugo ? ' - Refugo: '+e.refugo : ''} ${e.observacao ? ' - '+e.observacao : ''}</div></div>`));
  list.innerHTML=itens.join(''); timelineModal.classList.add('active'); timelineModal.setAttribute('aria-hidden','false');
}
function fecharTimeline(){ timelineModal?.classList.remove('active'); timelineModal?.setAttribute('aria-hidden','true'); }
document.getElementById('fecharTimelineModal')?.addEventListener('click', fecharTimeline);
timelineModal?.addEventListener('click', e=>{ if(e.target===timelineModal) fecharTimeline(); });

async function encerrarOP(opId, maquinaId){
  if(!userPodeGerir || typeof firebaseEncerrarOP !== 'function') return;
  if(!confirm(`Encerrar a OP ${opId}?`)) return;
  await firebaseEncerrarOP(opId, maquinaId);
}

/* INÍCIO DE PRODUÇÃO */
const inicioProducaoModal=document.getElementById('inicioProducaoModal');
const inicioProducaoForm=document.getElementById('inicioProducaoForm');
const inicioProducaoMsg=document.getElementById('inicioProducaoMsg');
function abrirInicioProducao(opId){
  if(!(userPodeApontar||userPodeGerir)||!inicioProducaoModal) return;
  const ordem=ORDENS.find(item=>item.id===opId);
  if(!ordem||ordem.status!=='setup') return;
  const maquina=MAQUINAS.find(item=>item.id===ordem.maq);
  inicioProducaoForm?.reset();
  document.getElementById('inicioProducaoOpId').value=ordem.id;
  document.getElementById('inicioProducaoMaquinaId').value=ordem.maq;
  document.getElementById('inicioProducaoOp').value=`${ordem.id} · ${ordem.prod}`;
  document.getElementById('inicioProducaoMaquina').value=maquina?`${maquina.id} · ${maquina.nome}`:ordem.maq;
  if(inicioProducaoMsg){inicioProducaoMsg.textContent='';inicioProducaoMsg.className='form-msg';}
  inicioProducaoModal.classList.add('active');inicioProducaoModal.setAttribute('aria-hidden','false');
}
function fecharInicioProducao(){
  inicioProducaoModal?.classList.remove('active');inicioProducaoModal?.setAttribute('aria-hidden','true');
}
document.getElementById('fecharInicioProducao')?.addEventListener('click',fecharInicioProducao);
document.getElementById('cancelarInicioProducao')?.addEventListener('click',fecharInicioProducao);
inicioProducaoModal?.addEventListener('click',event=>{if(event.target===inicioProducaoModal) fecharInicioProducao();});
inicioProducaoForm?.addEventListener('submit',async event=>{
  event.preventDefault();
  const form=new FormData(inicioProducaoForm),opId=String(form.get('opId')||''),maquinaId=String(form.get('maquinaId')||'');
  const ordem=ORDENS.find(item=>item.id===opId);
  if(!ordem||ordem.status!=='setup') return;
  const submit=event.submitter; if(submit) submit.disabled=true;
  inicioProducaoMsg.textContent='Liberando produção...';inicioProducaoMsg.className='form-msg';
  try{
    if(typeof firebaseIniciarProducao!=='function') throw new Error('Conecte-se à empresa para iniciar a produção.');
    await firebaseIniciarProducao(opId,maquinaId,String(form.get('observacao')||'').trim());
    inicioProducaoMsg.textContent='Produção iniciada e evento registrado.';inicioProducaoMsg.className='form-msg success';
    setTimeout(fecharInicioProducao,600);
  }catch(error){
    inicioProducaoMsg.textContent=error.message||'Não foi possível iniciar a produção.';inicioProducaoMsg.className='form-msg error';
  }finally{if(submit)submit.disabled=false;}
});

/* NOVA OP */
const opModal = document.getElementById('opModal');
const opForm = document.getElementById('opForm');
const opFormMsg = document.getElementById('opFormMsg');
const novaOrdemBtn = document.getElementById('novaOrdemBtn');
const fecharOpModal = document.getElementById('fecharOpModal');
const cancelarOp = document.getElementById('cancelarOp');
const opMaquina = document.getElementById('opMaquina');

function gerarOpId(){
  const d = new Date();
  const stamp = String(d.getFullYear()).slice(2) + String(d.getMonth()+1).padStart(2,'0') + String(d.getDate()).padStart(2,'0') + '-' + String(d.getHours()).padStart(2,'0') + String(d.getMinutes()).padStart(2,'0') + String(d.getSeconds()).padStart(2,'0');
  return 'OP-' + stamp;
}

function maquinaDisponivelParaOP(maquina){
  return ['livre','setup'].includes(maquina.status) &&
    (!maquina.ordem || maquina.ordem==='-');
}

function acaoInicioMaquina(maquina){
  const ordem=ORDENS.find(item=>item.id===maquina.ordem && item.maq===maquina.id);
  if(!operadorPodeEditarPlanta()) return {motivo:'Seu perfil não pode iniciar a produção.'};
  if(maquina.status==='parada') return {motivo:'A máquina está parada. Libere a máquina antes de iniciar.'};
  if(maquina.status==='operando' || ordem?.status==='andamento'){
    return {motivo:'A produção desta máquina já está em andamento.'};
  }
  if(ordem?.status==='setup') return {ordem,motivo:''};
  if(maquinaDisponivelParaOP(maquina)){
    return {motivo:userPodeGerir?'':'Peça a um gestor ou supervisor para criar uma OP para esta máquina.'};
  }
  return {motivo:'A máquina precisa estar livre ou vinculada a uma OP em setup.'};
}

function preencherMaquinasOP(){
  if(!opMaquina) return;
  const selecionada=opMaquina.value;
  opMaquina.innerHTML = MAQUINAS.filter(maquinaDisponivelParaOP).map(m =>
    `<option value="${escapeHtml(m.id)}">${escapeHtml(m.id)} - ${escapeHtml(m.nome)}</option>`).join('');
  if(Array.from(opMaquina.options).some(opcao=>opcao.value===selecionada)) opMaquina.value=selecionada;
}

function abrirOpModal(maquinaId){
  if(!userPodeGerir || !opModal) return;
  opForm.reset();
  document.getElementById('opId').value = gerarOpId();
  document.getElementById('opProg').value = '0';
  preencherMaquinasOP();
  if(typeof maquinaId==='string') opMaquina.value=maquinaId;
  opFormMsg.textContent = '';
  opFormMsg.className = 'form-msg';
  opModal.classList.add('active');
  opModal.setAttribute('aria-hidden','false');
  setTimeout(()=>document.getElementById('opProduto').focus(), 30);
}

function fecharModalOP(){
  if(!opModal) return;
  opModal.classList.remove('active');
  opModal.setAttribute('aria-hidden','true');
}

novaOrdemBtn?.addEventListener('click', abrirOpModal);
fecharOpModal?.addEventListener('click', fecharModalOP);
cancelarOp?.addEventListener('click', fecharModalOP);
opModal?.addEventListener('click', e=>{ if(e.target === opModal) fecharModalOP(); });

opForm?.addEventListener('submit', async e=>{
  e.preventDefault();
  if(typeof firebaseSalvarOP !== 'function'){
    opFormMsg.textContent = 'Firebase ainda nao esta pronto para salvar.';
    opFormMsg.className = 'form-msg error';
    return;
  }

  const form = new FormData(opForm);
  const prog = Math.max(0, Math.min(100, Number(form.get('prog') || 0)));
  const op = {
    id: String(form.get('opId') || gerarOpId()).trim().toUpperCase(),
    produto: String(form.get('produto') || '').trim(),
    maquina: String(form.get('maquina') || '').trim(),
    qty: String(form.get('qty') || '').trim(),
    turno: String(form.get('turno') || 'A'),
    status: String(form.get('status') || 'andamento'),
    prog,
  };

  if(!op.id || !op.produto || !op.maquina || !op.qty){
    opFormMsg.textContent = 'Preencha os campos obrigatorios.';
    opFormMsg.className = 'form-msg error';
    return;
  }

  const submit=e.submitter;
  if(submit) submit.disabled=true;
  try {
    opFormMsg.textContent = 'Salvando OP...';
    opFormMsg.className = 'form-msg';
    await firebaseSalvarOP(op);
    fecharModalOP();
    showView('ordens', document.querySelector('[data-view="ordens"]'));
  } catch(err) {
    console.error(err);
    opFormMsg.textContent = err.message || 'Não foi possível criar a OP.';
    opFormMsg.className = 'form-msg error';
  } finally {
    if(submit) submit.disabled=false;
  }
});


/* APONTAMENTO DE OPERADOR */
const apontModal = document.getElementById('apontModal');
const apontForm = document.getElementById('apontForm');
const apontFormMsg = document.getElementById('apontFormMsg');
const fecharApontModal = document.getElementById('fecharApontModal');
const cancelarApont = document.getElementById('cancelarApont');
const apontStatus = document.getElementById('apontStatus');
const apontMotivo = document.getElementById('apontMotivo');

function abrirApontModal(maquinaId){
  if(!userPodeApontar || !apontModal) return;
  const maq = MAQUINAS.find(m=>m.id===maquinaId);
  if(!maq) return;
  apontForm.reset();
  document.getElementById('apontMaquinaId').value = maq.id;
  document.getElementById('apontOrdemId').value = maq.ordem || '';
  document.getElementById('apontMaquinaNome').value = `${maq.id} - ${maq.nome}`;
  document.getElementById('apontOrdemLabel').value = maq.ordem && maq.ordem !== '-' ? `${maq.ordem} - ${maq.produto}` : 'Sem OP vinculada';
  document.getElementById('apontStatus').value = 'parada';
  apontFormMsg.textContent = '';
  apontFormMsg.className = 'form-msg';
  apontModal.classList.add('active');
  apontModal.setAttribute('aria-hidden','false');
}

function fecharModalApont(){
  if(!apontModal) return;
  apontModal.classList.remove('active');
  apontModal.setAttribute('aria-hidden','true');
}

function atualizarMotivoParada(){
  const parado = apontStatus?.value === 'parada';
  if(apontMotivo) apontMotivo.disabled = !parado;
}

fecharApontModal?.addEventListener('click', fecharModalApont);
cancelarApont?.addEventListener('click', fecharModalApont);
apontModal?.addEventListener('click', e=>{ if(e.target === apontModal) fecharModalApont(); });
apontStatus?.addEventListener('change', atualizarMotivoParada);

apontForm?.addEventListener('submit', async e=>{
  e.preventDefault();
  if(typeof firebaseSalvarApontamento !== 'function'){
    apontFormMsg.textContent = 'Firebase ainda nao esta pronto para apontamentos.';
    apontFormMsg.className = 'form-msg error';
    return;
  }

  const form = new FormData(apontForm);
  const status = String(form.get('status') || 'parada');
  const motivo = status === 'parada' ? String(form.get('motivo') || '').trim() : '';
  const apontamento = {
    maquina: String(form.get('maquina') || ''),
    ordem: String(form.get('ordem') || ''),
    status,
    motivo,
    observacao: String(form.get('observacao') || '').trim(),
    produzido: Number(form.get('produzido') || 0),
    refugo: Number(form.get('refugo') || 0),
  };

  if(status === 'parada' && !motivo){
    apontFormMsg.textContent = 'Informe o motivo da parada.';
    apontFormMsg.className = 'form-msg error';
    return;
  }

  try {
    apontFormMsg.textContent = 'Salvando apontamento...';
    apontFormMsg.className = 'form-msg';
    await firebaseSalvarApontamento(apontamento);
    fecharModalApont();
  } catch(err) {
    console.error(err);
    apontFormMsg.textContent = 'Nao foi possivel salvar o apontamento.';
    apontFormMsg.className = 'form-msg error';
  }
});

/* DETALHE DO MATERIAL E COMPRA */
const materialModal = document.getElementById('materialModal');
const fecharMaterialModal = document.getElementById('fecharMaterialModal');
const cancelarMaterial = document.getElementById('cancelarMaterial');
const materialCompraForm = document.getElementById('materialCompraForm');
const materialFormMsg = document.getElementById('materialFormMsg');
const compraPanel = document.getElementById('compraPanel');
const abrirCompraBtn = document.getElementById('abrirCompraBtn');
const salvarCompraBtn = document.getElementById('salvarCompraBtn');

function podeSolicitarCompra(mat){
  return userPodeGerir && mat && (!mat.demonstracao || empresaToken === 'ARL-QUI-4H7VX');
}

function preencherMaterialDetalhe(mat){
  const info=estoqueStatusInfo(mat);
  const sugestao=estoqueReposicaoSugerida(mat);
  document.getElementById('matDetailNome').textContent = mat.mat || '-';
  document.getElementById('matDetailCod').textContent = mat.cod || '-';
  document.getElementById('matDetailQtd').textContent = `${Number(mat.qtd || 0).toLocaleString('pt-BR')} ${mat.un || ''}`;
  document.getElementById('matDetailMin').textContent = `${Number(mat.min || 0).toLocaleString('pt-BR')} ${mat.un || ''}`;
  document.getElementById('matDetailStatus').textContent = info.texto;
  document.getElementById('matDetailSugestao').textContent = `${sugestao.toLocaleString('pt-BR')} ${mat.un || ''}`;
  document.getElementById('matDetailLote').textContent = mat.lote || '-';
  document.getElementById('matDetailFornecedor').textContent = mat.fornecedor || '-';
  document.getElementById('matDetailLocalizacao').textContent = mat.localizacao || '-';
  document.getElementById('matDetailOrigem').textContent = mat.demonstracao ? 'Demonstração' : 'Cadastro da empresa';
  document.getElementById('compraMaterialCod').value = mat.cod || '';
  document.getElementById('compraQtd').value = sugestao;
  document.getElementById('compraPrioridade').value = estoqueNivel(mat)==='critico' || estoqueNivel(mat)==='baixo' ? 'Alta' : 'Media';
  document.getElementById('compraObs').value = estoqueNivel(mat)==='ok' ? '' : 'Material com estoque abaixo do nivel recomendado.';
  if(abrirCompraBtn) abrirCompraBtn.style.display = podeSolicitarCompra(mat) ? '' : 'none';
  if(materialFormMsg){
    materialFormMsg.textContent = podeSolicitarCompra(mat)
      ? (mat.demonstracao ? 'A solicitação deste material será registrada como demonstrativa.' : 'Revise os dados antes de solicitar compra.')
      : (userPodeGerir ? 'Solicitações de compra indisponíveis para este item demonstrativo.' : 'Somente gestores podem solicitar compra.');
    materialFormMsg.className = 'form-msg';
  }
}

function abrirMaterialModal(cod){
  const mat=ESTOQUE.find(e=>String(e.cod)===String(cod));
  if(!mat || !materialModal) return;
  materialDetalheAtual=mat;
  materialCompraForm?.reset();
  compraPanel?.classList.remove('active');
  if(salvarCompraBtn) salvarCompraBtn.style.display='none';
  preencherMaterialDetalhe(mat);
  materialModal.classList.add('active');
  materialModal.setAttribute('aria-hidden','false');
}

function fecharModalMaterial(){
  if(!materialModal) return;
  materialModal.classList.remove('active');
  materialModal.setAttribute('aria-hidden','true');
  materialDetalheAtual=null;
}

abrirCompraBtn?.addEventListener('click',()=>{
  if(!podeSolicitarCompra(materialDetalheAtual)) return;
  compraPanel?.classList.add('active');
  if(salvarCompraBtn) salvarCompraBtn.style.display='';
  if(materialFormMsg) materialFormMsg.textContent='Preencha a quantidade e envie a solicitacao para compras.';
  setTimeout(()=>document.getElementById('compraQtd')?.focus(),30);
});
fecharMaterialModal?.addEventListener('click', fecharModalMaterial);
cancelarMaterial?.addEventListener('click', fecharModalMaterial);
materialModal?.addEventListener('click', e=>{ if(e.target === materialModal) fecharModalMaterial(); });

materialCompraForm?.addEventListener('submit', async e=>{
  e.preventDefault();
  if(!podeSolicitarCompra(materialDetalheAtual)) return;
  if(typeof firebaseSalvarSolicitacaoCompra !== 'function'){
    materialFormMsg.textContent='Firebase ainda nao esta pronto para solicitacoes de compra.';
    materialFormMsg.className='form-msg error';
    return;
  }
  const form=new FormData(materialCompraForm);
  const quantidade=Number(form.get('quantidade') || 0);
  if(!quantidade || quantidade <= 0){
    materialFormMsg.textContent='Informe uma quantidade valida.';
    materialFormMsg.className='form-msg error';
    return;
  }
  const solicitacao={
    material: materialDetalheAtual.mat || '',
    cod: materialDetalheAtual.cod || '',
    unidade: materialDetalheAtual.un || '',
    quantidade,
    prioridade: String(form.get('prioridade') || 'Media'),
    observacao: String(form.get('observacao') || '').trim(),
    estoqueAtual: Number(materialDetalheAtual.qtd || 0),
    estoqueMinimo: Number(materialDetalheAtual.min || 0),
    ...(materialDetalheAtual.demonstracao ? {demonstracao: true} : {}),
    status: 'pendente'
  };
  try{
    materialFormMsg.textContent='Enviando solicitacao...';
    materialFormMsg.className='form-msg';
    await firebaseSalvarSolicitacaoCompra(solicitacao);
    materialFormMsg.textContent = solicitacao.demonstracao
      ? 'Solicitação de compra demonstrativa registrada.'
      : 'Solicitação de compra enviada.';
    compraPanel?.classList.remove('active');
    if(salvarCompraBtn) salvarCompraBtn.style.display='none';
  }catch(err){
    console.error(err);
    materialFormMsg.textContent='Nao foi possivel enviar a solicitacao.';
    materialFormMsg.className='form-msg error';
  }
});

function sair(){
  sessionStorage.clear();
  window.location.href='login.html';
}

/* ── FIREBASE AUTH ── */
