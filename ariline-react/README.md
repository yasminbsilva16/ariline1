# AriLine ERP — versão demonstrativa em React

Protótipo acadêmico de gestão industrial baseado no projeto AriLine salvo em [yasminbsilva16/ariline1](https://github.com/yasminbsilva16/ariline1). A interface demonstra como acompanhar produção, máquinas, materiais, rastreabilidade e expedição em uma fábrica.

A marca usada no menu, no favicon e nos slides foi preservada do arquivo original [IMG/Logo Ariline.png](https://github.com/yasminbsilva16/ariline1/blob/main/IMG/Logo%20Ariline.png).

**Nota sobre a referência:** o repositório `ariline1` contém páginas e estilos em HTML, CSS e JavaScript. Esta pasta é uma implementação React independente do sistema operacional, preservando a finalidade e os fluxos industriais identificados na referência.

## Ideia do projeto

Pequenas e médias fábricas costumam espalhar informações de ordens, máquinas, estoque e entregas entre planilhas, papéis e conversas de turno. O AriLine reúne esses registros em um painel operacional para que a equipe perceba pendências, acompanhe a produção e passe informações entre turnos com mais clareza.

**Público principal:** pessoas que coordenam a produção, operadores, equipes de estoque e expedição.

**Valor proposto:** enxergar o estado do turno em um lugar só, registrar ocorrências e reduzir surpresas com paradas e falta de materiais.

## O que o protótipo apresenta

- **Visão geral:** ordens em andamento, produção apontada, estado das máquinas e alertas derivados dos dados locais.
- **Ordens de produção:** criação, busca, filtro, progresso e alteração de status.
- **Mapa da planta:** desenho esquemático que imita o arranjo do chão de fábrica; ao selecionar uma máquina, a equipe consulta área, status, operador, ordem e progresso.
- **Máquinas:** status operacional, setor, operador, ordem vinculada e apontamento demonstrativo de produção.
- **Estoque:** quantidade atual, mínimo, lote, fornecedor, localização, ajuste de saldo e solicitação demonstrativa de compra.
- **Expedição:** cadastro de pedidos vinculados a uma ordem e acompanhamento de pendente, separação, conferência, pronto e enviado.
- **Lotes e processos:** registro de lotes e atualização de situação de qualidade.
- **Alertas do turno:** sinalização de máquinas paradas, ordens pausadas e materiais abaixo do mínimo.
- **Passagem de turno:** registro de responsável e pendências para a equipe seguinte.
- **Consistência operacional:** mudanças entre operação, setup, parada e manutenção sincronizam a ordem vinculada.
- **Preparação para apresentação:** botão protegido por confirmação restaura os dados fictícios para o estado inicial.

A referência AriLine do GitHub apresenta contextos para diferentes segmentos industriais. Esta adaptação React + Vite usa uma fábrica metal-mecânica fictícia como cenário de demonstração; os demais segmentos aparecem como contexto do projeto de referência.

## Relação com os conhecimentos do SmartProd

| Conhecimento aplicado | Uso no AriLine React |
|---|---|
| Componentes reutilizáveis | Navegação lateral, cartões de indicador, etiquetas de status, barra de progresso e formulário modal são componentes separados. |
| Props e composição | Telas recebem dados e funções por props; componentes de painel compõem elementos filhos. |
| Listas com `.map()` e `key` | Máquinas, ordens, materiais, lotes, alertas e pedidos são renderizados a partir de arrays com identificadores. |
| Estado com `useState` | Navegação, registros, filtros, modais, formulários e avisos usam estado React. |
| Formulários controlados | Cadastros de ordem, máquina, material, lote e expedição controlam os valores e validam campos. |
| Efeitos com `useEffect` | Carregamento inicial, persistência dos dados e atualização do título da aba são tratados por efeitos. |
| Carregamento e erro | Uma sincronização simulada apresenta estado de carregamento e comunica falha na leitura ou gravação local. |
| Persistência | Os registros ficam no `localStorage` do navegador, no espaço `ariline_react_demo_data`. |
| Renderização condicional | Alertas, mensagens, estados vazios, progresso e ações disponíveis dependem dos dados e do status. |
| Layout responsivo | A navegação, os cartões, os formulários e as tabelas se adaptam a telas menores. |

## Executar localmente

Requer Node.js `^20.19.0` ou `>=22.12.0`.

```bash
cd ariline-react
pnpm install
pnpm dev
```

O Vite informa o endereço local para abrir no navegador. `pnpm build` gera os arquivos de distribuição e `pnpm preview` permite visualizar essa distribuição localmente. Também é possível usar npm com os mesmos comandos (`npm install`, `npm run dev`, `npm run build`).

## Roteiro curto para apresentação

1. Apresente o problema: informações de produção, máquina e estoque ficam dispersas.
2. Mostre o painel e explique que os indicadores são calculados a partir de registros de demonstração.
3. Cadastre uma ordem e altere seu status.
4. Em Máquinas, faça um apontamento de produção em uma máquina operando; o progresso da ordem vinculada muda junto.
5. Em Estoque, ajuste um material e mostre como o alerta acompanha o nível mínimo.
6. Crie um pedido de expedição e percorra as etapas do fluxo.
7. Registre a passagem de turno e finalize explicando os próximos passos de integração.

## Apresentação de 10 minutos

- [Abrir a apresentação interativa](docs/apresentacao-ariline-10-minutos.html): 7 slides de apoio, cronômetro, navegação por teclado e pistas curtas.
- [Abrir o roteiro de ensaio](docs/roteiro-apresentacao-10-minutos.md): divisão equilibrada, tempos, fluxo da demonstração e tópicos por slide.

## Escopo e próximos passos

Os dados são fictícios e as alterações são locais ao navegador usado na apresentação. Esta versão não recebe telemetria de sensores, não tem API ou banco de dados remoto, não autentica usuários e não se conecta a transportadoras, Power BI ou serviços de nuvem. O protótipo não controla equipamentos físicos.

Próximas etapas possíveis: validar os fluxos com pessoas da fábrica; escolher os campos e regras reais; implementar API e banco de dados; definir permissões; conectar um gateway de máquina; e validar as regras de qualidade, estoque e expedição antes de colocar dados reais em operação.

Veja a proposta e a fala sugerida em [docs/proposta-e-apresentacao.md](docs/proposta-e-apresentacao.md).
Consulte o [mapeamento das aulas e checklist do SmartProd](docs/roteiro-smartprod-aplicado.md) para relacionar cada etapa do guia aos arquivos e fluxos do AriLine.
