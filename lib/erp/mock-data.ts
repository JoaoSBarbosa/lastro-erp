import type { Activity, Order, Person, Product, Receivable } from './types'

/** Data de referência fixa para dados de exemplo determinísticos. */
export const REFERENCE_DATE = new Date('2026-10-12T12:00:00')

function seeded(seed: number) {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}

const pick = <T,>(rand: () => number, list: readonly T[]) => list[Math.floor(rand() * list.length)]
const daysAgo = (n: number, hour = 10) => {
  const d = new Date(REFERENCE_DATE)
  d.setDate(d.getDate() - n)
  d.setHours(hour, Math.floor((n * 37) % 60))
  return d.toISOString()
}

export const customers = [
  'Atacadão Serra Verde',
  'Cooperativa Vale do Rio',
  'Construtora Monte Alto',
  'Distribuidora Paulista',
  'Ferragens Bandeirantes',
  'Grupo Horizonte Varejo',
  'Indústria Metalúrgica Ipê',
  'Lojas Maré Alta',
  'Mercado Bom Preço',
  'Nordeste Utilidades',
  'Oficina Central Peças',
  'Papelaria Ponto Certo',
  'Rede Farma Vida',
  'Supermercados Aurora',
  'Têxtil Fio de Ouro',
  'Usina Santa Clara',
] as const

export const sellers = ['Ana Ribeiro', 'Bruno Tavares', 'Carla Menezes', 'Diego Assis', 'Elisa Prado'] as const

const regionStates: Record<Order['region'], string[]> = {
  Sul: ['PR', 'SC', 'RS'],
  Sudeste: ['SP', 'RJ', 'MG', 'ES'],
  'Centro-Oeste': ['GO', 'MT', 'MS', 'DF'],
  Nordeste: ['BA', 'PE', 'CE', 'RN'],
  Norte: ['AM', 'PA', 'TO'],
}

function buildOrders(): Order[] {
  const rand = seeded(42)
  const statuses: Order['status'][] = [
    'aprovado',
    'faturado',
    'faturado',
    'enviado',
    'entregue',
    'entregue',
    'rascunho',
    'cancelado',
  ]
  return Array.from({ length: 136 }, (_, i) => {
    const region = pick(rand, Object.keys(regionStates) as Order['region'][])
    const items = 1 + Math.floor(rand() * 24)
    return {
      id: `PV-${(10480 - i).toString()}`,
      customer: pick(rand, customers),
      seller: pick(rand, sellers),
      channel: pick(rand, ['Loja física', 'E-commerce', 'Representante', 'Marketplace'] as const),
      status: pick(rand, statuses),
      payment: pick(rand, ['Boleto', 'Pix', 'Cartão', 'Faturado 30d'] as const),
      region,
      state: pick(rand, regionStates[region]),
      issuedAt: daysAgo(Math.floor(i * 0.7), 8 + Math.floor(rand() * 9)),
      items,
      total: Math.round((items * (180 + rand() * 1400) + rand() * 900) * 100) / 100,
    }
  })
}

export const categories: Record<string, string[]> = {
  Ferragens: ['Parafusos', 'Dobradiças', 'Fechaduras'],
  Elétrica: ['Cabos', 'Disjuntores', 'Iluminação'],
  Hidráulica: ['Tubos', 'Conexões', 'Registros'],
  Ferramentas: ['Manuais', 'Elétricas', 'Medição'],
  Acabamento: ['Tintas', 'Revestimentos', 'Selantes'],
}

export const warehouses = ['CD Campinas', 'CD Curitiba', 'Loja Centro', 'CD Recife'] as const

