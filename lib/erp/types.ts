export type IconKey =
  | 'vendas'
  | 'financeiro'
  | 'estoque'
  | 'compras'
  | 'fiscal'
  | 'producao'
  | 'crm'
  | 'logistica'

export type Submodule = {
  id: string
  slug: string
  name: string
  description: string
  active: boolean
}

export type ModuleGroup = 'operacao' | 'gestao'

export type ErpModule = {
  id: string
  slug: string
  name: string
  description: string
  icon: IconKey
  group: ModuleGroup
  active: boolean
  availability: 'disponivel' | 'implantacao'
  submodules: Submodule[]
}

export type PersonRole = 'Administrador' | 'Gestor' | 'Operador' | 'Consulta'
export type PersonStatus = 'ativo' | 'inativo' | 'pendente' | 'bloqueado'

export type Person = {
  id: string
  name: string
  email: string
  document: string
  phone: string
  department: string
  role: PersonRole
  status: PersonStatus
  createdAt: string
  lastAccess: string | null
  access: string[]
}

export type OrderStatus =
  | 'rascunho'
  | 'aprovado'
  | 'faturado'
  | 'enviado'
  | 'entregue'
  | 'cancelado'

export type Order = {
  id: string
  customer: string
  seller: string
  channel: 'Loja física' | 'E-commerce' | 'Representante' | 'Marketplace'
  status: OrderStatus
  payment: 'Boleto' | 'Pix' | 'Cartão' | 'Faturado 30d'
  region: 'Sul' | 'Sudeste' | 'Centro-Oeste' | 'Nordeste' | 'Norte'
  state: string
  issuedAt: string
  items: number
  total: number
  notes?: string
}

export type Product = {
  sku: string
  name: string
  category: string
  subcategory: string
  warehouse: string
  stock: number
  minStock: number
  price: number
  status: 'ativo' | 'inativo'
  updatedAt: string
}

export type Receivable = {
  id: string
  customer: string
  document: string
  dueDate: string
  amount: number
  status: 'aberto' | 'pago' | 'vencido' | 'renegociado'
  method: 'Boleto' | 'Pix' | 'Cartão' | 'Transferência'
  costCenter: string
}

export type Activity = {
  id: string
  who: string
  action: string
  target: string
  at: string
  kind: 'create' | 'update' | 'delete' | 'access' | 'approve'
}
