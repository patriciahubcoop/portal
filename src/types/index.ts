export interface Filter {
  agencia: string;
  mes: string;
  ano: string;
  tipoCartao: string;
  bandeira: string;
}

export interface KPIData {
  id: string;
  title: string;
  value: string | number;
  subtitle?: string;
  change?: number;
  changeType?: 'positive' | 'negative' | 'neutral';
  chartType?: 'sparkline' | 'donut' | 'bar' | 'none';
  chartData?: any[];
  icon?: string;
  detailPage?: string;
}

export interface CooperadoAtivo {
  id: string;
  nome: string;
  cpf: string;
  agencia: string;
  gerente: string;
  tipoCartao: string;
  status: string;
  limiteTotal: number;
  limiteUtilizado: number;
  dataAdesao: string;
}

export interface FaturaAberta {
  id: string;
  cooperado: string;
  agencia: string;
  gerente: string;
  valor: number;
  dataVencimento: string;
  status: string;
  diasAtraso: number;
  tipoCartao: string;
  percentualAtraso: number;
}

export interface Chargeback {
  id: string;
  cooperado: string;
  agencia: string;
  valor: number;
  data: string;
  motivo: string;
  status: string;
  numeroCartao: string;
  estabelecimento: string;
}

export interface TransacaoDetalhada {
  id: string;
  data: string;
  cooperado: string;
  valor: number;
  estabelecimento: string;
  categoria: string;
  cartao: string;
  status: string;
}

export type FilterState = {
  cooperativa: string;
  pa: string;
  dataInicio: string;
  dataFim: string;
  tipoProduto: string;
};

export type FaturaData = {
  cooperado: string;
  cpf?: string;
  conta: string;
  cooperativa?: string;
  pa?: string;
  referencia: string;
  vencimento: string;
  valorAberto?: string;
  valorTotal: string;
  valorOriginal?: string;
  multa?: string;
  mora?: string;
  jurosRotativo?: string;
  limiteDisponivel?: string;
  limiteTotal?: string;
  status: "aberta" | "vencida" | "paga" | "todos";
  statusColor?: string;
};