function buildProducts(): Product[] {
  const rand = seeded(7)
  const names: Record<string, string[]> = {
    Parafusos: ['Parafuso sextavado 3/8"', 'Parafuso phillips 4x40', 'Parafuso auto-brocante 12mm'],
    Dobradiças: ['Dobradiça 3 1/2" inox', 'Dobradiça caneco 35mm'],
    Fechaduras: ['Fechadura externa cromada', 'Fechadura digital FX-200'],
    Cabos: ['Cabo flexível 2,5mm 100m', 'Cabo PP 3x1,5mm'],
    Disjuntores: ['Disjuntor bipolar 32A', 'Disjuntor DR 40A'],
    Iluminação: ['Painel LED 24W', 'Refletor LED 100W'],
    Tubos: ['Tubo PVC soldável 25mm', 'Tubo PEX 20mm'],
    Conexões: ['Joelho 90° 25mm', 'Tê soldável 32mm'],
    Registros: ['Registro de gaveta 3/4"', 'Registro de pressão 1/2"'],
    Manuais: ['Alicate universal 8"', 'Jogo de chaves combinadas'],
    Elétricas: ['Furadeira de impacto 650W', 'Esmerilhadeira 4 1/2"'],
    Medição: ['Trena 5m emborrachada', 'Nível a laser 15m'],
    Tintas: ['Tinta acrílica fosca 18L', 'Esmalte sintético 3,6L'],
    Revestimentos: ['Porcelanato 60x60 acetinado', 'Revestimento 32x57'],
    Selantes: ['Silicone acético 280g', 'Espuma expansiva 500ml'],
  }
  const list: Product[] = []
  let n = 0
  for (const [category, subs] of Object.entries(categories)) {
    for (const subcategory of subs) {
      for (const name of names[subcategory] ?? []) {
        for (const warehouse of warehouses.slice(0, 2 + Math.floor(rand() * 2))) {
          n++
          const minStock = 20 + Math.floor(rand() * 80)
          list.push({
            sku: `${category.slice(0, 3).toUpperCase()}-${(1000 + n).toString()}`,
            name,
            category,
            subcategory,
            warehouse,
            stock: Math.floor(rand() * 400),
            minStock,
            price: Math.round((8 + rand() * 900) * 100) / 100,
            status: rand() > 0.12 ? 'ativo' : 'inativo',
            updatedAt: daysAgo(Math.floor(rand() * 60)),
          })
        }
      }
    }
  }
  return list
}

function buildReceivables(): Receivable[] {
  const rand = seeded(99)
  return Array.from({ length: 84 }, (_, i) => {
    const offset = Math.floor(rand() * 90) - 45
    const due = new Date(REFERENCE_DATE)
    due.setDate(due.getDate() + offset)
    const paid = rand() > 0.55
    const status: Receivable['status'] = paid
      ? 'pago'
      : offset < 0
        ? rand() > 0.3
          ? 'vencido'
          : 'renegociado'
        : 'aberto'
    return {
      id: `CR-${(5520 + i).toString()}`,
      customer: pick(rand, customers),
      document: `NF ${(48210 + i * 3).toString()}/${1 + Math.floor(rand() * 3)}`,
      dueDate: due.toISOString(),
      amount: Math.round((400 + rand() * 28000) * 100) / 100,
      status,
      method: pick(rand, ['Boleto', 'Pix', 'Cartão', 'Transferência'] as const),
      costCenter: pick(rand, ['Comercial', 'Indústria', 'Varejo', 'Serviços']),
    }
  })
}

const allSubmodules = [
  'vendas.pedidos',
  'vendas.orcamentos',
  'vendas.clientes',
  'vendas.comissoes',
  'financeiro.contas-a-receber',
  'financeiro.contas-a-pagar',
  'financeiro.fluxo-de-caixa',
  'financeiro.conciliacao',
  'estoque.produtos',
  'estoque.movimentacoes',
  'estoque.inventario',
  'estoque.depositos',
  'compras.requisicoes',
  'compras.cotacoes',
  'compras.pedidos-de-compra',
  'compras.fornecedores',
  'fiscal.notas-fiscais',
  'fiscal.apuracao',
  'logistica.expedicao',
  'logistica.entregas',
  'logistica.transportadoras',
]

