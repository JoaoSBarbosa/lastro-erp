import type { ErpModule } from './types'

const sub = (moduleSlug: string, slug: string, name: string, description: string, active = true) => ({
  id: `${moduleSlug}.${slug}`,
  slug,
  name,
  description,
  active,
})

export const initialModules: ErpModule[] = [
  {
    id: 'vendas',
    slug: 'vendas',
    name: 'Vendas',
    description: 'Pedidos, orçamentos, carteira de clientes e comissões da equipe comercial.',
    icon: 'vendas',
    group: 'operacao',
    active: true,
    availability: 'disponivel',
    submodules: [
      sub('vendas', 'pedidos', 'Pedidos de venda', 'Emissão, aprovação e acompanhamento de pedidos.'),
      sub('vendas', 'orcamentos', 'Orçamentos', 'Propostas comerciais e conversão em pedido.'),
      sub('vendas', 'clientes', 'Clientes', 'Cadastro e carteira de clientes.'),
      sub('vendas', 'comissoes', 'Comissões', 'Apuração de comissões por vendedor.'),
    ],
  },
  {
    id: 'financeiro',
    slug: 'financeiro',
    name: 'Financeiro',
    description: 'Contas a pagar e a receber, fluxo de caixa e conciliação bancária.',
    icon: 'financeiro',
    group: 'operacao',
    active: true,
    availability: 'disponivel',
    submodules: [
      sub('financeiro', 'contas-a-receber', 'Contas a receber', 'Títulos, baixas e cobrança.'),
      sub('financeiro', 'contas-a-pagar', 'Contas a pagar', 'Programação de pagamentos a fornecedores.'),
      sub('financeiro', 'fluxo-de-caixa', 'Fluxo de caixa', 'Projeção de entradas e saídas.'),
      sub('financeiro', 'conciliacao', 'Conciliação bancária', 'Importação de extratos e conciliação.'),
    ],
  },
  {
    id: 'estoque',
    slug: 'estoque',
    name: 'Estoque',
    description: 'Catálogo de produtos, saldos por depósito, movimentações e inventário.',
    icon: 'estoque',
    group: 'operacao',
    active: true,
    availability: 'disponivel',
    submodules: [
      sub('estoque', 'produtos', 'Produtos', 'Catálogo, preços e saldos.'),
      sub('estoque', 'movimentacoes', 'Movimentações', 'Entradas, saídas e transferências.'),
      sub('estoque', 'inventario', 'Inventário', 'Contagens e ajustes de saldo.'),
      sub('estoque', 'depositos', 'Depósitos', 'Locais de armazenagem.'),
    ],
  },
  {
    id: 'compras',
    slug: 'compras',
    name: 'Compras',
    description: 'Requisições internas, cotações, pedidos de compra e fornecedores.',
    icon: 'compras',
    group: 'operacao',
    active: true,
    availability: 'disponivel',
    submodules: [
      sub('compras', 'requisicoes', 'Requisições', 'Solicitações internas de compra.'),
      sub('compras', 'cotacoes', 'Cotações', 'Comparativo de propostas de fornecedores.'),
      sub('compras', 'pedidos-de-compra', 'Pedidos de compra', 'Emissão e recebimento.'),
      sub('compras', 'fornecedores', 'Fornecedores', 'Cadastro e homologação.'),
    ],
  },
  {
    id: 'fiscal',
    slug: 'fiscal',
    name: 'Fiscal',
    description: 'Notas fiscais eletrônicas, apuração de impostos e obrigações acessórias.',
    icon: 'fiscal',
    group: 'gestao',
    active: true,
    availability: 'disponivel',
    submodules: [
      sub('fiscal', 'notas-fiscais', 'Notas fiscais', 'Emissão e recepção de NF-e e NFS-e.'),
      sub('fiscal', 'apuracao', 'Apuração', 'ICMS, IPI, PIS e COFINS.'),
      sub('fiscal', 'obrigacoes', 'Obrigações', 'SPED, EFD e declarações.', false),
    ],
  },
  {
    id: 'logistica',
    slug: 'logistica',
    name: 'Logística',
    description: 'Expedição, roteirização de entregas e gestão de transportadoras.',
    icon: 'logistica',
    group: 'gestao',
    active: true,
    availability: 'disponivel',
    submodules: [
      sub('logistica', 'expedicao', 'Expedição', 'Separação, conferência e embarque.'),
      sub('logistica', 'entregas', 'Entregas', 'Rastreamento e comprovantes.'),
      sub('logistica', 'transportadoras', 'Transportadoras', 'Cadastro e tabelas de frete.'),
    ],
  },
  {
    id: 'producao',
    slug: 'producao',
    name: 'Produção',
    description: 'Ordens de produção, estruturas de produto e apontamentos de chão de fábrica.',
    icon: 'producao',
    group: 'gestao',
    active: true,
    availability: 'implantacao',
    submodules: [
      sub('producao', 'ordens', 'Ordens de produção', 'Planejamento e execução.'),
      sub('producao', 'estruturas', 'Estruturas de produto', 'Listas de materiais (BOM).'),
      sub('producao', 'apontamentos', 'Apontamentos', 'Registro de horas e consumo.'),
    ],
  },
  {
    id: 'crm',
    slug: 'crm',
    name: 'Relacionamento',
    description: 'Funil de oportunidades, atividades comerciais e pós-venda.',
    icon: 'crm',
    group: 'gestao',
    active: false,
    availability: 'implantacao',
    submodules: [
      sub('crm', 'oportunidades', 'Oportunidades', 'Funil e previsões de venda.'),
      sub('crm', 'atividades', 'Atividades', 'Agenda e follow-ups.'),
    ],
  },
]

export const groupLabels: Record<string, string> = {
  operacao: 'Operação',
  gestao: 'Gestão',
}

/** Submódulos com telas de listagem completas no protótipo. */
export const implementedListings = ['vendas.pedidos', 'estoque.produtos', 'financeiro.contas-a-receber']
