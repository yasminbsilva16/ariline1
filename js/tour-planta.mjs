export function prepararPlanta({layout, maquinas, mapW, mapH}) {
  if (!(mapW > 0 && mapH > 0)) throw new Error('Mapa sem dimensões.');
  const largura = mapW / 24;
  const fundo = mapH / 24;
  const x = rx => rx * largura / layout.worldW;
  const z = ry => ry * fundo / layout.worldH;
  return {
    largura, fundo,
    setores: layout.setores.map(a => ({...a, x:x(a.rx), z:z(a.ry), w:x(a.rw), d:z(a.rh)})),
    maquinas: maquinas.map(m => ({
      ...m, x:x(m.rx), z:z(m.ry), w:94*m.escala/34, d:54*m.escala/33,
    })),
  };
}

export function criarPercurso(planta) {
  const passo = .45;
  const margem = .25;
  const {largura, fundo, maquinas} = planta;
  const livre = (x,z) => x >= margem && x <= largura-margem && z >= margem && z <= fundo-margem &&
    maquinas.every(m => Math.abs(x-m.x) >= m.w/2+margem || Math.abs(z-m.z) >= m.d/2+margem);
  const cols = Math.ceil(largura/passo);
  const rows = Math.ceil(fundo/passo);
  const pontos = Array.from({length:cols*rows}, (_,i) => {
    const col=i%cols, row=Math.floor(i/cols);
    return {col,row,x:(col+.5)*passo,z:(row+.5)*passo};
  });
  const inicio = pontos.reduce((melhor,p) => {
    if (!livre(p.x,p.z)) return melhor;
    const distancia=Math.hypot(p.x-largura*.5,p.z-fundo*.93);
    return !melhor || distancia<melhor.distancia ? {...p,distancia} : melhor;
  },null);
  if (!inicio) throw new Error('Planta sem espaço para caminhar.');
  const fila=[inicio], visitados=new Set([inicio.row*cols+inicio.col]);
  for (let i=0;i<fila.length;i++) {
    const p=fila[i];
    for (const [dc,dr] of [[1,0],[-1,0],[0,1],[0,-1]]) {
      const c=p.col+dc,r=p.row+dr,k=r*cols+c,q=pontos[k];
      if (c<0 || c>=cols || r<0 || r>=rows || visitados.has(k) ||
          !livre(q.x,q.z) || !livre((q.x+p.x)/2,(q.z+p.z)/2)) continue;
      visitados.add(k);
      fila.push(q);
    }
  }
  const paradas=fila.filter(p => p.col%6===2 && p.row%6===2);
  return {inicio, livre, paradas:paradas.length ? paradas : [inicio]};
}

export function leiturasIoTSimuladas(maquina, instante) {
  const fase=Array.from(String(maquina.id)).reduce((soma,c)=>soma+c.codePointAt(0),0);
  const onda=Math.sin(instante/6300+fase);
  const ativa=maquina.status==='operando';
  const setup=maquina.status==='setup';
  return {
    temperatura:(ativa?57:setup?36:25)+fase%9+onda*(ativa?2.5:.9),
    vibracao:ativa?2.1+fase%7*.16+onda*.25:(setup ? .6+onda*.1 : 0),
    potencia:ativa?7+fase%11+onda*1.3:(setup ? 1.3+onda*.15 : 0),
  };
}

export function ritmoMaquina(status) {
  if(status==='operando') return 1;
  if(status==='setup') return .22;
  return 0;
}