export const initialPeople: Person[] = [
  ['Mariana Couto', 'Diretoria', 'Administrador', 'ativo', allSubmodules],
  ['Ana Ribeiro', 'Comercial', 'Gestor', 'ativo', allSubmodules.filter((s) => s.startsWith('vendas') || s.startsWith('logistica'))],
  ['Bruno Tavares', 'Comercial', 'Operador', 'ativo', ['vendas.pedidos', 'vendas.orcamentos', 'vendas.clientes']],
  ['Carla Menezes', 'Comercial', 'Operador', 'ativo', ['vendas.pedidos', 'vendas.clientes']],
  ['Diego Assis', 'Comercial', 'Operador', 'inativo', ['vendas.pedidos']],
  ['Elisa Prado', 'Comercial', 'Operador', 'ativo', ['vendas.pedidos', 'vendas.orcamentos']],
  ['Fábio Lacerda', 'Financeiro', 'Gestor', 'ativo', allSubmodules.filter((s) => s.startsWith('financeiro') || s.startsWith('fiscal'))],
  ['Gabriela Nunes', 'Financeiro', 'Operador', 'ativo', ['financeiro.contas-a-receber', 'financeiro.contas-a-pagar']],
  ['Henrique Sales', 'Suprimentos', 'Gestor', 'ativo', allSubmodules.filter((s) => s.startsWith('compras') || s.startsWith('estoque'))],
  ['Isabela Rocha', 'Suprimentos', 'Operador', 'pendente', []],
  ['João Pedro Lima', 'Logística', 'Operador', 'ativo', ['logistica.expedicao', 'logistica.entregas', 'estoque.movimentacoes']],
  ['Karina Duarte', 'Controladoria', 'Consulta', 'ativo', ['financeiro.fluxo-de-caixa', 'fiscal.apuracao']],
  ['Lucas Fernandes', 'TI', 'Administrador', 'ativo', allSubmodules],
  ['Marcos Vieira', 'Logística', 'Operador', 'bloqueado', ['logistica.expedicao']],
  ['Natália Brito', 'Fiscal', 'Operador', 'ativo', ['fiscal.notas-fiscais', 'fiscal.apuracao']],
  ['Otávio Campos', 'Suprimentos', 'Consulta', 'inativo', ['estoque.produtos']],
].map(([name, department, role, status, access], i) => {
  const n = name as string
  const slug = n
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .split(' ')
  return {
    id: `p${(i + 1).toString().padStart(3, '0')}`,
    name: n,
    email: `${slug[0]}.${slug[slug.length - 1]}@lastro.com.br`,
    document: [312 + i * 7, (481 + i * 13) % 1000, (207 + i * 31) % 1000]
      .map((v) => v.toString().padStart(3, '0'))
      .join('.')
      .concat('-', ((10 + i * 3) % 100).toString().padStart(2, '0')),
    phone: `(11) 9${(8100 + i * 37).toString()}-${(2200 + i * 113).toString().slice(0, 4)}`,
    department: department as string,
    role: role as Person['role'],
    status: status as Person['status'],
    createdAt: daysAgo(40 + i * 23),
    lastAccess: status === 'pendente' ? null : daysAgo(i % 5, 9 + (i % 8)),
    access: access as string[],
  }
})

export const recentActivity: Activity[] = [
  { id: 'a1', who: 'Ana Ribeiro', action: 'aprovou o pedido', target: 'PV-10480', at: daysAgo(0, 11), kind: 'approve' },
  { id: 'a2', who: 'Fábio Lacerda', action: 'baixou o título', target: 'CR-5531', at: daysAgo(0, 10), kind: 'update' },
  { id: 'a3', who: 'Henrique Sales', action: 'cadastrou o produto', target: 'FER-1012', at: daysAgo(0, 9), kind: 'create' },
  { id: 'a4', who: 'Lucas Fernandes', action: 'alterou acessos de', target: 'Isabela Rocha', at: daysAgo(1, 17), kind: 'access' },
  { id: 'a5', who: 'Bruno Tavares', action: 'emitiu o pedido', target: 'PV-10476', at: daysAgo(1, 15), kind: 'create' },
  { id: 'a6', who: 'Gabriela Nunes', action: 'cancelou o título', target: 'CR-5507', at: daysAgo(1, 14), kind: 'delete' },
  { id: 'a7', who: 'Natália Brito', action: 'transmitiu a NF-e', target: '48.233', at: daysAgo(2, 16), kind: 'update' },
]

export const revenueSeries = [
  { month: 'Nov', faturado: 812, meta: 780 },
  { month: 'Dez', faturado: 968, meta: 900 },
  { month: 'Jan', faturado: 701, meta: 760 },
  { month: 'Fev', faturado: 744, meta: 760 },
  { month: 'Mar', faturado: 856, meta: 800 },
  { month: 'Abr', faturado: 832, meta: 820 },
  { month: 'Mai', faturado: 905, meta: 840 },
  { month: 'Jun', faturado: 878, meta: 860 },
  { month: 'Jul', faturado: 941, meta: 880 },
  { month: 'Ago', faturado: 1012, meta: 900 },
  { month: 'Set', faturado: 987, meta: 920 },
  { month: 'Out', faturado: 1064, meta: 940 },
]

export const cashflowSeries = Array.from({ length: 14 }, (_, i) => {
  const rand = seeded(300 + i)
  return {
    day: `${(i + 6).toString().padStart(2, '0')}/10`,
    entradas: Math.round(80 + rand() * 120),
    saidas: -Math.round(60 + rand() * 100),
  }
})

export const orders = buildOrders()
export const products = buildProducts()
export const receivables = buildReceivables()
