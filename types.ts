
export enum UserRole {
  ADMIN = 'admin',
  AFFILIATE = 'afiliado',
  CLIENT = 'cliente'
}

export interface UserProfile {
  uid: string;
  nome: string;
  email: string;
  tipo: UserRole;
  status: 'ativo' | 'inativo';
  criadoEm: any;
}

export interface Product {
  id: string;
  nome: string;
  descricao: string;
  preco: number;
  estoque: number;
  tamanhos: string[];
  cores: string[];
  imagens: string[];
  ativo: boolean;
  criadoEm: any;
  categoria: string;
}

export interface OrderItem {
  productId: string;
  nome: string;
  preco: number;
  quantidade: number;
  tamanho: string;
  cor: string;
}

export interface Order {
  id: string;
  userId: string;
  produtos: OrderItem[];
  valorTotal: number;
  statusPagamento: 'pendente' | 'pago' | 'falhado';
  statusPedido: 'processando' | 'enviado' | 'entregue' | 'cancelado';
  afiliadoId?: string;
  criadoEm: any;
}

export interface Affiliate {
  userId: string;
  codigoReferencia: string;
  percentualComissao: number;
  saldo: number;
  totalVendas: number;
  totalCliques: number;
}

export interface Commission {
  id: string;
  orderId: string;
  afiliadoId: string;
  valor: number;
  status: 'pendente' | 'pago';
  criadoEm: any;
}

export interface Category {
  id: string;
  nome: string;
  ativa: boolean;
}