export async function abrirTour(dialog, dados, carregamento) {
  const THREE=await import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js');
  if (!dialog.open || carregamento.aborted) return () => {};
  const planta=prepararPlanta(dados);
  const {inicio,livre,paradas}=criarPercurso(planta);
  const {largura,fundo,setores,maquinas}=planta;
  const palco=dialog.querySelector('#tourCena'), mapa=dialog.querySelector('#tourMinimapa');
  const aviso=dialog.querySelector('#tourMensagem'), painel=dialog.querySelector('#tourMaquina');
  const botaoVR=dialog.querySelector('#tourVr');
  const painelConteudo=painel.querySelector('.tour-maquina-conteudo');
  const renderer=new THREE.WebGLRenderer({antialias:true});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1,1.6));
  renderer.xr.enabled=true;
  renderer.xr.setReferenceSpaceType('local-floor');
  renderer.domElement.className='tour-canvas';
  renderer.domElement.setAttribute('aria-label','Vista em primeira pessoa da fábrica');
  palco.prepend(renderer.domElement);

  const cena=new THREE.Scene();
  cena.background=new THREE.Color('#9babae');
  cena.fog=new THREE.Fog('#9babae',Math.max(largura,fundo)*.72,Math.max(largura,fundo)*1.5);
  renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.15;
  const reflexos=document.createElement('canvas');
  reflexos.width=512;reflexos.height=256;
  const refletor=reflexos.getContext('2d');
  const ambiente=refletor.createLinearGradient(0,0,0,256);
  ambiente.addColorStop(0,'#788786');
  ambiente.addColorStop(.42,'#b6c3bc');
  ambiente.addColorStop(.58,'#595f55');
  ambiente.addColorStop(1,'#303a37');
  refletor.fillStyle=ambiente;
  refletor.fillRect(0,0,512,256);
  refletor.fillStyle='#f3fbff';
  for(let x=32;x<512;x+=128){
    refletor.fillRect(x,33,22,6);
    refletor.fillRect(x+35,93,46,31);
  }
  const ambienteTextura=new THREE.CanvasTexture(reflexos);
  ambienteTextura.mapping=THREE.EquirectangularReflectionMapping;
  ambienteTextura.colorSpace=THREE.SRGBColorSpace;
  cena.environment=ambienteTextura;
  cena.add(new THREE.HemisphereLight('#eff9ff','#676e59',1.35));
  const luz=new THREE.DirectionalLight('#fff0d8',2.1);
  luz.position.set(-largura*.24,18,fundo*.4);
  luz.target.position.set(largura*.53,0,fundo*.55);
  cena.add(luz.target);
  const alcanceSombra=Math.hypot(largura,fundo)*.57;
  Object.assign(luz.shadow.camera,{left:-alcanceSombra,right:alcanceSombra,top:alcanceSombra,bottom:-alcanceSombra,near:.5,far:Math.max(65,alcanceSombra*3)});
  luz.shadow.camera.updateProjectionMatrix();
  luz.shadow.mapSize.set(2048,2048);
  luz.shadow.normalBias=.024;
  luz.shadow.bias=-.00025;
  luz.castShadow=true;
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate=false;
  renderer.shadowMap.needsUpdate=true;
  cena.add(luz);
  const camera=new THREE.PerspectiveCamera(65,1,.04,Math.max(60,(largura+fundo)*2));
  const jogador=new THREE.Group();
  jogador.position.set(inicio.x,0,inicio.z);
  camera.position.y=1.65;
  camera.rotation.order='YXZ';
  jogador.add(camera);
  cena.add(jogador);
  const geometria=new THREE.BoxGeometry();
  const materiais=new Map();
  function material(cor) {
    if (!materiais.has(cor)) materiais.set(cor,new THREE.MeshStandardMaterial({color:cor,roughness:.65,metalness:.2}));
    return materiais.get(cor);
  }
  function caixa(pai, x,y,z,w,h,d,cor) {
    const obj=new THREE.Mesh(geometria,material(cor));
    obj.position.set(x,y,z);
    obj.scale.set(w,h,d);
    pai.add(obj);
    return obj;
  }
  function agruparPecasEstaticas(pai, aceitar) {
    const lotes=new Map();
    for(const peca of pai.children){
      if(!peca.isMesh || !aceitar(peca)) continue;
      const chave=[peca.geometry.id,peca.material.id,peca.castShadow,peca.receiveShadow].join(':');
      if(!lotes.has(chave)) lotes.set(chave,[]);
      lotes.get(chave).push(peca);
    }
    for(const pecas of lotes.values()){
      if(pecas.length<2) continue;
      const {geometry,material,castShadow,receiveShadow}=pecas[0];
      const lote=new THREE.InstancedMesh(geometry,material,pecas.length);
      lote.castShadow=castShadow;
      lote.receiveShadow=receiveShadow;
      pecas.forEach((peca,i)=>{
        peca.updateMatrix();
        lote.setMatrixAt(i,peca.matrix);
        pai.remove(peca);
      });
      lote.instanceMatrix.needsUpdate=true;
      lote.computeBoundingSphere();
      pai.add(lote);
    }
  }
  function texturaSuperficie(pintar) {
    const cv=document.createElement('canvas');
    cv.width=cv.height=512;
    const c=cv.getContext('2d');
    let estado=19721;
    const ruido=()=>{estado=(Math.imul(estado,1664525)+1013904223)>>>0;return estado/4294967296;};
    pintar(c,ruido,cv.width);
    const texture=new THREE.CanvasTexture(cv);
    texture.wrapS=texture.wrapT=THREE.RepeatWrapping;
    texture.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
    return texture;
  }
  const concreto=texturaSuperficie((c,ruido,n)=>{
    c.fillStyle='#9b9c95';c.fillRect(0,0,n,n);
    for(let i=0;i<12000;i++){
      const v=Math.round(110+ruido()*96);
      c.fillStyle=`rgba(${v},${v},${v-5},.17)`;
      c.fillRect(ruido()*n,ruido()*n,1+ruido()*3,1+ruido()*3);
    }
    for(let i=0;i<105;i++){
      const x=ruido()*n,y=ruido()*n,raio=6+ruido()*53;
      const mancha=c.createRadialGradient(x,y,0,x,y,raio);
      mancha.addColorStop(0,'rgba(78,73,65,.11)');mancha.addColorStop(1,'rgba(78,73,65,0)');
      c.fillStyle=mancha;c.fillRect(x-raio,y-raio,2*raio,2*raio);
    }
    c.strokeStyle='#777a73';c.lineWidth=1.5;
    c.strokeRect(.5,.5,n-1,n-1);
  });
  concreto.colorSpace=THREE.SRGBColorSpace;
  concreto.repeat.set(largura/4,fundo/4);
  const chapa=texturaSuperficie((c,ruido,n)=>{
    c.fillStyle='#b7b8b4';c.fillRect(0,0,n,n);
    for(let x=0;x<n;x+=32){
      const relevo=c.createLinearGradient(x,0,x+32,0);
      relevo.addColorStop(0,'#777e7d');relevo.addColorStop(.15,'#d7dcda');
      relevo.addColorStop(.38,'#afb5b2');relevo.addColorStop(1,'#a9afac');
      c.fillStyle=relevo;c.fillRect(x,0,32,n);
    }
  });
  chapa.colorSpace=THREE.SRGBColorSpace;
  chapa.repeat.set(Math.max(1,fundo/8),1);
  const metal='#485c5b', parede='#aeb6b0', amarelo='#d8ab3c', teto=6.2;
  const pisoGeo=new THREE.PlaneGeometry(largura,fundo);
  const pisoMat=new THREE.MeshStandardMaterial({map:concreto,roughness:.62,metalness:.09});
  const piso=new THREE.Mesh(pisoGeo,pisoMat);
  piso.rotation.x=-Math.PI/2;
  piso.receiveShadow=true;
  piso.position.set(largura/2,0,fundo/2);
  cena.add(piso);
  caixa(cena,largura/2,teto,fundo/2,largura,.18,fundo,'#aab6b4');
  for(const z of [0,fundo]) caixa(cena,largura/2,teto/2,z,largura,teto,.16,parede);
  const portao=Math.min(3.2,largura*.36);
  caixa(cena,largura/2,1.58,fundo-.10,portao,3.1,.15,'#516763');
  for(let y=.25;y<3.1;y+=.17) caixa(cena,largura/2,y,fundo-.189,portao,.014,.032,'#81918d');

  const chapaMat=new THREE.MeshStandardMaterial({map:chapa,roughness:.72,metalness:.23});
  const lateralGeo=new THREE.PlaneGeometry(fundo,teto);
  const ladoEscuro='#5f7269';
  for(const x of [0,largura]){
    caixa(cena,x,teto/2,fundo/2,.16,teto,fundo,parede);
    const revestimento=new THREE.Mesh(lateralGeo,chapaMat);
    revestimento.rotation.y=x===0 ? Math.PI/2 : -Math.PI/2;
    revestimento.position.set(x===0?.082:largura-.082,teto/2,fundo/2);
    cena.add(revestimento);
    caixa(cena,x===0?.14:largura-.14,.64,fundo/2,.12,1.24,fundo,ladoEscuro);
  }
  function perfil(x1,y1,z1,x2,y2,z2,espessura,cor) {
    const direcao=new THREE.Vector3(x2-x1,y2-y1,z2-z1);
    const barra=caixa(cena,(x1+x2)/2,(y1+y2)/2,(z1+z2)/2,espessura,direcao.length(),espessura,cor);
    barra.quaternion.setFromUnitVectors(THREE.Object3D.DEFAULT_UP,direcao.normalize());
  }
  const halo=document.createElement('canvas');
  halo.width=halo.height=128;
  const haloCtx=halo.getContext('2d');
  const luzSuave=haloCtx.createRadialGradient(64,64,0,64,64,64);
  luzSuave.addColorStop(0,'rgba(235,245,239,.14)');
  luzSuave.addColorStop(.55,'rgba(230,241,233,.07)');
  luzSuave.addColorStop(1,'rgba(220,235,228,0)');
  haloCtx.fillStyle=luzSuave;
  haloCtx.fillRect(0,0,128,128);
  const haloGeo=new THREE.PlaneGeometry();
  const haloMat=new THREE.MeshBasicMaterial({
    map:new THREE.CanvasTexture(halo),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
  });
  function faixaLuz(x,y,z,w,d) {
    caixa(cena,x,y,z,w,.095,d,'#718480');
    const difusor=caixa(cena,x,y-.052,z,w*.94,.018,d*.78,'#edf8f7');
    difusor.material.emissive.set('#edf8f7');
    difusor.material.emissiveIntensity=2;
    const mancha=new THREE.Mesh(haloGeo,haloMat);
    mancha.position.set(x,.018,z);
    mancha.rotation.x=-Math.PI/2;
    mancha.scale.set(5.5,6.4,1);
    cena.add(mancha);
  }
  const linhaA=largura*.28, linhaB=largura*.72;
  for(const x of [linhaA,largura/2,linhaB]){
    caixa(cena,x,teto-.29,fundo/2,.15,.21,fundo,metal);
    caixa(cena,x,teto-.9,fundo/2,.06,.065,fundo,'#858d79');
  }
  for(let z=1.25;z<fundo-1;z+=4.3){
    caixa(cena,largura/2,teto-.2,z,largura,.20,.22,metal);
    caixa(cena,largura/2,teto-.81,z,largura,.13,.17,metal);
    for(let i=0;i<6;i++){
      const a=largura*i/6,b=largura*(i+1)/6;
      perfil(a,teto-(i%2?.81:.2),z,b,teto-(i%2?.2:.81),z,.095,metal);
    }
    for(const x of [.22,largura-.22]){
      const dentro=x<largura/2?1:-1;
      caixa(cena,x,teto/2,z,.28,teto,.25,'#48665a');
      caixa(cena,x,.21,z,.4,.42,.45,'#707b71');
      const janelaZ=Math.min(z+1.38,fundo-1.05);
      caixa(cena,x-dentro*.088,4.18,janelaZ,.075,1.36,2.02,metal);
      const painelLuz=caixa(cena,x-dentro*.044,4.18,janelaZ,.034,1.19,1.86,'#d6e9e7');
      painelLuz.material.emissive.set('#8fadaf');
      painelLuz.material.emissiveIntensity=.65;
      caixa(cena,x-dentro*.018,4.18,janelaZ,.034,1.2,.055,metal);
    }
    faixaLuz(linhaA,teto-1.03,z+1.12,.30,1.45);
    faixaLuz(linhaB,teto-1.03,z+1.12,.30,1.45);
  }
  function etiqueta(linhas, larguraPx=512, alturaPx=192, pintar) {
    const cv=document.createElement('canvas');
    cv.width=larguraPx;cv.height=alturaPx;
    const c=cv.getContext('2d');
    c.fillStyle='#102e29';
    c.fillRect(0,0,cv.width,cv.height);
    c.strokeStyle='#69c9b1';
    c.lineWidth=6;
    c.strokeRect(3,3,cv.width-6,cv.height-6);
    if(pintar) pintar(c);
    else linhas.forEach((linha,i)=>{
      c.font=i===0?'bold 34px sans-serif':'25px sans-serif';
      c.fillStyle=i===0?'#ffffff':'#bde7dc';
      c.fillText(linha,22,43+i*39,cv.width-44);
    });
    const textura=new THREE.CanvasTexture(cv);
    textura.colorSpace=THREE.SRGBColorSpace;
    return new THREE.Sprite(new THREE.SpriteMaterial({map:textura}));
  }
  for (const a of setores) {
    const x=a.x+a.w/2,z=a.z+a.d/2;
    // Paint sector boundaries over the continuous concrete floor.
    for(const borda of [a.z,a.z+a.d]) caixa(cena,x,.016,borda,a.w,.009,.055,amarelo);
    for(const borda of [a.x,a.x+a.w]) caixa(cena,borda,.016,z,.055,.009,a.d,amarelo);
    const placa=etiqueta([a.label],512,68);
    placa.position.set(x,3.7,a.z+.28);
    placa.scale.set(Math.min(a.w,2.7),.36,1);
    cena.add(placa);
  }
  agruparPecasEstaticas(cena,peca=>peca.geometry===geometria);

  const arredondada=new THREE.BoxGeometry(1,1,1,6,6,6);
  const verticesCaixa=arredondada.attributes.position;
  const canto=new THREE.Vector3(), ponto=new THREE.Vector3();
  for(let i=0;i<verticesCaixa.count;i++){
    ponto.fromBufferAttribute(verticesCaixa,i);
    canto.copy(ponto).clampScalar(-.45,.45);
    ponto.sub(canto).normalize().multiplyScalar(.05).add(canto);
    verticesCaixa.setXYZ(i,ponto.x,ponto.y,ponto.z);
  }
  for(let i=0;i<verticesCaixa.count;i++){
    ponto.fromBufferAttribute(verticesCaixa,i);
    canto.copy(ponto).clampScalar(-.45,.45);
    ponto.sub(canto).normalize();
    arredondada.attributes.normal.setXYZ(i,ponto.x,ponto.y,ponto.z);
  }
  const sombraCanvas=document.createElement('canvas');
  sombraCanvas.width=sombraCanvas.height=64;
  const sombraCtx=sombraCanvas.getContext('2d');
  const gradiente=sombraCtx.createRadialGradient(32,32,9,32,32,32);
  gradiente.addColorStop(0,'rgba(11,20,19,.62)');
  gradiente.addColorStop(.6,'rgba(11,20,19,.39)');
  gradiente.addColorStop(1,'rgba(11,20,19,0)');
  sombraCtx.fillStyle=gradiente;
  sombraCtx.fillRect(0,0,64,64);
  const sombraGeo=new THREE.PlaneGeometry();
  const sombraMat=new THREE.MeshBasicMaterial({
    map:new THREE.CanvasTexture(sombraCanvas),transparent:true,depthWrite:false,
  });
  const pinturaBump=texturaSuperficie((c,ruido,n)=>{
    c.fillStyle='#818181';c.fillRect(0,0,n,n);
    for(let i=0;i<10500;i++){
      const v=108+Math.floor(ruido()*38);
      c.fillStyle=`rgb(${v},${v},${v})`;
      c.fillRect(ruido()*n,ruido()*n,2,2);
    }
  });
  const acabamentoPintado=new Map();
  function materialPintado(cor) {
    if(!acabamentoPintado.has(cor)){
      const acabamento=new THREE.MeshPhysicalMaterial({
        color:cor,bumpMap:pinturaBump,bumpScale:.004,roughness:.43,metalness:.22,
        clearcoat:.36,clearcoatRoughness:.27,
      });
      acabamentoPintado.set(cor,acabamento);
    }
    return acabamentoPintado.get(cor);
  }
  const objetosMaquina=[];
  const ciclosMaquinas=[];
  const cilindro=new THREE.CylinderGeometry(.5,.5,1,24);
  const tampaCurva=new THREE.SphereGeometry(.5,24,8,0,Math.PI*2,0,Math.PI/2);
  const arredondadas=new Set(['misturador','reator','tacho','dosadora','peneira','secador']);
  const transportadores=new Set(['esteira','envasadora','tampadora','rotuladora','inspecao','coladeira','detector','tunel']);
  const mecanicas=new Set(['torno','retifica','furadeira','corte','corteRotativo','prensa','grampeadeira','dobradeira','solda','paletizadora']);
  const rolos=new Set(['extrusora','rotativa','impressao','offset','onduladeira','tampografia','flexografica','rebobinadeira']);
  const bombas=new Set(['bomba','filtro','pasteurizador']);
  const funilGeo=new THREE.CylinderGeometry(.5,.21,1,4);
  const balancas=new Set(['balanca','plataforma','bancada']);
  const aco='#aab9bb', grafite='#293438', vidro='#284750', carbono='#263136';
  material(aco).metalness=.68;
  material(aco).roughness=.32;
  material(vidro).roughness=.16;
  material(vidro).metalness=.47;
  const aluminio='#8c9b9d';
  material(aluminio).metalness=.55;
  material(aluminio).roughness=.39;
  const inox='#c3cacc', borracha='#25282b', esmalte='#d5dbd5', painelEscuro='#323e41';
  const seguranca='#d99722', azulIndustrial='#3e6279';
  const inoxMaterial=material(inox);
  inoxMaterial.metalness=.82;
  inoxMaterial.roughness=.31;
  inoxMaterial.bumpMap=pinturaBump;
  inoxMaterial.bumpScale=.0015;
  material(borracha).roughness=.93;
  material(borracha).metalness=0;
  function redondo(pai,x,y,z,diametroX,altura,diametroZ,cor) {
    const peca=caixa(pai,x,y,z,diametroX,altura,diametroZ,cor);
    peca.geometry=cilindro;
    return peca;
  }
  function placaIdentificacao(grupo,m,x,y,z,largura) {
    const cv=document.createElement('canvas');
    cv.width=256;cv.height=80;
    const tinta=cv.getContext('2d');
    tinta.fillStyle='#dce3df';tinta.fillRect(0,0,256,80);
    tinta.fillStyle='#253b35';tinta.fillRect(0,0,10,80);
    tinta.font='bold 28px sans-serif';tinta.fillText(m.id,20,35,226);
    tinta.font='16px sans-serif';tinta.fillText(m.tipo || m.nome,20,61,226);
    const mapa=new THREE.CanvasTexture(cv);
    mapa.colorSpace=THREE.SRGBColorSpace;
    const decalque=new THREE.Mesh(sombraGeo,new THREE.MeshStandardMaterial({map:mapa,roughness:.7}));
    decalque.position.set(x,y,z);
    decalque.rotation.y=Math.PI;
    decalque.scale.set(largura,largura*80/256,1);
    grupo.add(decalque);
  }

  const avisoCanvas=document.createElement('canvas');
  avisoCanvas.width=128;avisoCanvas.height=64;
  const pincelAviso=avisoCanvas.getContext('2d');
  pincelAviso.fillStyle='#e9b83e';pincelAviso.fillRect(0,0,128,64);
  pincelAviso.fillStyle='#202820';
  pincelAviso.beginPath();pincelAviso.moveTo(18,11);pincelAviso.lineTo(34,42);pincelAviso.lineTo(3,42);pincelAviso.fill();
  pincelAviso.fillStyle='#e9b83e';pincelAviso.font='bold 20px sans-serif';pincelAviso.fillText('!',15,38);
  pincelAviso.fillStyle='#202820';pincelAviso.font='bold 13px sans-serif';pincelAviso.fillText('ATENÇÃO',40,25);
  pincelAviso.font='9px sans-serif';pincelAviso.fillText('PARTES MÓVEIS',40,39);
  const avisoTextura=new THREE.CanvasTexture(avisoCanvas);
  avisoTextura.colorSpace=THREE.SRGBColorSpace;
  const avisoMaterial=new THREE.MeshStandardMaterial({map:avisoTextura,roughness:.69});
  function mangueira(grupo,pontos,raio,cor) {
    const percurso=new THREE.CatmullRomCurve3(pontos.map(p=>new THREE.Vector3(...p)));
    const tubo=new THREE.Mesh(new THREE.TubeGeometry(percurso,12,raio,7,false),material(cor));
    grupo.add(tubo);
  }

  function montarModeloIndustrial(grupo,m) {
    const {w,d,visualTour}=m;
    const mecanizado=['usinagem','torno','retifica','furadeira'].includes(visualTour);
    const injecao=['injetora','sopradora','extrusora'].includes(visualTour);
    const cabine=['pintura','camara','lavadora','exaustao','seladora','impressoraDigital'].includes(visualTour);
    const automacao=['solda','paletizadora','prensa','corte','corteRotativo','dobradeira','grampeadeira'].includes(visualTour);
    const altura=Math.min(visualTour==='solda'||cabine ? 2.56 : 2.42,Math.max(1.55,1.58*d));
    const movimentos=[];
    const b=(x,y,z,l,h,p,cor,pai=grupo)=>caixa(pai,x*w,y*altura,z*d,l*w,h*altura,p*d,cor);
    const c=(x,y,z,l,h,p,cor,pai=grupo)=>redondo(pai,x*w,y*altura,z*d,l*w,h*altura,p*d,cor);
    const metalHorizontal=(x,y,z,raio,comprimento,cor,pai=grupo)=>{
      const eixo=c(x,y,z,raio,comprimento*w/altura,raio*w/d,cor,pai);
      eixo.rotation.z=Math.PI/2;
      return eixo;
    };
    const apoiar=(x,z)=>b(x,.027,z,.084,.054,.13,borracha);
    const tampa=(x,y,z,l,h,p,cor)=>{
      const chapa=b(x,y,z,l,h,p,cor);
      chapa.geometry=arredondada;
      chapa.material=materialPintado(cor);
      chapa.castShadow=true;
      chapa.receiveShadow=true;
      return chapa;
    };
    const puxador=(x,y,z)=>{
      b(x,y,z+.012,.026,.105,.017,borracha);
      b(x,y,z,.012,.10,.018,inox);
    };
    const gabinete=(x,l,y=.205,h=.255)=>{
      tampa(x,y,0,l,h,.73,painelEscuro);
      for(const lado of [-1,1]){
        b(x+lado*l*.245,y,-.371,l*.46,h*.83,.018,azulIndustrial);
        puxador(x+lado*l*.105,y,-.398);
      }
      for(let i=0;i<5;i++) b(x-l*.29,y+h*(.24-i*.12),.373,l*.25,.008,.012,borracha);
    };
    const controle=(x,y,z)=>{
      tampa(x,y,z,.14,.19,.072,painelEscuro);
      b(x,y+.028,z-.04,.105,.077,.012,borracha);
      b(x,y+.028,z-.047,.088,.059,.006,'#497b7e');
      for(let i=0;i<3;i++) b(x-.023+i*.022,y+.042-i*.012,z-.051,.029,.005,.004,'#a2c2a2');
      for(const dx of [-.036,0,.036]) b(x+dx,y-.035,z-.045,.015,.022,.01,'#bbc6c3');
      b(x+.045,y-.067,z-.049,.027,.028,.018,'#b92c26');
    };
    const portas=(x,y,z,l,h)=>{
      b(x,y,z,l,h,.05,painelEscuro);
      for(const lado of [-1,1]){
        b(x+lado*l*.245,y,z-.027,l*.47,h*.89,.019,azulIndustrial);
        b(x+lado*l*.245,y+h*.09,z-.04,l*.36,h*.62,.014,vidro);
        b(x+lado*l*.245,y+h*.345,z-.049,l*.32,.009,.007,'#6d8d94');
        puxador(x+lado*l*.066,y-h*.25,z-.06);
      }
    };

    for(const x of [-.35,.35]) for(const z of [-.29,.29]) apoiar(x,z);
    if(visualTour==='furadeira'){
      tampa(0,.078,0,.76,.103,.65,painelEscuro);
      c(.119,.485,.121,.087,.79,.142,inox);
      tampa(.007,.478,-.063,.436,.062,.425,azulIndustrial);
      for(const z of [-.165,-.067,.031]) b(.007,.513,z,.321,.008,.026,painelEscuro);
      tampa(.021,.88,.01,.363,.153,.455,azulIndustrial);
      const mandril=new THREE.Group();
      mandril.position.set(-.068*w,.78*altura,-.125*d);
      grupo.add(mandril);
      c(0,-.037,0,.112,.08,.167,inox,mandril);
      c(0,-.107,0,.021,.065,.033,borracha,mandril);
      b(.036,-.022,0,.029,.03,.041,grafite,mandril);
      movimentos.push(tempo=>{mandril.rotation.y=tempo*6;});
      controle(.287,.69,.121);
    }else if(mecanizado){
      gabinete(0,.91);
      if(visualTour==='torno' || visualTour==='retifica'){
        tampa(-.32,.54,0,.26,.41,.71,azulIndustrial);
        tampa(0,.73,.29,.89,.48,.13,esmalte);
        b(.08,.378,0,.74,.082,.61,borracha);
        for(const z of [-.15,.15]) b(.08,.431,z,.69,.018,.04,inox);
        const spindle=new THREE.Group();
        spindle.position.x=-.22*w;
        spindle.position.y=.54*altura;
        grupo.add(spindle);
        if(visualTour==='torno'){
          metalHorizontal(0,0,0,.145,.09,inox,spindle);
          for(let i=0;i<3;i++){
            const mordente=new THREE.Group();
            mordente.rotation.x=i*2*Math.PI/3;
            spindle.add(mordente);
            b(.052,.063,0,.061,.034,.042,painelEscuro,mordente);
          }
          metalHorizontal(.108,0,0,.048,.19,inox,spindle);
        }else{
          metalHorizontal(.018,0,0,.178,.067,aluminio,spindle);
          metalHorizontal(.018,0,0,.041,.082,inox,spindle);
          tampa(-.202,.651,.014,.104,.086,.239,painelEscuro);
        }
        movimentos.push(tempo=>{spindle.rotation.x=tempo*4;});
        tampa(.32,.49,.02,.17,.15,.31,azulIndustrial);
        metalHorizontal(.23,.533,.02,.059,.11,inox);
        b(.04,.477,-.19,.20,.099,.25,aluminio);
        controle(-.34,.78,-.35);
      }else{
        tampa(0,.64,.21,.92,.63,.34,esmalte);
        tampa(-.39,.64,-.02,.15,.63,.42,esmalte);
        tampa(.39,.64,-.02,.15,.63,.42,esmalte);
        tampa(0,.937,0,.91,.103,.73,esmalte);
        portas(-.07,.634,-.353,.63,.496);
        tampa(-.07,.38,-.351,.63,.052,.09,painelEscuro);
        controle(.369,.692,-.377);
      }
    }else if(injecao){
      gabinete(0,.94,.19,.21);
      b(0,.323,0,.93,.047,.76,painelEscuro);
      tampa(-.285,.563,0,.28,.434,.69,esmalte);
      tampa(.38,.55,0,.16,.41,.69,azulIndustrial);
      if(visualTour==='extrusora'){
        metalHorizontal(.025,.55,0,.092,.66,inox);
        for(const x of [-.18,-.05,.08,.21]) metalHorizontal(x,.55,0,.114,.06,carbono);
        for(const x of [-.18,.22]) b(x,.424,0,.026,.22,.34,painelEscuro);
      }else{
        for(const y of [.465,.66]) for(const z of [-.18,.18]) metalHorizontal(0,y,z,.022,.54,inox);
        b(-.12,.558,0,.071,.25,.44,aluminio);
        const carro=new THREE.Group();
        grupo.add(carro);
        b(0,.558,0,.076,.269,.44,painelEscuro,carro);
        movimentos.push(tempo=>{carro.position.x=w*(.09-.105*(1-Math.cos(tempo*1.9))/2);});
        portas(-.015,.55,-.36,.44,.38);
      }
      const funil=b(.267,.825,.05,.148,.224,.235,inox);
      funil.geometry=funilGeo;
      c(.267,.956,.05,.124,.032,.198,painelEscuro);
      metalHorizontal(.285,.55,.065,.068,.23,inox);
      controle(.292,.60,-.38);
    }else if(arredondadas.has(visualTour)){
      const volume=(m.tipo || '').replace(/\.(?=\d{3}\s*l\b)/gi,'').match(/(\d{2,5})\s*l\b/i);
      const fator=volume ? THREE.MathUtils.clamp((Number(volume[1])/1600)**.18,.74,1.06) : 1;
      const diamX=Math.min(.57,d*.64/w)*fator, diamZ=diamX*w/d;
      for(const x of [-diamX*.33,diamX*.33]) for(const z of [-diamZ*.32,diamZ*.32]){
        b(x,.205,z,.052,.36,.085,inox);
      }
      const vaso=c(0,.505,0,diamX,.435,diamZ,inox);
      vaso.castShadow=true;
      for(const [y,direcao] of [[.288,-1],[.722,1]]){
        const tampo=b(0,y,0,diamX,.14,diamZ,inox);
        tampo.geometry=tampaCurva;
        if(direcao<0) tampo.rotation.x=Math.PI;
        c(0,y,0,diamX*1.027,.018,diamZ*1.027,inox);
      }
      c(0,.782,0,diamX*.49,.044,diamZ*.49,aluminio);
      c(0,.847,0,.103,.139,.158,painelEscuro);
      for(let i=0;i<5;i++) c(0,.80+i*.021,0,.113,.007,.169,aluminio);
      c(0,.932,0,.105,.043,.164,borracha);
      const ventilador=new THREE.Group();
      ventilador.position.y=.954*altura;
      grupo.add(ventilador);
      c(0,0,0,.032,.012,.05,inox,ventilador);
      for(let i=0;i<3;i++){
        const pa=new THREE.Group();
        pa.rotation.y=i*Math.PI*2/3;
        ventilador.add(pa);
        b(.023,0,0,.046,.006,.026,aluminio,pa);
      }
      movimentos.push(tempo=>{ventilador.rotation.y=tempo*6;});
      c(.19,.388,0,.055,.11,.08,inox);
      metalHorizontal(.109,.335,0,.041,.26,inox);
      metalHorizontal(.176,.445,-.07,.041,.061,azulIndustrial);
      mangueira(grupo,[[0,.89*altura,.07*d],[.13*w,.9*altura,.19*d],[.26*w,.72*altura,.24*d],
        [.31*w,.39*altura,.24*d]],.015,borracha);
      b(.33,.34,.044,.022,.67,.039,inox);
      controle(.33,.67,.044);
    }else if(cabine){
      tampa(0,.51,.09,.94,.86,.67,esmalte);
      tampa(-.413,.51,-.237,.126,.85,.21,esmalte);
      tampa(.413,.51,-.237,.126,.85,.21,esmalte);
      tampa(0,.903,-.184,.92,.107,.28,painelEscuro);
      portas(0,.509,-.34,.71,.65);
      tampa(0,.12,-.28,.89,.081,.124,painelEscuro);
      for(let i=0;i<6;i++) b(.25,.72-i*.031,.432,.26,.009,.015,painelEscuro);
      controle(.411,.66,-.377);
    }else if(visualTour==='solda' || visualTour==='paletizadora'){
      b(0,.05,0,.9,.067,.77,carbono);
      b(.2,.332,0,.38,.038,.54,inox);
      for(const x of [.065,.335]) for(const z of [-.22,.22]) b(x,.188,z,.03,.27,.044,painelEscuro);
      const pedestal=new THREE.Group();
      pedestal.position.set(-w*.203,altura*.22,0);
      grupo.add(pedestal);
      c(0,-.065,0,.26,.09,.33,painelEscuro,pedestal);
      c(0,.02,0,.193,.104,.265,seguranca,pedestal);
      const braco=new THREE.Group();
      braco.position.y=altura*.05;pedestal.add(braco);
      b(0,.135,0,.09,.31,.147,seguranca,braco);
      const punho=new THREE.Group();
      punho.position.y=altura*.28;braco.add(punho);
      b(.13,0,0,.279,.078,.123,seguranca,punho);
      const junta=c(0,0,0,.09,.071,.135,painelEscuro,punho);
      junta.rotation.x=Math.PI/2;
      b(.275,-.033,0,.047,.09,.07,grafite,punho);
      c(.275,-.087,0,.023,.063,.04,inox,punho);
      mangueira(punho,[[.025*w,.04*altura,.054*d],[.14*w,.075*altura,.054*d],
        [.29*w,.05*altura,.039*d],[.285*w,-.05*altura,.03*d]],.013,borracha);
      movimentos.push(tempo=>{
        pedestal.rotation.y=Math.sin(tempo*1.1)*.42;
        braco.rotation.z=-.29+Math.sin(tempo*1.2)*.24;
        punho.rotation.z=-.51+Math.cos(tempo*1.2)*.29;
      });
      for(const x of [-.45,.45]) for(const z of [-.36,.36]) b(x,.466,z,.03,.84,.047,seguranca);
      for(const y of [.178,.843]) for(const z of [-.36,.36]) b(0,y,z,.92,.023,.026,seguranca);
      for(const x of [-.45,.45]) for(const y of [.178,.843]) b(x,y,0,.024,.022,.72,seguranca);
      for(let i=-6;i<=6;i++) b(i*.063,.508,.36,.005,.65,.01,painelEscuro);
      for(let i=0;i<9;i++) b(0,.207+i*.076,.36,.91,.005,.01,painelEscuro);
      controle(.402,.575,-.364);
    }else if(automacao){
      gabinete(0,.87,.17,.21);
      for(const x of [-.404,.404]) tampa(x,.55,0,.11,.75,.62,azulIndustrial);
      tampa(0,.853,0,.89,.19,.69,esmalte);
      b(0,.317,0,.68,.08,.61,inox);
      for(const z of [-.17,0,.17]) b(0,.36,z,.66,.009,.013,borracha);
      for(const x of [-.25,.25]) c(x,.57,0,.035,.40,.061,inox);
      const cabeceira=new THREE.Group();
      grupo.add(cabeceira);
      c(0,.654,0,.071,.29,.116,inox,cabeceira);
      b(0,.526,0,.55,.054,.27,painelEscuro,cabeceira);
      movimentos.push(tempo=>{cabeceira.position.y=-.081*altura*(1-Math.cos(tempo*2.4));});
      controle(.385,.668,-.37);
    }else if(transportadores.has(visualTour) || rolos.has(visualTour)){
      const transporta=transportadores.has(visualTour);
      const esteira=transporta && visualTour!=='esteira';
      const y=transporta?.45:.54;
      for(const x of [-.365,.365]) for(const z of [-.26,.26]) b(x,y*.50,z,.045,y,.068,inox);
      for(const z of [-.30,.30]) b(0,y,z,.95,.075,.071,transporta?inox:azulIndustrial);
      if(esteira){
        b(0,y+.028,0,.9,.041,.538,borracha);
        for(const z of [-.25,.25]) b(0,y+.081,z,.92,.02,.026,inox);
        for(const x of [-.18,.18]) b(x,.642,.22,.032,.35,.06,inox);
        tampa(0,.80,.055,.42,.18,.48,esmalte);
        for(const x of [-.13,0,.13]) c(x,.638,0,.028,.16,.047,inox);
        for(let i=0;i<4;i++){
          const item=new THREE.Group();grupo.add(item);
          c(0,y+.09,0,.043,.12,.068,'#a3c2b6',item);
          c(0,y+.151,0,.024,.032,.037,esmalte,item);
          movimentos.push(tempo=>{item.position.x=w*((tempo*.18+i/4)%1-.5)*.80;});
        }
        controle(.245,.72,-.22);
      }else{
        for(let i=-6;i<=6;i++){
          const rolete=c(i*.068,y+.028,0,.031,.54*d/altura,.031*w/d,inox);
          rolete.rotation.x=Math.PI/2;
        }
        tampa(.355,y-.13,.014,.21,.159,.42,painelEscuro);
        if(!transporta){
          const rolo=new THREE.Group();
          rolo.position.y=(y+.19)*altura;
          grupo.add(rolo);
          metalHorizontal(0,0,0,.155,.65,esmalte,rolo);
          metalHorizontal(0,0,0,.060,.82,inox,rolo);
          b(0,.076*w/altura,0,.62,.002,.025,aluminio,rolo);
          movimentos.push(tempo=>{rolo.rotation.x=tempo*2.75;});
          for(const x of [-.413,.413]) tampa(x,y+.09,0,.095,.36,.48,azulIndustrial);
          controle(.405,.75,-.28);
        }
      }
    }else if(visualTour==='empilhadeira'){
      tampa(-.115,.246,.024,.63,.264,.65,seguranca);
      tampa(-.239,.412,.024,.394,.164,.54,seguranca);
      for(const x of [-.296,.225]) for(const z of [-.325,.325]){
        const roda=c(x,.124,z,.165,.12,.23,borracha);
        roda.rotation.x=Math.PI/2;
        const cubo=c(x,.124,z*1.17,.083,.027,.12,aluminio);
        cubo.rotation.x=Math.PI/2;
      }
      for(const x of [-.276,.118]) for(const z of [-.253,.253]) b(x,.686,z,.033,.51,.042,grafite);
      b(-.078,.937,0,.45,.041,.56,grafite);
      b(-.105,.453,0,.201,.036,.216,borracha);
      b(-.209,.513,0,.036,.155,.214,borracha);
      for(const z of [-.195,.195]) {
        b(.258,.523,z,.037,.82,.052,grafite);
        b(.379,.095,z,.168,.023,.061,inox);
      }
      for(const y of [.225,.470,.90]) b(.257,y,0,.051,.035,.45,grafite);
      const volante=c(.097,.584,0,.079,.028,.106,borracha);
      volante.rotation.z=-.46;
    }else if(['expedicao','envolvedora','portal'].includes(visualTour)){
      b(0,.03,0,.9,.055,.76,grafite);
      if(visualTour==='envolvedora'){
        c(.12,.075,0,.58,.067,.72,aluminio);
        tampa(-.33,.51,.12,.13,.92,.165,azulIndustrial);
        for(const y of [.27,.65]) b(-.24,y,.12,.16,.062,.24,aluminio);
        const palete=new THREE.Group();grupo.add(palete);
        palete.position.x=.12*w;
        for(const z of [-.19,0,.19]) b(0,.117,z,.42,.035,.067,'#9a7750',palete);
        for(const x of [-.11,.11]) for(const z of [-.09,.09]){
          b(x,.218,z,.201,.161,.164,'#b89562',palete);
          b(x,.304,z,.035,.011,.168,'#ded0aa',palete);
        }
        movimentos.push(tempo=>{palete.rotation.y=tempo*.7;});
      }else{
        for(const x of [-.399,.399]){
          b(x,.496,0,.092,.91,.17,azulIndustrial);
          b(x,.11,-.115,.11,.145,.08,seguranca);
        }
        b(0,.927,0,.893,.079,.18,grafite);
        if(visualTour==='portal'){
          for(const x of [-.326,.326]) b(x,.56,-.062,.041,.29,.087,painelEscuro);
          b(0,.866,-.061,.71,.018,.025,'#80b3a5');
        }else{
          b(0,.52,.068,.7,.73,.029,painelEscuro);
          for(let i=0;i<13;i++) b(0,.181+i*.053,.048,.707,.044,.022,aluminio);
        }
      }
    }else if(balancas.has(visualTour)){
      const plataforma=visualTour==='plataforma' || visualTour==='balanca';
      const y=plataforma?.14:.45;
      for(const x of [-.36,.36]) for(const z of [-.24,.24]) b(x,y/2,z,.037,y,.059,inox);
      tampa(0,y,0,.87,.079,.66,inox);
      if(plataforma){
        for(let i=-5;i<=5;i++) b(i*.071,y+.041,0,.009,.005,.56,aluminio);
        b(.307,.354,.279,.025,.45,.039,inox);
        controle(.307,.586,.279);
      }else{
        b(0,.293,.006,.77,.038,.6,painelEscuro);
        b(-.32,.644,.24,.024,.39,.05,inox);
        b(.32,.644,.24,.024,.39,.05,inox);
        b(0,.812,.24,.66,.037,.071,painelEscuro);
        controle(.266,.592,.24);
      }
    }else if(visualTour==='moinho'){
      b(0,.256,0,.86,.43,.67,painelEscuro);
      tampa(0,.49,0,.54,.20,.53,azulIndustrial);
      const funil=b(0,.708,0,.47,.25,.51,inox);
      funil.geometry=funilGeo;
      b(0,.839,0,.451,.031,.496,carbono);
      metalHorizontal(-.297,.474,0,.119,.25,aluminio);
      controle(.34,.434,-.34);
    }else if(bombas.has(visualTour)){
      b(0,.055,0,.88,.079,.7,painelEscuro);
      const motor=metalHorizontal(-.17,.315,0,.189,.32,azulIndustrial);
      motor.castShadow=true;
      for(let i=0;i<7;i++) metalHorizontal(-.298+i*.042,.315,0,.203,.011,azulIndustrial);
      metalHorizontal(.138,.315,0,.251,.22,inox);
      c(.151,.51,0,.092,.29,.125,inox);
      metalHorizontal(.271,.64,0,.082,.26,inox);
      metalHorizontal(.382,.64,0,.109,.042,aluminio);
      tampa(.292,.188,0,.135,.28,.49,painelEscuro);
      controle(.307,.42,-.24);
    }else{
      gabinete(0,.85);
      tampa(0,.625,.032,.82,.604,.61,esmalte);
      portas(-.036,.62,-.33,.63,.432);
      controle(.35,.69,-.355);
    }

    return {altura,movimentos};
  }

  function instalarSinalizador(grupo,m,altura,movimentos) {
    const x=m.w*.416,z=-m.d*.382;
    const farolY=Math.min(altura,.98);
    caixa(grupo,x,.049,z,.122,.098,.11,grafite);
    caixa(grupo,x,farolY/2,z,.032,farolY,.032,inox);
    const caixaId=caixa(grupo,x,farolY-.15,z,.243,.092,.077,painelEscuro);
    placaIdentificacao(grupo,m,x,farolY-.15,z-caixaId.scale.z/2-.003,.224);
    const aviso=new THREE.Mesh(sombraGeo,avisoMaterial);
    aviso.position.set(x,farolY-.249,z-.041);
    aviso.rotation.y=Math.PI;
    aviso.scale.set(.15,.075,1);
    caixa(grupo,x,farolY-.249,z,.154,.079,.077,painelEscuro);
    grupo.add(aviso);
    const farol=redondo(grupo,x,farolY+.077,z,.061,.055,.061,m.cor);
    caixa(grupo,x,farolY+.016,z,.044,.055,.044,grafite);
    redondo(grupo,x,farolY+.108,z,.066,.014,.066,grafite);
    farol.material=farol.material.clone();
    ciclosMaquinas.push({
      id:m.id,status:m.status,cor:m.cor,tempo:0,movimentos,farol:farol.material,
    });
    movimentos.forEach(movimento=>movimento(0));
  }
  let ultimaConsultaEstado=-Infinity;
  function atualizarCiclos(agora,delta) {
    const consultar=agora-ultimaConsultaEstado>=1000;
    if(consultar) ultimaConsultaEstado=agora;
    for(const ciclo of ciclosMaquinas){
      if(consultar){
        const m=dados.lerMaquina(ciclo.id);
        ciclo.status=m?.status;
        ciclo.cor=m?.cor || '#91b5ab';
        ciclo.farol.color.set(ciclo.cor);
        ciclo.farol.emissive.set(ciclo.cor);
      }
      const ritmo=ritmoMaquina(ciclo.status);
      if(ritmo){
        ciclo.tempo+=delta*ritmo;
        for(const movimento of ciclo.movimentos) movimento(ciclo.tempo);
      }
      ciclo.farol.emissiveIntensity=ciclo.status==='setup' ? .22+.14*Math.sin(agora*.004) : ritmo ? .43 : .10;
    }
  }
  const placas=new Map(), etiquetasFlutuantes=[];
  for (const m of maquinas) {
    const grupo=new THREE.Group();
    grupo.position.set(m.x,0,m.z);
    grupo.userData.maquina=m;
    cena.add(grupo);
    objetosMaquina.push(grupo);
    const sombra=new THREE.Mesh(sombraGeo,sombraMat);
    sombra.position.set(m.x,.025,m.z);
    sombra.rotation.x=-Math.PI/2;
    sombra.scale.set(m.w*1.24,m.d*1.36,1);
    cena.add(sombra);
    const registrarPlaca=altura=>{
      const nome=etiqueta([m.id],240,60);
      nome.position.set(m.x,altura+.33,m.z);
      nome.scale.set(.75,.19,1);
      cena.add(nome);
      etiquetasFlutuantes.push(nome);
      placas.set(m.id,altura);
    };
    const setor=setores.find(a=>a.id===m.setor);
    const corredorZ=setor ? setor.z+setor.d/2 : inicio.z;
    if(m.z<=corredorZ) grupo.rotation.y=Math.PI;
    const industrial=montarModeloIndustrial(grupo,m);
    instalarSinalizador(grupo,m,industrial.altura,industrial.movimentos);
    agruparPecasEstaticas(grupo,peca=>peca.geometry===geometria || peca.geometry===cilindro || peca.geometry===arredondada);
    registrarPlaca(industrial.altura);
  }
  agruparPecasEstaticas(cena,peca=>peca.material===sombraMat);

  const marcaGeom=new THREE.RingGeometry(.18,.29,24);
  const marcaMat=new THREE.MeshBasicMaterial({color:'#55f4dd',side:THREE.DoubleSide});
  const alvoGeom=new THREE.CircleGeometry(.39,20);
  const alvoMat=new THREE.MeshBasicMaterial({visible:false,side:THREE.DoubleSide});
  const marcadores=paradas.map(p=>{
    const marca=new THREE.Mesh(marcaGeom,marcaMat);
    marca.rotation.x=-Math.PI/2;
    marca.position.set(p.x,.03,p.z);
    const alvo=new THREE.Mesh(alvoGeom,alvoMat);
    marca.add(alvo);
    alvo.userData.parada=p;
    cena.add(marca);
    return alvo;
  });
  const ray=new THREE.Raycaster();
  let selecao=null, maquinaSelecionada=null, ultimaLeitura=-Infinity;
  const numero=new Intl.NumberFormat('pt-BR',{minimumFractionDigits:1,maximumFractionDigits:1});
  const hora=new Intl.DateTimeFormat('pt-BR',{hour:'2-digit',minute:'2-digit',second:'2-digit'});
  function limparEtiqueta() {
    if(!selecao) return;
    cena.remove(selecao);
    selecao.material.map.dispose();
    selecao.material.dispose();
    selecao=null;
  }
  function atualizarPainel() {
    const m=dados.lerMaquina(maquinaSelecionada.id);
    if(!m){selecionar(null);return;}
    const agora=Date.now();
    const leituras=leiturasIoTSimuladas(m,agora);
    const operacao=[
      ['Status',m.statusTexto],
      ['Ordem de produção',m.ordem && m.ordem!=='-' ? m.ordem : 'Sem OP'],
      ['Progresso',String(Math.min(100,Math.max(0,Number(m.prog)||0)))+'%'],
    ];
    const sensores=[
      ['Temperatura do motor',numero.format(leituras.temperatura)+' °C'],
      ['Vibração',numero.format(leituras.vibracao)+' mm/s'],
      ['Potência',numero.format(leituras.potencia)+' kW'],
    ];
    const titulo=m.nome || m.id;
    const progresso=Number.parseInt(operacao[2][1],10);
    const statusCor={operando:'#78e1ba',setup:'#f0c46f',parada:'#ff938c'}[m.status] || '#bfd3cf';
    painel.style.setProperty('--tour-status',statusCor);
    const criar=(tag,classe,texto)=>{
      const el=document.createElement(tag);
      if(classe) el.className=classe;
      if(texto) el.textContent=texto;
      return el;
    };
    const cabecalho=criar('div','tour-maquina-cabecalho');
    cabecalho.append(criar('span','tour-maquina-codigo',m.id),criar('strong','',titulo),
      criar('p','tour-maquina-tipo',m.tipo || 'Máquina'),criar('span','tour-maquina-status',m.statusTexto));
    const producao=criar('div','tour-maquina-producao');
    const barra=criar('progress');
    barra.max=100;barra.value=progresso;barra.setAttribute('aria-label','Progresso da produção');
    producao.append(criar('span','','Ordem de produção'),criar('strong','',operacao[1][1]),
      barra,criar('small','',progresso+'% concluído'));
    const indicadores=criar('dl','tour-maquina-indicadores');
    const rotulos=['Temperatura','Vibração','Potência'];
    sensores.forEach(([,valor],i)=>{
      const bloco=criar('div');
      bloco.append(criar('dt','',rotulos[i]),criar('dd','',valor));
      indicadores.append(bloco);
    });
    painelConteudo.replaceChildren(cabecalho,producao,criar('h3','','Telemetria IoT simulada'),
      indicadores,criar('small','tour-maquina-amostra','Atualizado às '+hora.format(agora)));

    limparEtiqueta();
    selecao=etiqueta([],640,344,c=>{
      const escrever=(texto,x,y,cor,fonte,largura=580)=>{
        c.fillStyle=cor;c.font=fonte;c.fillText(texto,x,y,largura);
      };
      escrever(m.id,26,40,'#9cd2c5','bold 18px sans-serif');
      escrever(titulo,26,83,'#fff','bold 39px sans-serif');
      escrever(m.statusTexto,26,121,statusCor,'bold 25px sans-serif');
      escrever(operacao[1][1]+' · '+progresso+'%',26,159,'#e3f5ef','26px sans-serif');
      c.fillStyle='#31554d';c.fillRect(26,178,588,10);
      c.fillStyle=statusCor;c.fillRect(26,178,588*progresso/100,10);
      escrever('Telemetria IoT simulada',26,229,'#9cd2c5','bold 23px sans-serif');
      sensores.forEach(([,valor],i)=>{
        const x=26+i*198;
        escrever(rotulos[i],x,267,'#bde7dc','19px sans-serif',183);
        escrever(valor,x,307,'#fff','bold 28px sans-serif',183);
      });
    });
    const {id,x,z}=maquinaSelecionada;
    selecao.position.set(x,(placas.get(id) || 1)+.83,z);
    selecao.scale.set(2.4,1.29,1);
    cena.add(selecao);
  }
  function selecionar(m) {
    maquinaSelecionada=m;
    painel.hidden=!m;
    if(!m){
      painelConteudo.replaceChildren();
      limparEtiqueta();
      return;
    }
    ultimaLeitura=performance.now();
    atualizarPainel();
  }
  const alvoPos=new THREE.Vector3();
  const velocidade=new THREE.Vector3();
  const frenteVR=new THREE.Vector3();
  const orientacaoVR=new THREE.Quaternion();
  const deslocamentoCabeca=new THREE.Vector3();
  const eixoY=THREE.Object3D.DEFAULT_UP;
  const alcanceControle=10;
  const alvosTour=[...objetosMaquina,...marcadores];
  const guiaVR=etiqueta([
    'Controles do tour',
    'Analógico esquerdo · caminhar',
    'Analógico direito · virar',
    'Gatilho na máquina · consultar dados',
    'Gatilho no círculo · teletransportar',
  ],512,216);
  guiaVR.scale.set(1.55,.65,1);
  guiaVR.visible=false;
  cena.add(guiaVR);
  let primeiraPoseVR=true, giroTravado=false, mostrarGuiaAte=0;

  function mover(dx,dz,x=jogador.position.x,z=jogador.position.z) {
    if(dx && livre(x+dx,z)){
      jogador.position.x+=dx;
      x+=dx;
    }
    if(dz && livre(x,z+dz)) jogador.position.z+=dz;
  }
  function atualizarLocomocaoVR(t,delta,frame) {
    if(sessaoXR?.visibilityState!=='visible' || !frame) return;
    const referencia=renderer.xr.getReferenceSpace();
    const pose=referencia && frame.getViewerPose(referencia);
    if(!pose) return;

    const {position,orientation}=pose.transform;
    orientacaoVR.set(orientation.x,orientation.y,orientation.z,orientation.w);
    frenteVR.set(0,0,-1).applyQuaternion(orientacaoVR);
    const anguloCabeca=Math.hypot(frenteVR.x,frenteVR.z)<.05 ? 0 : Math.atan2(-frenteVR.x,-frenteVR.z);
    if(primeiraPoseVR){
      jogador.rotation.y=rotacaoDesktop.y-anguloCabeca;
      deslocamentoCabeca.set(position.x,0,position.z).applyAxisAngle(eixoY,jogador.rotation.y);
      jogador.position.sub(deslocamentoCabeca);
      guiaVR.position.copy(posicaoDesktop);
      guiaVR.position.y+=position.y-.16;
      guiaVR.position.addScaledVector(frenteVR.set(0,0,-1).applyAxisAngle(eixoY,rotacaoDesktop.y),1.5);
      mostrarGuiaAte=t+11000;
      primeiraPoseVR=false;
    }
    guiaVR.visible=t<mostrarGuiaAte;
    deslocamentoCabeca.set(position.x,0,position.z).applyAxisAngle(eixoY,jogador.rotation.y);

    let lateral=0, avanco=0, giro=0;
    for(const fonte of sessaoXR.inputSources){
      const gamepad=fonte.gamepad;
      if(gamepad?.mapping!=='xr-standard' || gamepad.axes.length<4) continue;
      if(fonte.handedness==='left'){
        lateral=gamepad.axes[2];
        avanco=gamepad.axes[3];
      }
      if(fonte.handedness==='right') giro=gamepad.axes[2];
    }
    if(Math.abs(giro)<.30) giroTravado=false;
    if(!giroTravado && Math.abs(giro)>.65){
      const angulo=-Math.sign(giro)*Math.PI/6;
      jogador.position.add(deslocamentoCabeca);
      jogador.rotation.y+=angulo;
      deslocamentoCabeca.applyAxisAngle(eixoY,angulo);
      jogador.position.sub(deslocamentoCabeca);
      giroTravado=true;
      mostrarGuiaAte=0;
    }

    const intensidade=Math.hypot(lateral,avanco);
    if(intensidade<=.20) return;
    const angulo=jogador.rotation.y+anguloCabeca;
    const passo=1.6*delta*(Math.min(1,intensidade)-.20)/.80;
    velocidade.set(lateral,0,avanco).normalize().applyAxisAngle(eixoY,angulo).multiplyScalar(passo);
    mover(velocidade.x,velocidade.z,jogador.position.x+deslocamentoCabeca.x,jogador.position.z+deslocamentoCabeca.z);
    mostrarGuiaAte=0;
  }
  function interagir(emVR=false) {
    ray.far=emVR ? alcanceControle : Infinity;
    const hit=ray.intersectObjects(alvosTour,true)[0];
    if(!hit){
      if(emVR && maquinaSelecionada) selecionar(null);
      return;
    }
    if(emVR) mostrarGuiaAte=0;
    const parada=hit.object.userData.parada;
    if(parada) {
      jogador.position.set(parada.x,0,parada.z);
      if(emVR) jogador.position.sub(deslocamentoCabeca);
      selecionar(null);
      return;
    }
    let objeto=hit.object;
    while(objeto && !objeto.userData.maquina) objeto=objeto.parent;
    if(objeto) selecionar(objeto.userData.maquina);
  }
  const linhaGeom=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(),new THREE.Vector3(0,0,-alcanceControle)]);
  const linhaMat=new THREE.LineBasicMaterial({color:'#70ffdb'});
  for(let i=0;i<2;i++) {
    const controle=renderer.xr.getController(i);
    controle.add(new THREE.Line(linhaGeom,linhaMat));
    controle.visible=false;
    controle.addEventListener('connected',()=>{controle.visible=true;});
    controle.addEventListener('disconnected',()=>{controle.visible=false;});
    controle.addEventListener('select',()=>{
      if(primeiraPoseVR || sessaoXR?.visibilityState!=='visible' || !controle.visible) return;
      controle.getWorldPosition(alvoPos);
      velocidade.set(0,0,-1).transformDirection(controle.matrixWorld);
      ray.set(alvoPos,velocidade);
      interagir(true);
    });
    jogador.add(controle);
  }

  const eventos=new AbortController(), {signal}=eventos;
  painel.querySelector('button').addEventListener('click',()=>selecionar(null),{signal});
  const teclas=new Set(), reconhecidas=new Set(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowLeft','ArrowDown','ArrowRight']);
  window.addEventListener('keydown',e=>{
    if(!reconhecidas.has(e.code)) return;
    e.preventDefault();teclas.add(e.code);
  },{signal});
  window.addEventListener('keyup',e=>teclas.delete(e.code),{signal});
  window.addEventListener('blur',()=>teclas.clear(),{signal});
  for(const botao of dialog.querySelectorAll('[data-tour-tecla]')) {
    const tecla=botao.dataset.tourTecla;
    botao.addEventListener('pointerdown',e=>{botao.setPointerCapture(e.pointerId);teclas.add(tecla);},{signal});
    for(const tipo of ['lostpointercapture','pointerup','pointercancel']) botao.addEventListener(tipo,()=>teclas.delete(tecla),{signal});
  }
  let arraste;
  const canvas=renderer.domElement;
  canvas.addEventListener('pointerdown',e=>{
    if(arraste || e.button!==0) return;
    canvas.setPointerCapture(e.pointerId);
    arraste={id:e.pointerId,x:e.clientX,y:e.clientY,distancia:0};
  },{signal});
  canvas.addEventListener('pointermove',e=>{
    if(arraste?.id!==e.pointerId) return;
    const dx=e.clientX-arraste.x,dy=e.clientY-arraste.y;
    arraste={id:e.pointerId,x:e.clientX,y:e.clientY,distancia:arraste.distancia+Math.hypot(dx,dy)};
    camera.rotation.y-=dx*.004;
    camera.rotation.x=THREE.MathUtils.clamp(camera.rotation.x-dy*.004,-1.25,1.25);
  },{signal});
  canvas.addEventListener('pointerup',e=>{
    if(arraste?.id!==e.pointerId) return;
    const clique=arraste.distancia<6;
    arraste=null;
    if(!clique) return;
    const b=canvas.getBoundingClientRect();
    ray.setFromCamera({x:2*(e.clientX-b.left)/b.width-1,y:1-2*(e.clientY-b.top)/b.height},camera);
    interagir();
  },{signal});
  canvas.addEventListener('lostpointercapture',()=>{arraste=null;},{signal});

  const rotacaoDesktop=new THREE.Euler();
  const posicaoDesktop=new THREE.Vector3();
  botaoVR.hidden=true;
  navigator.xr?.isSessionSupported('immersive-vr').then(suportado=>{
    if(!signal.aborted) botaoVR.hidden=!suportado;
  }).catch(()=>{});
  let sessaoXR=null;
  renderer.xr.addEventListener('sessionstart',()=>{
    renderer.shadowMap.enabled=false;
    for(const etiqueta of etiquetasFlutuantes) etiqueta.visible=false;
  });
  renderer.xr.addEventListener('sessionend',()=>{
    renderer.shadowMap.enabled=true;
    renderer.shadowMap.needsUpdate=true;
    for(const etiqueta of etiquetasFlutuantes) etiqueta.visible=true;
  });
  botaoVR.addEventListener('click',async ()=>{
    botaoVR.disabled=true;
    try{
      const sessao=await navigator.xr.requestSession('immersive-vr',{requiredFeatures:['local-floor']});
      if(signal.aborted){await sessao.end();return;}
      sessaoXR=sessao;
      primeiraPoseVR=true;
      giroTravado=false;
      teclas.clear();
      posicaoDesktop.copy(jogador.position);
      rotacaoDesktop.copy(camera.rotation);
      camera.position.set(0,0,0);
      camera.rotation.set(0,0,0);
      sessao.addEventListener('end',()=>{
        sessaoXR=null;
        guiaVR.visible=false;
        if(!primeiraPoseVR) jogador.position.add(deslocamentoCabeca);
        if(!livre(jogador.position.x,jogador.position.z)) jogador.position.copy(posicaoDesktop);
        jogador.rotation.y=0;
        camera.position.set(0,1.65,0);
        camera.rotation.copy(rotacaoDesktop);
        botaoVR.disabled=false;
      },{once:true});
      await renderer.xr.setSession(sessao);
    }catch(error){
      if(sessaoXR) await sessaoXR.end().catch(()=>{});
      if(!signal.aborted) aviso.textContent='Não foi possível entrar em VR. Você ainda pode navegar pelo computador.';
      botaoVR.disabled=false;
    }
  },{signal});

  function desenharMinimapa() {
    const c=mapa.getContext('2d'), margem=12;
    const escala=Math.min((mapa.width-2*margem)/largura,(mapa.height-2*margem)/fundo);
    const x0=(mapa.width-largura*escala)/2,z0=(mapa.height-fundo*escala)/2;
    c.clearRect(0,0,mapa.width,mapa.height);
    c.save();c.translate(x0,z0);c.scale(escala,escala);
    for(const a of setores){c.globalAlpha=.35;c.fillStyle=a.cor;c.fillRect(a.x,a.z,a.w,a.d);}
    c.globalAlpha=1;
    for(const m of maquinas){c.fillStyle=m.cor;c.fillRect(m.x-m.w/2,m.z-m.d/2,m.w,m.d);}
    c.translate(jogador.position.x,jogador.position.z);c.rotate(-camera.rotation.y);
    c.fillStyle='#f5fff9';c.beginPath();c.moveTo(0,-.8);c.lineTo(.45,.48);c.lineTo(-.45,.48);c.closePath();c.fill();
    c.restore();
  }
  const resize=new ResizeObserver(()=>{
    if(renderer.xr.isPresenting) return;
    const w=Math.max(1,palco.clientWidth),h=Math.max(1,palco.clientHeight);
    renderer.setSize(w,h,false);
    camera.aspect=w/h;camera.updateProjectionMatrix();
  });
  resize.observe(palco);
  let anterior=0,ultimoMapa=-Infinity;
  renderer.setAnimationLoop((t,frame)=>{
    const delta=Math.max(0,Math.min(.04,(t-anterior)/1000));
    anterior=t;
    atualizarCiclos(t,delta);
    if(renderer.xr.isPresenting) atualizarLocomocaoVR(t,delta,frame);
    else {
      const lateral=Number(teclas.has('KeyD')||teclas.has('ArrowRight'))-Number(teclas.has('KeyA')||teclas.has('ArrowLeft'));
      const frente=Number(teclas.has('KeyS')||teclas.has('ArrowDown'))-Number(teclas.has('KeyW')||teclas.has('ArrowUp'));
      velocidade.set(lateral,0,frente).normalize().applyAxisAngle(THREE.Object3D.DEFAULT_UP,camera.rotation.y).multiplyScalar(2.8*delta);
      mover(velocidade.x,velocidade.z);
    }
    if(!renderer.xr.isPresenting && t-ultimoMapa>90){desenharMinimapa();ultimoMapa=t;}
    if(maquinaSelecionada && t-ultimaLeitura>=2000){
      ultimaLeitura=t;
      atualizarPainel();
    }
    renderer.render(cena,camera);
  });
  aviso.textContent='';
  return ()=>{
    eventos.abort();
    resize.disconnect();
    renderer.setAnimationLoop(null);
    const descartar=()=>{
      selecionar(null);
      const recursos=new Set([ambienteTextura,arredondada,sombraGeo,sombraMat,sombraMat.map,
        funilGeo,cilindro,tampaCurva,pinturaBump,haloGeo,haloMat,haloMat.map,avisoMaterial,avisoTextura]);
      luz.shadow.dispose();
      acabamentoPintado.forEach(m=>recursos.add(m));
      cena.traverse(o=>{
        if(o.geometry) recursos.add(o.geometry);
        if(o.material){recursos.add(o.material);if(o.material.map) recursos.add(o.material.map);}
      });
      materiais.forEach(m=>recursos.add(m));
      recursos.forEach(r=>r.dispose());
      renderer.dispose();
      canvas.remove();
    };
    if(sessaoXR) sessaoXR.end().then(descartar,descartar);
    else descartar();
  };
}
