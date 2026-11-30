(async () => {
  const { initializeApp } = await import("https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js");  const { getAuth, onAuthStateChanged, createUserWithEmailAndPassword, signOut } = await import("https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js");  const { getDatabase, ref, get, onValue, set, update, push, serverTimestamp, query, orderByChild, equalTo, remove } = await import("https://www.gstatic.com/firebasejs/10.7.1/firebase-database.js");
  const firebaseConfig = {
    apiKey:            "AIzaSyB4y1rt9_Jynm1M0wO21r-PZPMq5QdxtYY",
    authDomain:        "projeto-integrado-ariline.firebaseapp.com",
    projectId:         "projeto-integrado-ariline",
    storageBucket:     "projeto-integrado-ariline.firebasestorage.app",
    messagingSenderId: "990947686480",
    appId:             "1:990947686480:web:e5707c91aa62a985e9f955",
    databaseURL:       "https://projeto-integrado-ariline-default-rtdb.firebaseio.com",
  };

  const app  = initializeApp(firebaseConfig);
  const secondaryApp = initializeApp(firebaseConfig, 'secondary-user-creator');
  const auth = getAuth(app);
  const secondaryAuth = getAuth(secondaryApp);
  const db   = getDatabase(app);

  const splash = document.getElementById('splash');
  const denied = document.getElementById('denied');
  const appEl  = document.getElementById('app');

  /* empresas mock — em produção viria do Firebase */
  const EMPRESAS_DB = {
    'ARL-DIAD-7F3K9': { nome:'Plastik Diadema Ltda.',   setor:'Plástico e Borracha' },
    'ARL-SBC-2M8QR':  { nome:'MetalParts S. Bernardo',  setor:'Metal-mecânica'      },
    'ARL-MAUA-5P1XZ': { nome:'AlimFlex Mauá',           setor:'Alimentos'           },
    'ARL-PAP-6N4QZ':  { nome:'PapelNova Diadema Ltda.', setor:'Papel e Embalagem'   },
    'ARL-QUI-4H7VX':  { nome:'QuímicaSul Mauá Ltda.',  setor:'Química e Farmacêutica' },
  };

  function chaveEmpresaDemo(token, nomeEmpresa){
    if(EMPRESAS_DB[token]) return token;
    const prefixo=String(token || '').match(/^ARL-(DIAD|SBC|MAUA|PAP|QUI)-[A-Z0-9]+$/)?.[1];
    const chave=prefixo ? 'DEMO-'+prefixo : '';
    const nome=String(nomeEmpresa || '').trim().toLocaleLowerCase('pt-BR');
    const nomeDemo=String(EMPRESAS_DB[chave]?.nome || '').trim().toLocaleLowerCase('pt-BR');
    return nome && nome===nomeDemo ? chave : token;
  }

  function toArray(obj){ return obj ? Object.entries(obj).map(([id,val])=>({id, ...val})) : []; }
  function combinarRegistrosDemo(origem, complementos){
    const registros=toArray(origem);
    const chavesRegistro=registro=>[registro.id,registro.codigo,registro.cod].filter(Boolean).map(String);
    const existentes=new Set(registros.flatMap(chavesRegistro));
    for(const complemento of (complementos || [])){
      const chaves=chavesRegistro(complemento);
      if(chaves.some(chave=>existentes.has(chave))) continue;
      registros.push({...complemento,demonstracao:true});
      chaves.forEach(chave=>existentes.add(chave));
    }
    return registros;
  }
  function combinarMaquinas(remotas, demonstracao, excluidas){
    const porCodigo={};
    [demonstracao,remotas].forEach((fonte,indiceFonte)=>Object.entries(fonte || {}).forEach(([chave,maquina])=>{
      if(!maquina)return;
      const id=String(maquina.id || chave);
      if(indiceFonte===0 && excluidas?.[id]===true) return;
      porCodigo[id]={...(porCodigo[id] || {}),...maquina,id,...(indiceFonte===1?{demonstracao:maquina.demonstracao===true}:{})};
    }));
    return porCodigo;
  }
  function isAtiva(op){ return !['concluido','cancelada','cancelado'].includes(op.status); }
  function podeAdministrarCargo(cargo){ return ['gestores','administradores','admin'].includes(cargo); }
  function podeAdministrarUsuarios(){ return podeAdministrarCargo(userCargo); }
  function planoLimiteUsuarios(plano){
    return { basico: 5, profissional: 20, enterprise: 0 }[plano || 'profissional'] ?? 20;
  }

  const DATA_LIMITE_DEMO = new Date('2026-12-01T23:59:59-03:00');
  function dataReferenciaDemo(){
    return new Date(Math.min(Date.now(), DATA_LIMITE_DEMO.getTime()));
  }

  function gerarApontamentosDemo(token, local){
    if(!local?.kpi || !Array.isArray(local.barChart)) return [];
    const texto=String(local.kpi.producao || '0').toLowerCase().replace(',', '.');
    const multiplicador=texto.endsWith('t') || texto.endsWith('k') ? 1000 : 1;
    const base=(parseFloat(texto) || 0) * multiplicador;
    const maquinas=local.maquinas || [], ordens=local.ordens || [];
    const registros=[];
    const referencia=dataReferenciaDemo();
    for(let offset=20;offset>=0;offset--){
      const indiceDia=(20-offset)%local.barChart.length;
      const eficiencia=Number(local.barChart[indiceDia]) || 72;
      const total=Math.max(1,Math.round(base * (eficiencia/100) * .88));
      const partes=[.36,.34,.30].map(p=>Math.round(total*p));
      partes[2]+=total-partes.reduce((s,n)=>s+n,0);
      for(let turno=0;turno<3;turno++){
        const maquina=maquinas[(offset*3+turno)%Math.max(maquinas.length,1)] || {};
        const ordem=ordens[(offset+turno)%Math.max(ordens.length,1)] || {};
        const data=new Date(referencia); data.setDate(data.getDate()-offset); data.setHours(7+turno*4,12+((offset*7+turno*11)%40),0,0);
        if(data>referencia) data.setTime(referencia.getTime());
        const refugo=Math.round(partes[turno] * ((8+((token.charCodeAt(indiceDia%token.length)+offset+turno*3)%12))/1000));
        const diaId=data.toISOString().slice(0,10);
        registros.push({id:`demo-${token}-${diaId}-${turno}`,ordem:ordem.id || '-',maquina:maquina.id || '-',produzido:partes[turno],refugo,criadoEm:data.toISOString(),criadoPorNome:maquina.op || `Operador ${turno+1}`,observacao:`Apontamento do turno ${String.fromCharCode(65+turno)} · registro de produção`,demonstracao:true});
      }
    }
    return registros;
  }

  function gerarExpedicoesDemo(token, local){
    if(!local?.kpi) return [];
    const ordens=local.ordens || [];
    const destinos=['Centro de Distribuição','Unidade Industrial','Cliente Regional','Expedição Sudeste','Centro Logístico','Planta do cliente · Guarulhos','CD Sul · Curitiba','Unidade fabril · Campinas','Operador logístico · Jundiaí','Armazém regional · Santos','CD Interior · Ribeirão Preto','Unidade industrial · Sorocaba'];
    const transportadoras=['Rota Sul Logística','TransVale','Carga Certa','Expresso Industrial','ViaNorte','Rodomax','Carga Brasil','LogisPrime'];
    const responsaveis=['Marcos V.','Priscila V.','Gilson P.','Wagner L.','Patrícia S.','Fábio L.'];
    const observacoes=[
      'Janela de recebimento confirmada com o cliente.',
      'Separação vinculada à ordem e ao lote informado.',
      'Conferência de volumes agendada para o próximo turno.',
      'Documentação de transporte anexada ao romaneio.',
      'Carga agrupada por lote para reduzir movimentações.',
      'Agendamento confirmado com a transportadora.',
      'Etiqueta de rastreabilidade validada na doca.',
      'Prioridade de saída alinhada com o planejamento.',
      'Diferença de quantidade registrada para revisão.',
      'Carga pronta e identificada na área de expedição.',
      'Lacre conferido antes do carregamento.',
      'Comprovante de entrega recebido do destinatário.',
    ];
    const estados=['pendente','separacao','conferencia','pendente','pronto','enviado','separacao','pendente','conferencia','pronto','enviado','separacao'];
    const referencia=dataReferenciaDemo();
    return estados.map((status,i)=>{
      const ordem=ordens[i%Math.max(ordens.length,1)] || {};
      const quantidadeTexto=String(ordem.qty || '1.200 un');
      const unidade=quantidadeTexto.trim().split(/\s+/).at(-1) || 'un';
      const numeroTexto=quantidadeTexto.match(/[\d.]+/)?.[0] || '1200';
      const quantidadeBase=Number(numeroTexto.replace(/\./g,'')) || 1200;
      const quantidade=Math.max(1,Math.round(quantidadeBase*(.82+(i%4)*.04)));
      const diasAtras= [0,1,2,3,4,5,7,8,10,12,14,17][i];
      const criado=new Date(referencia); criado.setDate(criado.getDate()-diasAtras); criado.setHours(7+(i%8),10+(i%6)*8,0,0);
      if(criado>referencia) criado.setTime(referencia.getTime());
      const previsao=new Date(criado); previsao.setDate(previsao.getDate()+(i%3)+1); previsao.setHours(15+(i%3),0,0,0);
      if(previsao>DATA_LIMITE_DEMO) previsao.setTime(DATA_LIMITE_DEMO.getTime());
      const conferida=['conferencia','pronto','enviado'].includes(status);
      const divergente=i===8;
      const quantidadeConferida=conferida ? quantidade-(divergente?Math.max(1,Math.round(quantidade*.003)):0) : undefined;
      const enviado=new Date(referencia); enviado.setDate(enviado.getDate()-(i===5?0:2)); enviado.setHours(14+(i%3),20,0,0);
      if(enviado>referencia) enviado.setTime(referencia.getTime());
      const criadoPorNome=responsaveis[i%responsaveis.length];
      return {
        id:`${token}-EXP-${String(501+i)}`,codigo:`EXP-${String(501+i)}`,demonstracao:true,
        produto:ordem.prod || ordem.produto || 'Produto acabado',destino:destinos[i],quantidade,unidade,
        transportadora:transportadoras[i%transportadoras.length],previsao:previsao.toISOString(),opRef:ordem.id || '-',
        status,criadoEm:criado.toISOString(),atualizadoEm:conferida?new Date(referencia).toISOString():criado.toISOString(),
        enviadoEm:status==='enviado'?enviado.toISOString():'',quantidadeConferida,
        conferenciaObs:conferida?(divergente?'Recontagem solicitada: diferença inferior a 0,5%.':'Conferência concluída sem divergência.'):'',
        conferidoPor:conferida?`demo-${token}-${String(1+(i%4))}`:'',
        conferidoPorNome:conferida?responsaveis[(i+2)%responsaveis.length]:'',
        conferidoEm:conferida?new Date(referencia).toISOString():'',divergencia:divergente,
        criadoPorNome,observacao:observacoes[i],
      };
    });
  }

  function normalizarDados(info, maquinasObj, ordensObj, estoqueObj, apontamentosObj, expedicoesObj, processosObj, layoutPlanta, turnosEncerradosObj){
    const todasOrdens = toArray(ordensObj).map(o=>({
      id: o.id,
      prod: o.prod || o.produto || '',
      produto: o.produto || o.prod || '',
      status: o.status || 'andamento',
      prog: Number(o.prog || 0),
      maq: o.maq || o.maquina || '',
      maquina: o.maquina || o.maq || '',
      qty: o.qty || o.quantidade || '',
      turno: o.turno || '-',
      demonstracao: o.demonstracao === true,
    }));
    const ordensAtivas = todasOrdens.filter(isAtiva);
    const maquinas = toArray(maquinasObj).map(m=>{
      const opAtual = ordensAtivas.find(o=>o.maquina === m.id || o.maq === m.id);
      const ordemInativa = todasOrdens.some(o=>o.id===m.ordem && !isAtiva(o));
      return {
        id: m.id,
        nome: m.nome || m.id,
        setor: m.setor || 'injecao',
        status: m.status || (opAtual ? opAtual.status : 'parada'),
        ordem: opAtual?.id || (!ordemInativa && m.ordem) || '-',
        produto: opAtual?.produto || m.produto || '-',
        prog: Number(opAtual?.prog ?? m.prog ?? 0),
        tipo: m.tipo || 'Maquina',
        visual: m.visual || '',
        op: m.operador || m.op || '-',
        operador: m.operador || m.op || '',
        capacidade: m.capacidade || '',
        fabricante: m.fabricante || '',
        modelo: m.modelo || '',
        observacao: m.observacao || '',
        motivoParada: m.motivoParada || '',
        observacaoParada: m.observacaoParada || '',
        demonstracao: m.demonstracao === true,
        editavelNoMapa: m.editavelNoMapa === true,
        posicaoManual: m.posicaoManual === true,
        rx: m.rx,
        ry: m.ry,
        posicao: m.posicao,
      };
    });
    const estoque = toArray(estoqueObj).map(e=>({ cod:e.cod || e.id, ...e }));
    const apontamentos = toArray(apontamentosObj);
    const expedicoes = toArray(expedicoesObj).map(e=>({
      id: e.id,
      codigo: e.codigo || e.id,
      destino: e.destino || '',
      produto: e.produto || '',
      quantidade: Number(e.quantidade || 0),
      unidade: e.unidade || 'un',
      transportadora: e.transportadora || '',
      previsao: e.previsao || '',
      opRef: e.opRef || '',
      observacao: e.observacao || '',
      quantidadeConferida: Number.isFinite(Number(e.quantidadeConferida)) ? Number(e.quantidadeConferida) : undefined,
      conferenciaObs: e.conferenciaObs || '',
      conferidoPor: e.conferidoPor || '',
      conferidoPorNome: e.conferidoPorNome || '',
      conferidoEm: e.conferidoEm || '',
      divergencia: e.divergencia === true,
      status: e.status || 'pendente',
      criadoEm: e.criadoEm || '',
      atualizadoEm: e.atualizadoEm || '',
      enviadoEm: e.enviadoEm || '',
      criadoPorNome: e.criadoPorNome || '',
      demonstracao: e.demonstracao === true,
    }));
    const processos = processosObj || {};
    const processosSegmento = {
      lotes: processos.lotes ? Object.values(processos.lotes).filter(Boolean) : [],
      controles: processos.controles ? Object.entries(processos.controles).filter(([,ativo])=>ativo).map(([id])=>Number(id)).filter(Number.isFinite) : [],
    };
    const turnosEncerrados=toArray(turnosEncerradosObj).map(turno=>({...turno,resumo:turno.resumo||{}}));
    return { info: info || {}, maquinas, ordensAtivas, estoque, apontamentos, expedicoes, processosSegmento, layoutPlanta: layoutPlanta || {expansoes:{}}, turnosEncerrados };
  }

  function atualizarTelaComDados(token, empresa, dados){
    MAQUINAS = dados.maquinas;
    LAYOUT_PLANTA = dados.layoutPlanta || {expansoes:{}};
    ORDENS = dados.ordensAtivas;
    ESTOQUE = dados.estoque;
    APONTAMENTOS = dados.apontamentos || [];
    EXPEDICOES = dados.expedicoes || [];
    TURNOS_ENCERRADOS = dados.turnosEncerrados || [];
    REGISTROS_PROCESSO_REMOTOS = dados.processosSegmento || { lotes:[], controles:[] };
    empresaData = empresa;
    empresaToken = token;
    aplicarPermissoes();
    prepararControlesMapa();

    document.getElementById('empNome').textContent  = empresa.nome;
    document.getElementById('empToken').textContent = token;
    atualizarUserMenu();

    const op = MAQUINAS.filter(m=>m.status==='operando').length;
    const setup = MAQUINAS.filter(m=>m.status==='setup').length;
    const par = MAQUINAS.filter(m=>m.status==='parada').length;
    const oee = Number(dados.info.oee || 0);

    document.getElementById('dash-sub').textContent = `${empresa.nome} - turno atual`;
    document.getElementById('ordens-sub').textContent = `${empresa.nome} - ${ORDENS.length} ordens ativas`;
    document.getElementById('kpi-oee').textContent = oee || '-';
    document.getElementById('kpi-ordens').textContent = ORDENS.length;
    document.getElementById('kpi-maq').textContent = `${op}/${MAQUINAS.length}`;
    document.getElementById('kpi-oee-d').textContent = 'indicador cadastrado';
    document.getElementById('kpi-maq-d').textContent = `${op} operando agora`;
    document.getElementById('kpi-oee-d').className = 'kpi-delta up';

    document.querySelector('[data-cnt="op"]').textContent = op;
    document.querySelector('[data-cnt="setup"]').textContent = setup;
    document.querySelector('[data-cnt="par"]').textContent = par;
    document.getElementById('ordBadge').textContent = ORDENS.length;

    splash.style.opacity = '0';
    setTimeout(()=>{ splash.style.display='none'; },500);
    appEl.style.display = 'flex';

    renderSidebar();
    renderOrdens();
    renderEstoque();
    renderExpedicao();
    aplicarTemaDashboard();
    renderDashboardOperations(dados.apontamentos);
    renderPassagemTurno();
    renderMachineStatus();
    renderPowerBi();
    renderAlertas();
    preencherMaquinasOP();
    if(document.getElementById('view-processos')?.classList.contains('active')) renderProcessosSegmento();
    if(ctx) drawMapa();
  }

  function mostrarApp(user, dadosUsuario){
    currentUser = user;
    currentUserName = dadosUsuario.nome || user.email || '-';
    atualizarUserMenu();
    const token = dadosUsuario.tokenEmpresa;
    if(!token){ mostrarNegado(); return; }
    const baseRef = ref(db, `empresas/${token}`);

    firebaseSalvarPowerBiUrl = async (url)=>{
      if(!userPodeGerir) throw new Error('Somente gestor pode configurar o relatorio da empresa.');
      await update(ref(db, `empresas/${token}/info`), {
        powerBiUrl: url,
        powerBiAtualizadoEm: new Date().toISOString(),
        powerBiAtualizadoPor: user.uid,
      });
    };
    firebaseRemoverPowerBiUrl = async ()=>{
      if(!userPodeGerir) throw new Error('Somente gestor pode remover o relatorio da empresa.');
      await update(ref(db, `empresas/${token}/info`), {
        powerBiUrl: null,
        powerBiAtualizadoEm: new Date().toISOString(),
        powerBiAtualizadoPor: user.uid,
      });
    };
    firebaseEncerrarTurno = async (encerramento)=>{
      if(!(userPodeApontar || userPodeGerir)) throw new Error('Seu perfil não pode encerrar turnos.');
      const agora=new Date().toISOString();
      const resumo=encerramento.resumo || {};
      const registro={
        turno:encerramento.turno || 'A',
        pendencias:encerramento.pendencias || '',
        proximoResponsavel:encerramento.proximoResponsavel || '',
        resumo:{
          operando:Number(resumo.operando)||0, parada:Number(resumo.parada)||0,
          ordens:Number(resumo.ordens)||0, produzido:Number(resumo.produzido)||0,
          refugo:Number(resumo.refugo)||0, apontamentos:Number(resumo.apontamentos)||0,
        },
        encerradoEm:agora, encerradoPor:user.uid, encerradoPorNome:currentUserName, cargo:userCargo,
      };
      await Promise.all([
        set(push(ref(db, `empresas/${token}/turnosEncerrados`)),registro),
        set(push(ref(db, `empresas/${token}/apontamentos`)),{
          ordem:'',maquina:'',status:'turno_encerrado',
          observacao:`Turno ${registro.turno} encerrado${registro.pendencias?`: ${registro.pendencias}`:''}`,
          criadoEm:agora,criadoPor:user.uid,criadoPorNome:currentUserName,cargo:userCargo,
        }),
      ]);
    };

    firebaseSalvarMaquinaPlanta = async (maquina)=>{
      if(!(userPodeApontar || userPodeGerir)) throw new Error('Seu perfil não pode editar a planta.');
      const codigo=String(maquina.id || '').trim().toUpperCase();
      if(!/^[A-Z0-9_-]{2,18}$/.test(codigo)) throw new Error('Código de máquina inválido.');
      const existente=await get(ref(db,`empresas/${token}/maquinas/${codigo}`));
      if(existente.exists()) throw new Error('Esse código já está cadastrado nesta empresa.');
      await set(ref(db,`empresas/${token}/maquinas/${codigo}`),{...maquina,id:codigo,criadoPor:user.uid,cargo:userCargo});
    };
    firebaseAtualizarPosicaoMaquina = async (codigo,posicao)=>{
      if(!(userPodeApontar || userPodeGerir)) throw new Error('Seu perfil nao pode mover maquinas.');
      const maquina=await get(ref(db,`empresas/${token}/maquinas/${codigo}`));
      if(!maquina.exists() || maquina.val().editavelNoMapa !== true) throw new Error('As máquinas existentes fazem parte do layout fixo da planta.');
      await update(ref(db,`empresas/${token}/maquinas/${codigo}`),{rx:posicao.rx,ry:posicao.ry,posicaoManual:true,atualizadoEm:new Date().toISOString()});
    };
    firebaseAtualizarCadastroMaquina = async (codigo,dados)=>{
      if(!userPodeGerir) throw new Error('Seu perfil nao pode editar maquinas.');
      const maquinaRef=ref(db,`empresas/${token}/maquinas/${codigo}`);
      const maquina=await get(maquinaRef);
      const cadastro=MAQUINAS.find(item=>item.id===codigo);
      if(!maquina.exists() && !cadastro?.demonstracao) throw new Error('Máquina não encontrada.');
      const base=maquina.exists()?{}:{id:codigo,setor:cadastro.setor,demonstracao:true};
      await update(maquinaRef,{...base,...dados,atualizadoEm:new Date().toISOString()});
    };
    firebaseRemoverMaquinaPlanta = async (codigo)=>{
      if(!userPodeGerir) throw new Error('Seu perfil nao pode excluir maquinas.');
      const path=`empresas/${token}`;
      const cadastro=MAQUINAS.find(item=>item.id===codigo);
      const [maquinaSnapshot,ordensSnapshot]=await Promise.all([
        get(ref(db,`${path}/maquinas/${codigo}`)),
        get(ref(db,`${path}/ordens`)),
      ]);
      if(!cadastro || (!maquinaSnapshot.exists() && !cadastro.demonstracao)){
        throw new Error('Máquina não encontrada.');
      }
      const ordens=ordensSnapshot.val() || {};
      const ordem=Object.values(ordens).find(op=>
        isAtiva(op) && (op.maquina || op.maq)===codigo);
      const vinculo=maquinaSnapshot.val()?.ordem;
      const ordemVinculada=ordens[vinculo];
      if(ordem || (vinculo && vinculo!=='-' && (!ordemVinculada || isAtiva(ordemVinculada)))){
        throw new Error('Encerre ou desvincule a ordem de produção antes de excluir a máquina.');
      }
      await update(ref(db,path),{
        [`maquinas/${codigo}`]:null,
        [`maquinasExcluidas/${codigo}`]:true,
      });
    };
    firebaseSalvarExpansaoPlanta = async (layout)=>{
      if(!(userPodeApontar || userPodeGerir)) throw new Error('Seu perfil não pode editar a planta.');
      await set(ref(db,`empresas/${token}/layoutPlanta`),layout);
    };

    firebaseSalvarOP = async (op)=>{
      if(!userPodeGerir) throw new Error('Somente gestor ou supervisor pode criar ordens.');
      if(!/^[A-Z0-9_-]+$/.test(op.id)) throw new Error('Código da OP inválido.');
      const path=`empresas/${token}`;
      const cadastro=MAQUINAS.find(item=>item.id===op.maquina);
      if(!cadastro || !maquinaDisponivelParaOP(cadastro)) throw new Error('Selecione uma máquina disponível.');
      const [maquinaSnapshot,ordensSnapshot]=await Promise.all([
        get(ref(db,`${path}/maquinas/${op.maquina}`)),
        get(ref(db,`${path}/ordens`)),
      ]);
      const ordens=ordensSnapshot.val() || {};
      if(Object.hasOwn(ordens,op.id) || ORDENS.some(ordem=>ordem.id===op.id)){
        throw new Error('Já existe uma OP com esse código.');
      }
      const maquina=maquinaSnapshot.val();
      if((maquina && !maquinaDisponivelParaOP(maquina)) ||
        Object.values(ordens).some(ordem=>isAtiva(ordem) && (ordem.maquina || ordem.maq)===op.maquina)){
        throw new Error('Esta máquina já está em uso ou indisponível.');
      }
      if(!maquina && !cadastro.demonstracao) throw new Error('Máquina não encontrada.');
      await update(ref(db,path),{
        [`ordens/${op.id}`]:{
          id:op.id,produto:op.produto,maquina:op.maquina,qty:op.qty,prog:op.prog,turno:op.turno,
          status:'setup',criadoEm:new Date().toISOString(),criadoPor:user.uid,
        },
        ...(!maquina && {
          [`maquinas/${op.maquina}/id`]:cadastro.id,
          [`maquinas/${op.maquina}/nome`]:cadastro.nome,
          [`maquinas/${op.maquina}/setor`]:cadastro.setor,
          [`maquinas/${op.maquina}/tipo`]:cadastro.tipo,
        }),
        [`maquinas/${op.maquina}/demonstracao`]:false,
        [`maquinas/${op.maquina}/status`]:'setup',
        [`maquinas/${op.maquina}/ordem`]:op.id,
        [`maquinas/${op.maquina}/produto`]:op.produto,
        [`maquinas/${op.maquina}/prog`]:op.prog,
        [`maquinas/${op.maquina}/atualizadoEm`]:serverTimestamp(),
      });
    };
    firebaseIniciarProducao = async (opId,maquinaId,observacao)=>{
      if(!(userPodeApontar || userPodeGerir)) throw new Error('Seu perfil não pode iniciar produções.');
      const path=`empresas/${token}`;
      const cadastro=MAQUINAS.find(item=>item.id===maquinaId);
      const ordemVisivel=ORDENS.find(item=>item.id===opId);
      if(!cadastro || cadastro.ordem!==opId) throw new Error('A máquina não está vinculada a esta OP.');
      const [ordemSnapshot,maquinaSnapshot]=await Promise.all([
        get(ref(db,`${path}/ordens/${opId}`)),
        get(ref(db,`${path}/maquinas/${maquinaId}`)),
      ]);
      const ordem=ordemSnapshot.val() || (ordemVisivel?.demonstracao ? ordemVisivel : null);
      if(ordem?.status!=='setup') throw new Error('Somente ordens em setup podem ser iniciadas.');
      const maquina=maquinaSnapshot.val();
      if((ordem.maquina || ordem.maq)!==maquinaId || (maquina?.ordem && maquina.ordem!=='-' && maquina.ordem!==opId)){
        throw new Error('O vínculo da máquina foi alterado. Atualize a tela.');
      }
      if(!maquina && !cadastro.demonstracao) throw new Error('Máquina não encontrada.');
      const agora=new Date().toISOString();
      const produto=ordem.produto || ordem.prod || '';
      const registro={
        ordem:opId,maquina:maquinaId,status:'operando',
        observacao:observacao||'Produção iniciada após conferência de setup.',
        criadoEm:agora,criadoPor:user.uid,criadoPorNome:currentUserName,cargo:userCargo,
      };
      await update(ref(db,path),{
        [`ordens/${opId}`]:{
          ...ordem,id:opId,produto,maquina:maquinaId,demonstracao:false,
          status:'andamento',iniciadoEm:ordem.iniciadoEm||agora,iniciadoPor:user.uid,atualizadoEm:serverTimestamp(),
        },
        ...(!maquina && {
          [`maquinas/${maquinaId}/id`]:cadastro.id,
          [`maquinas/${maquinaId}/nome`]:cadastro.nome,
          [`maquinas/${maquinaId}/setor`]:cadastro.setor,
          [`maquinas/${maquinaId}/tipo`]:cadastro.tipo,
        }),
        [`maquinas/${maquinaId}/demonstracao`]:false,
        [`maquinas/${maquinaId}/status`]:'operando',
        [`maquinas/${maquinaId}/ordem`]:opId,
        [`maquinas/${maquinaId}/produto`]:produto,
        [`maquinas/${maquinaId}/atualizadoEm`]:serverTimestamp(),
        [`apontamentos/inicio-${opId}`]:registro,
      });
    };

    firebaseSalvarProcessoLote = async (lote)=>{
      if(!userPodeGerir) throw new Error('Somente gestor ou supervisor pode cadastrar lotes.');
      const codigo=String(lote.codigo || '').trim().toUpperCase();
      const chave=codigo.replace(/[^A-Z0-9_-]/g,'-');
      if(!chave) throw new Error('Código de lote inválido.');
      const path=`empresas/${token}/processosSegmento/lotes/${chave}`;
      const existente=await get(ref(db,path));
      if(existente.exists()) throw new Error('Já existe um lote com este código.');
      const agora=new Date().toISOString();
      await set(ref(db,path),{...lote,codigo,criadoEm:agora,criadoPor:user.uid,criadoPorNome:currentUserName,cargo:userCargo,atualizadoEm:agora});
    };
    firebaseAtualizarProcessoLote = async (lote)=>{
      if(!userPodeGerir) throw new Error('Somente gestor ou supervisor pode atualizar lotes.');
      const chave=String(lote.codigo || '').trim().toUpperCase().replace(/[^A-Z0-9_-]/g,'-');
      if(!chave) throw new Error('Código de lote inválido.');
      await update(ref(db,`empresas/${token}/processosSegmento/lotes/${chave}`),{status:lote.status,atualizadoEm:new Date().toISOString(),atualizadoPor:user.uid});
    };
    firebaseSalvarProcessoControles = async (controles)=>{
      if(!(userPodeApontar || userPodeGerir)) throw new Error('Seu perfil não pode atualizar controles de qualidade.');
      const controlesAtivos=Object.fromEntries((controles || []).map(id=>[String(id),true]));
      const path=`empresas/${token}/processosSegmento`;
      await Promise.all([
        set(ref(db,`${path}/controles`),controlesAtivos),
        set(push(ref(db,`${path}/historico`)),{tipo:'controle_qualidade',controles:controlesAtivos,criadoEm:new Date().toISOString(),criadoPor:user.uid,criadoPorNome:currentUserName,cargo:userCargo})
      ]);
    };

    firebaseEncerrarOP = async (opId, maquinaId)=>{
      const path = `empresas/${token}`;
      const agora = new Date().toISOString();
      await Promise.all([
        update(ref(db, `${path}/ordens/${opId}`), { status:'concluido', prog:100, encerradoEm:agora, encerradoPor:user.uid, atualizadoEm:serverTimestamp() }),
        update(ref(db, `${path}/maquinas/${maquinaId}`), { status:'livre', ordem:'-', produto:'-', prog:0, atualizadoEm:serverTimestamp() }),
        set(push(ref(db, `${path}/apontamentos`)), { ordem:opId, maquina:maquinaId, status:'concluido', observacao:'OP encerrada pelo gestor', criadoEm:agora, criadoPor:user.uid, cargo:userCargo })
      ]);
    };

    firebaseSalvarApontamento = async (apontamento)=>{
      const path = `empresas/${token}`;
      const agora = new Date().toISOString();
      const maquinaUpdate = {
        status: apontamento.status,
        atualizadoEm: serverTimestamp(),
      };
      if(apontamento.status === 'parada'){
        maquinaUpdate.motivoParada = apontamento.motivo;
        maquinaUpdate.observacaoParada = apontamento.observacao || '';
        maquinaUpdate.paradoEm = agora;
      } else {
        maquinaUpdate.motivoParada = '';
        maquinaUpdate.observacaoParada = '';
        maquinaUpdate.paradoEm = null;
      }

      const tarefas = [
        update(ref(db, `${path}/maquinas/${apontamento.maquina}`), maquinaUpdate),
        set(push(ref(db, `${path}/apontamentos`)), {
          ...apontamento,
          criadoEm: agora,
          criadoPor: user.uid,
          cargo: userCargo,
        })
      ];
      if(apontamento.ordem && apontamento.ordem !== '-'){
        tarefas.push(update(ref(db, `${path}/ordens/${apontamento.ordem}`), {
          status: apontamento.status === 'operando' ? 'andamento' : apontamento.status,
          motivoParada: apontamento.status === 'parada' ? apontamento.motivo : '',
          produzidoUltimo: apontamento.produzido || 0,
          refugoUltimo: apontamento.refugo || 0,
          atualizadoEm: serverTimestamp(),
        }));
      }
      await Promise.all(tarefas);
    };

    firebaseSalvarChecklistOperador = async (checklist)=>{
      if(!userPodeApontar){
        throw new Error('Somente operador ou supervisor pode salvar checklist.');
      }
      const path = `empresas/${token}`;
      const agora = new Date().toISOString();
      const payload = {
        maquina: checklist.maquina || '',
        ordem: checklist.ordem || '',
        itens: checklist.itens || {},
        pendencias: checklist.pendencias || [],
        resumoPendencias: checklist.resumoPendencias || '',
        naoConformidade: checklist.naoConformidade || '',
        conforme: checklist.conforme === true,
        criadoEm: agora,
        criadoPor: user.uid,
        criadoPorNome: currentUserName,
        cargo: userCargo,
        atualizadoEm: serverTimestamp(),
      };
      const observacao = payload.conforme
        ? 'Checklist conforme'
        : `Checklist com pendencia: ${payload.naoConformidade || payload.resumoPendencias || 'sem detalhe'}`;
      await Promise.all([
        set(push(ref(db, `${path}/checklistsOperador`)), payload),
        set(push(ref(db, `${path}/apontamentos`)), {
          ordem: payload.ordem,
          maquina: payload.maquina,
          status: 'checklist',
          observacao,
          criadoEm: agora,
          criadoPor: user.uid,
          cargo: userCargo,
        })
      ]);
    };

    firebaseSalvarSolicitacaoCompra = async (solicitacao)=>{
      const path = `empresas/${token}`;
      const agora = new Date().toISOString();
      await set(push(ref(db, `${path}/solicitacoesCompra`)), {
        ...solicitacao,
        criadoEm: agora,
        criadoPor: user.uid,
        criadoPorNome: currentUserName,
        cargo: userCargo,
        atualizadoEm: serverTimestamp(),
      });
    };

    firebaseSalvarExpedicao = async (expedicao)=>{
      if(!userPodeGerir){
        throw new Error('Somente gestor ou supervisor pode criar pedido de saida.');
      }
      const expedicoesPath = `empresas/${token}/expedicoes`;
      const agora = new Date().toISOString();
      const id = String(expedicao.id || expedicao.codigo || '').trim().toUpperCase();
      if(!id){
        throw new Error('Codigo de expedicao invalido.');
      }
      await set(ref(db, `${expedicoesPath}/${id}`), {
        ...expedicao,
        id,
        codigo: expedicao.codigo || id,
        status: expedicao.status || 'pendente',
        criadoEm: agora,
        criadoPor: user.uid,
        criadoPorNome: currentUserName,
        cargo: userCargo,
        atualizadoEm: agora,
      });
      await set(push(ref(db, `${expedicoesPath}/${id}/historico`)), {
        status: expedicao.status || 'pendente',
        observacao: 'Pedido de saida criado manualmente',
        criadoEm: agora,
        criadoPor: user.uid,
        criadoPorNome: currentUserName,
        cargo: userCargo,
      });
    };

    firebaseAtualizarStatusExpedicao = async (id, status)=>{
      const statusPermitidos = ['pendente','separacao','conferencia','pronto','enviado','cancelado'];
      if(!statusPermitidos.includes(status)){
        throw new Error('Status de expedicao invalido.');
      }
      const expedicoesPath = `empresas/${token}/expedicoes`;
      const codigo = String(id || '').trim().toUpperCase();
      const agora = new Date().toISOString();
      const expSnap = await get(ref(db, `${expedicoesPath}/${codigo}`));
      if(!expSnap.exists()){
        throw new Error('Pedido de saida nao encontrado.');
      }
      const updatePayload = {
        status,
        atualizadoEm: agora,
        atualizadoPor: user.uid,
        atualizadoPorNome: currentUserName,
      };
      if(status === 'enviado') updatePayload.enviadoEm = agora;
      if(status === 'cancelado') updatePayload.canceladoEm = agora;
      await Promise.all([
        update(ref(db, `${expedicoesPath}/${codigo}`), updatePayload),
        set(push(ref(db, `${expedicoesPath}/${codigo}/historico`)), {
          status,
          criadoEm: agora,
          criadoPor: user.uid,
          criadoPorNome: currentUserName,
          cargo: userCargo,
        })
      ]);
    };

    firebaseRegistrarConferenciaExpedicao = async (id, conferencia)=>{
      const expedicoesPath = `empresas/${token}/expedicoes`;
      const codigo = String(id || '').trim().toUpperCase();
      const agora = new Date().toISOString();
      const expSnap = await get(ref(db, `${expedicoesPath}/${codigo}`));
      if(!expSnap.exists()){
        throw new Error('Pedido de saida nao encontrado.');
      }
      const expedicao = expSnap.val();
      const quantidadePrevista = Number(expedicao.quantidade || 0);
      const quantidadeConferida = Number(conferencia.quantidadeConferida || 0);
      const divergencia = quantidadeConferida !== quantidadePrevista;
      const conferenciaObs = String(conferencia.observacao || '').trim();
      await Promise.all([
        update(ref(db, `${expedicoesPath}/${codigo}`), {
          quantidadeConferida,
          conferenciaObs,
          conferidoPor: user.uid,
          conferidoPorNome: currentUserName,
          conferidoEm: agora,
          divergencia,
          status: 'pronto',
          atualizadoEm: agora,
          atualizadoPor: user.uid,
          atualizadoPorNome: currentUserName,
        }),
        set(push(ref(db, `${expedicoesPath}/${codigo}/historico`)), {
          acao: 'conferencia_quantidade',
          status: 'pronto',
          quantidadePrevista,
          quantidadeConferida,
          divergencia,
          observacao: conferenciaObs,
          criadoEm: agora,
          criadoPor: user.uid,
          criadoPorNome: currentUserName,
          cargo: userCargo,
        })
      ]);
    };

    firebaseCriarUsuarioEmpresa = async (novoUsuario)=>{
      if(!podeAdministrarUsuarios()){
        throw new Error('Somente diretor/gestor pode cadastrar usuarios.');
      }
      const nome = String(novoUsuario.nome || '').trim();
      const email = String(novoUsuario.email || '').trim();
      const senha = String(novoUsuario.senha || '');
      const cargo = ['gestores','supervisores','operadores'].includes(novoUsuario.cargo)
        ? novoUsuario.cargo
        : 'operadores';

      if(!nome || !email || senha.length < 6){
        throw new Error('Informe nome, e-mail e senha com pelo menos 6 caracteres.');
      }

      const assinaturaSnap = await get(ref(db, `empresas/${token}/assinatura`));
      const assinaturaAtual = assinaturaSnap.exists() ? assinaturaSnap.val() : {};
      const limiteUsuarios = Number.isFinite(Number(assinaturaAtual.limiteUsuarios))
        ? Number(assinaturaAtual.limiteUsuarios)
        : planoLimiteUsuarios(assinaturaAtual.plano);
      const usuariosSnap = await get(query(ref(db, 'usuarios'), orderByChild('tokenEmpresa'), equalTo(token)));
      const totalUsuarios = usuariosSnap.exists() ? Object.keys(usuariosSnap.val()).length : 0;
      if(limiteUsuarios > 0 && totalUsuarios >= limiteUsuarios){
        throw new Error('Capacidade maxima de usuarios alcancada para o plano atual.');
      }

      const cred = await createUserWithEmailAndPassword(secondaryAuth, email, senha);
      const novoUser = cred.user;
      const agora = new Date().toISOString();
      const usuarioPayload = {
        nome,
        email,
        cargo,
        tokenEmpresa: token,
        status: 'ativo',
        criadoEm: agora,
        criadoPor: user.uid,
        criadoPorNome: currentUserName,
      };

      await Promise.all([
        set(ref(db, `cargos/${novoUser.uid}`), cargo),
        set(ref(db, `usuarios/${novoUser.uid}`), usuarioPayload),
        set(ref(db, `empresas/${token}/usuarios/${novoUser.uid}`), {
          uid: novoUser.uid,
          nome,
          email,
          cargo,
          status: 'ativo',
          criadoEm: agora,
          criadoPor: user.uid,
        }),
        set(push(ref(db, `empresas/${token}/auditoriaUsuarios`)), {
          acao: 'criacao_usuario',
          usuarioUid: novoUser.uid,
          usuarioNome: nome,
          usuarioEmail: email,
          usuarioCargo: cargo,
          responsavelUid: user.uid,
          responsavelNome: currentUserName,
          responsavelCargo: userCargo,
          depois: { nome, cargo, status: 'ativo' },
          criadoEm: serverTimestamp(),
        }),
      ]);
      await signOut(secondaryAuth);
      return { uid: novoUser.uid, ...usuarioPayload };
    };

    firebaseEditarUsuarioEmpresa = async (usuarioEditado, usuarioAnterior)=>{
      if(!podeAdministrarUsuarios()){
        throw new Error('Somente gestor ou administrador pode editar usuarios.');
      }
      const uid = String(usuarioEditado.uid || '').trim();
      const nome = String(usuarioEditado.nome || '').trim();
      const cargo = ['gestores','supervisores','operadores','administradores','admin'].includes(usuarioEditado.cargo)
        ? usuarioEditado.cargo
        : 'operadores';
      const status = ['ativo','inativo'].includes(usuarioEditado.status) ? usuarioEditado.status : 'ativo';
      if(!uid || !nome){
        throw new Error('Informe os dados do usuario.');
      }

      const usuarioSnap = await get(ref(db, `usuarios/${uid}`));
      if(!usuarioSnap.exists()){
        throw new Error('Usuario nao encontrado.');
      }
      const atual = usuarioSnap.val();
      if(atual.tokenEmpresa !== token){
        throw new Error('Usuario pertence a outra empresa.');
      }
      const antes = {
        nome: atual.nome || usuarioAnterior?.nome || '',
        cargo: atual.cargo || usuarioAnterior?.cargo || '',
        status: atual.status || usuarioAnterior?.status || 'ativo',
      };
      const eraAdminAtivo = podeAdministrarCargo(antes.cargo) && antes.status === 'ativo';
      const seraAdminAtivo = podeAdministrarCargo(cargo) && status === 'ativo';
      if(uid === user.uid && !seraAdminAtivo){
        throw new Error('Voce nao pode retirar seu proprio acesso de gestor.');
      }
      if(eraAdminAtivo && !seraAdminAtivo){
        const usuariosSnap = await get(query(ref(db, 'usuarios'), orderByChild('tokenEmpresa'), equalTo(token)));
        const usuarios = usuariosSnap.exists() ? Object.entries(usuariosSnap.val()).map(([id,dados])=>({ uid:id, ...dados })) : [];
        const adminsAtivos = usuarios.filter(u=>podeAdministrarCargo(u.cargo) && (u.status || 'ativo') === 'ativo').length;
        if(adminsAtivos <= 1){
          throw new Error('Nao e possivel remover o ultimo gestor ativo da empresa.');
        }
      }

      const depois = { nome, cargo, status };
      const acao = antes.status === 'ativo' && status === 'inativo'
        ? 'inativacao_usuario'
        : (antes.status !== 'ativo' && status === 'ativo' ? 'reativacao_usuario' : 'edicao_usuario');

      await Promise.all([
        update(ref(db, `usuarios/${uid}`), {
          nome,
          cargo,
          status,
          atualizadoEm: new Date().toISOString(),
          atualizadoPor: user.uid,
          atualizadoPorNome: currentUserName,
        }),
        set(ref(db, `cargos/${uid}`), cargo),
        update(ref(db, `empresas/${token}/usuarios/${uid}`), {
          nome,
          cargo,
          status,
          atualizadoEm: new Date().toISOString(),
          atualizadoPor: user.uid,
        }),
        set(push(ref(db, `empresas/${token}/auditoriaUsuarios`)), {
          acao,
          usuarioUid: uid,
          usuarioNome: nome,
          usuarioEmail: atual.email || usuarioAnterior?.email || '',
          usuarioCargo: cargo,
          responsavelUid: user.uid,
          responsavelNome: currentUserName,
          responsavelCargo: userCargo,
          antes,
          depois,
          criadoEm: serverTimestamp(),
        }),
      ]);
    };

    firebaseRemoverUsuarioEmpresa = async (uid, usuarioRemovido)=>{
      if(!podeAdministrarUsuarios()){
        throw new Error('Somente gestor ou administrador pode remover usuarios.');
      }
      if(uid === user.uid){
        throw new Error('Voce nao pode remover o proprio usuario logado.');
      }
      if(!uid){
        throw new Error('Usuario invalido para remocao.');
      }
      const usuarioSnap = await get(ref(db, `usuarios/${uid}`));
      const usuarioAtual = usuarioSnap.exists() ? usuarioSnap.val() : (usuarioRemovido || {});
      if(usuarioAtual.tokenEmpresa && usuarioAtual.tokenEmpresa !== token){
        throw new Error('Usuario pertence a outra empresa.');
      }
      if(podeAdministrarCargo(usuarioAtual.cargo) && (usuarioAtual.status || 'ativo') === 'ativo'){
        const usuariosSnap = await get(query(ref(db, 'usuarios'), orderByChild('tokenEmpresa'), equalTo(token)));
        const usuarios = usuariosSnap.exists() ? Object.entries(usuariosSnap.val()).map(([id,dados])=>({ uid:id, ...dados })) : [];
        const adminsAtivos = usuarios.filter(u=>podeAdministrarCargo(u.cargo) && (u.status || 'ativo') === 'ativo').length;
        if(adminsAtivos <= 1){
          throw new Error('Nao e possivel remover o ultimo gestor ativo da empresa.');
        }
      }
      const removidoEm = new Date().toISOString();
      await Promise.all([
        remove(ref(db, `usuarios/${uid}`)),
        remove(ref(db, `cargos/${uid}`)),
        remove(ref(db, `empresas/${token}/usuarios/${uid}`)),
        set(push(ref(db, `empresas/${token}/auditoriaUsuarios`)), {
          acao: 'remocao_usuario',
          usuarioUid: uid,
          usuarioNome: usuarioAtual.nome || usuarioRemovido?.nome || '',
          usuarioEmail: usuarioAtual.email || usuarioRemovido?.email || '',
          usuarioCargo: usuarioAtual.cargo || usuarioRemovido?.cargo || '',
          responsavelUid: user.uid,
          responsavelNome: currentUserName,
          responsavelCargo: userCargo,
          removidoEm,
          criadoEm: serverTimestamp(),
          authExclusao: 'pendente_backend_admin',
        }),
      ]);
    };

    const usuariosEmpresa = query(ref(db, 'usuarios'), orderByChild('tokenEmpresa'), equalTo(token));
    onValue(usuariosEmpresa, snap=>{
      const usuariosObj = snap.val() || {};
      USUARIOS_EMPRESA = Object.entries(usuariosObj).map(([uid, dados])=>({ uid, ...dados }));
      renderUsuarios();
    }, err=>{
      console.error('Erro ao carregar usuarios da empresa:', err);
      USUARIOS_EMPRESA = [];
      renderUsuarios();
    });

    onValue(ref(db, `empresas/${token}/auditoriaUsuarios`), snap=>{
      const logsObj = snap.val() || {};
      AUDITORIA_USUARIOS = Object.entries(logsObj).map(([id, dados])=>({ id, ...dados }));
      renderAuditoriaUsuarios();
    }, err=>{
      console.error('Erro ao carregar auditoria de usuarios:', err);
      AUDITORIA_USUARIOS = [];
      renderAuditoriaUsuarios();
    });

    onValue(baseRef, snap=>{
      const rawBanco = snap.val();
      const chaveDemo=chaveEmpresaDemo(token,rawBanco?.info?.nome);
      empresaDemoKey=chaveDemo;
      const dadosLocais = typeof EMPRESA_DATA !== 'undefined' ? (EMPRESA_DATA[chaveDemo] || {}) : {};
      const raw = rawBanco || (dadosLocais.kpi ? {info:{}} : null);
      if(!raw){ mostrarNegado(); return; }
      const fallbackEmpresa = EMPRESAS_DB[chaveDemo] || { nome: dadosUsuario.nome || 'Empresa', setor: dadosUsuario.cargo || '' };
      const info = { ...(raw.info || {}) };
      if(info.oee == null && dadosLocais.kpi) info.oee=dadosLocais.kpi.oee;
      const assinaturaAtual = raw.assinatura || {};
      ASSINATURA_EMPRESA = {
        ...assinaturaAtual,
        limiteUsuarios: Number.isFinite(Number(assinaturaAtual.limiteUsuarios))
          ? Number(assinaturaAtual.limiteUsuarios)
          : planoLimiteUsuarios(assinaturaAtual.plano),
      };
      const empresa = { nome: info.nome || fallbackEmpresa.nome, setor: info.setor || fallbackEmpresa.setor || '', powerBiUrl: info.powerBiUrl || '' };
      const demonstracao=typeof DADOS_DEMO_COMPLEMENTARES !== 'undefined' ? (DADOS_DEMO_COMPLEMENTARES[chaveDemo] || {}) : {};
      const ordensBase=combinarRegistrosDemo(raw.ordens,dadosLocais.ordens);
      const estoqueBase=toArray(raw.estoque).length ? raw.estoque : dadosLocais.estoque;
      const apontamentosBase=toArray(raw.apontamentos).length ? raw.apontamentos : gerarApontamentosDemo(token,dadosLocais);
      const expedicoesBase=toArray(raw.expedicoes).length ? raw.expedicoes : gerarExpedicoesDemo(token,dadosLocais);
      const ordensFonte=combinarRegistrosDemo(ordensBase,demonstracao.ordens);
      const estoqueFonte=combinarRegistrosDemo(estoqueBase,demonstracao.estoque);
      const apontamentosFonte=combinarRegistrosDemo(apontamentosBase,gerarApontamentosDemo(token,dadosLocais));
      const expedicoesFonte=combinarRegistrosDemo(expedicoesBase,gerarExpedicoesDemo(token,dadosLocais));
      const dados = normalizarDados(
        info,
        combinarMaquinas(raw.maquinas,dadosLocais.maquinas,raw.maquinasExcluidas),
        ordensFonte,
        estoqueFonte,
        apontamentosFonte,
        expedicoesFonte,
        raw.processosSegmento,
        raw.layoutPlanta,
        raw.turnosEncerrados,
      );
      atualizarTelaComDados(token, empresa, dados);
    }, err=>{
      console.error(err);
      mostrarNegado();
    });
  }

  function mostrarNegado(){
    splash.style.opacity='0';
    setTimeout(()=>{
      splash.style.display='none';
      denied.style.display='flex';
    },500);
  }

  onAuthStateChanged(auth, async (user)=>{
    if(!user){ mostrarNegado(); return; }

    try {
      const [snapUser, snapCargo] = await Promise.all([
        get(ref(db, 'usuarios/'+user.uid)),
        get(ref(db, 'cargos/'+user.uid)),
      ]);

      const dados = snapUser.exists() ? snapUser.val() : {};
      const cargo = snapCargo.exists() ? snapCargo.val() : dados.cargo;
      const tokenEmpresa = dados.tokenEmpresa;
      if(!snapUser.exists() || (dados.status && dados.status !== 'ativo') || !tokenEmpresa){ mostrarNegado(); return; }
      dados.cargo = cargo;
      dados.tokenEmpresa = tokenEmpresa;
      userCargo = cargo;

      const assinaturaSnap = await get(ref(db, 'empresas/' + tokenEmpresa + '/assinatura'));
      const assinatura = assinaturaSnap.exists() ? assinaturaSnap.val() : {};
      if(assinatura.ativa !== true && !EMPRESAS_DB[tokenEmpresa]){ mostrarNegado(); return; }
      ASSINATURA_EMPRESA = {
        ...assinatura,
        limiteUsuarios: Number.isFinite(Number(assinatura.limiteUsuarios))
          ? Number(assinatura.limiteUsuarios)
          : planoLimiteUsuarios(assinatura.plano),
      };

      mostrarApp(user, dados);

      const usuarioAtualSessao = ref(db, 'usuarios/' + user.uid);
      onValue(usuarioAtualSessao, snap=>{
        const usuarioAtual = snap.exists() ? snap.val() : null;
        if(!usuarioAtual || (usuarioAtual.status && usuarioAtual.status !== 'ativo') || usuarioAtual.tokenEmpresa !== tokenEmpresa){
          mostrarNegado();
        }
      });

    } catch(err){
      console.error(err);
      mostrarNegado();
    }
  });

})().catch((error) => console.error('Erro ao carregar modulo:', error));
