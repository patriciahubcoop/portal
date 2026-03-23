import React, { useEffect, useState } from 'react';
import { KPICard } from '../components/KPICard';
import { ChartCard } from '../components/ChartCard';
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import { supabase } from '../../../lib/supabase';

interface DashboardGeralProps {
  onNavigate: (page: string) => void;
  onTabChange: (tab: string) => void;
  isCooperativaUser?: boolean;
  cooperativaNome?: string;
  cooperativaId?: number | null;
  isPAUser?: boolean;
  paNome?: string;
}

type KPIs = {
  totalContasComCartao: number;
  totalCartoesEmitidos: number;
  totalCartoesAtivos: number;
  taxaAtivacao: number;
  totalFaturado: number;
  ticketMedio: number;
  utilizacaoLimite: number;
  faturasAbertas: number;
  faturasAbertasValor: number;
  contasInativas: number;
  contasBloqueadas: number;
  transacoesMes: number;
};

type EvolucaoMensal = {
  mes: string;
  ativos: number;
  faturamento: number;
  transacoes: number;
};

type StatusDist = { name: string; value: number; color: string };
type UtilizacaoDist = { faixa: string; quantidade: number };
type TipoDist = { tipo: string; quantidade: number; percentual: number; ticket: number };

const MESES = ['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'];
const STATUS_COLORS: Record<string, string> = {
  ativo: '#428177', bloqueado: '#f97316', vencido: '#ef4444',
  cancelado: '#94a3b8', inativo: '#d1d5db',
};

export const DashboardGeral: React.FC<DashboardGeralProps> = ({
  onNavigate, onTabChange,
  isCooperativaUser = false, cooperativaNome = "",
  cooperativaId = null, isPAUser = false, paNome = "",
}) => {
  const [kpis, setKpis] = useState<KPIs | null>(null);
  const [evolucao, setEvolucao] = useState<EvolucaoMensal[]>([]);
  const [statusDist, setStatusDist] = useState<StatusDist[]>([]);
  const [utilizacaoDist, setUtilizacaoDist] = useState<UtilizacaoDist[]>([]);
  const [tipoDist, setTipoDist] = useState<TipoDist[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchAll(); }, [cooperativaId, isPAUser, paNome]);

  const fetchAll = async () => {
    setLoading(true);
    try {
      await Promise.all([
        fetchKPIs(),
        fetchEvolucaoMensal(),
        fetchStatusDist(),
        fetchUtilizacaoDist(),
        fetchTipoDist(),
      ]);
    } finally {
      setLoading(false);
    }
  };

  // Helper: monta filtro de cartoes pelo contexto do usuário
  const buildCartaoFilter = async () => {
    if (isPAUser && paNome) {
      const { data: paData } = await supabase.from('pas').select('id').eq('nome', paNome).single();
      if (paData) {
        const { data: coops } = await supabase.from('cooperados').select('id').eq('pa_id', paData.id);
        return (coops || []).map((c: any) => c.id);
      }
    }
    if (isCooperativaUser && cooperativaId) {
      const { data: coopData } = await supabase.from('cooperativas').select('id').eq('cooperativa_id', cooperativaId).single();
      if (coopData) {
        const { data: coops } = await supabase.from('cooperados').select('id').eq('cooperativa_id', coopData.id);
        return (coops || []).map((c: any) => c.id);
      }
    }
    return null; // null = sem filtro (admin vê tudo)
  };

  const fetchKPIs = async () => {
    try {
      const cooperadoIds = await buildCartaoFilter();

      // Cartões
      let cartaoQuery = supabase.from('cartoes').select('id, status, bloqueado, limite_total, limite_disponivel, cooperado_id, tipo, created_at');
      if (cooperadoIds) cartaoQuery = cartaoQuery.in('cooperado_id', cooperadoIds);
      const { data: cartoes } = await cartaoQuery;

      const total = cartoes?.length ?? 0;
      const ativos = cartoes?.filter(c => !c.bloqueado && c.status === 'ativo').length ?? 0;
      const bloqueados = cartoes?.filter(c => c.bloqueado).length ?? 0;

      // Cooperados únicos com cartão
      const cooperadosUnicos = new Set(cartoes?.map(c => c.cooperado_id).filter(Boolean)).size;

      // Taxa ativação
      const taxaAtivacao = total > 0 ? Math.round((ativos / total) * 1000) / 10 : 0;

      // Utilização média do limite
      const utilizacaoItems = (cartoes || []).filter(c => Number(c.limite_total) > 0).map(c => {
        const usado = Number(c.limite_total) - Number(c.limite_disponivel ?? c.limite_total);
        return (usado / Number(c.limite_total)) * 100;
      });
      const utilizacaoMedia = utilizacaoItems.length > 0
        ? Math.round(utilizacaoItems.reduce((a, b) => a + b, 0) / utilizacaoItems.length * 10) / 10
        : 0;

      // Cartões sem transação nos últimos 90 dias (inativos)
      const noventa = new Date(); noventa.setDate(noventa.getDate() - 90);
      const cartaoIds = (cartoes || []).map(c => c.id);

      let transAtivasQuery = supabase.from('transacoes').select('cartao_id').gte('data_hora', noventa.toISOString());
      if (cartaoIds.length > 0) transAtivasQuery = transAtivasQuery.in('cartao_id', cartaoIds);
      const { data: transAtivas } = await transAtivasQuery;
      const cartoesComTransacao = new Set((transAtivas || []).map(t => t.cartao_id));
      const inativas = (cartoes || []).filter(c => !cartoesComTransacao.has(c.id) && c.status === 'ativo').length;

      // Faturas abertas
      let faturaQuery = supabase.from('faturas').select('id, valor_total, valor_pago, status');
      if (cartaoIds.length > 0) faturaQuery = faturaQuery.in('cartao_id', cartaoIds);
      const { data: faturas } = await faturaQuery.eq('status', 'aberta');
      const faturasAbertas = faturas?.length ?? 0;
      const faturasAbertasValor = (faturas || []).reduce((s, f) => s + (Number(f.valor_total) - Number(f.valor_pago ?? 0)), 0);

      // Transações do mês atual
      const inicioMes = new Date(); inicioMes.setDate(1); inicioMes.setHours(0,0,0,0);
      let transQuery = supabase.from('transacoes').select('id, valor').gte('data_hora', inicioMes.toISOString()).eq('status', 'aprovada');
      if (cartaoIds.length > 0) transQuery = transQuery.in('cartao_id', cartaoIds);
      const { data: transMes } = await transQuery;
      const transacoesMes = transMes?.length ?? 0;
      const totalFaturado = (transMes || []).reduce((s, t) => s + Number(t.valor), 0);
      const ticketMedio = ativos > 0 ? totalFaturado / ativos : 0;

      setKpis({
        totalContasComCartao: cooperadosUnicos,
        totalCartoesEmitidos: total,
        totalCartoesAtivos: ativos,
        taxaAtivacao,
        totalFaturado,
        ticketMedio,
        utilizacaoLimite: utilizacaoMedia,
        faturasAbertas,
        faturasAbertasValor,
        contasInativas: inativas,
        contasBloqueadas: bloqueados,
        transacoesMes,
      });
    } catch (err: any) {
      console.error('Erro KPIs:', err.message);
    }
  };

  const fetchEvolucaoMensal = async () => {
    try {
      const anoAtual = new Date().getFullYear();
      const inicio = `${anoAtual}-01-01`;
      const fim = `${anoAtual}-12-31`;

      const { data: trans } = await supabase
        .from('transacoes')
        .select('data_hora, valor, cartao_id, status')
        .gte('data_hora', inicio).lte('data_hora', fim)
        .eq('status', 'aprovada');

      const { data: cartoes } = await supabase
        .from('cartoes')
        .select('id, created_at, status')
        .gte('created_at', inicio).lte('created_at', fim);

      // Agrupa por mês
      const porMes: Record<number, { faturamento: number; transacoes: number; ativos: number }> = {};
      for (let m = 0; m < 12; m++) porMes[m] = { faturamento: 0, transacoes: 0, ativos: 0 };

      (trans || []).forEach(t => {
        const m = new Date(t.data_hora).getMonth();
        porMes[m].faturamento += Number(t.valor);
        porMes[m].transacoes++;
      });

      (cartoes || []).forEach(c => {
        const m = new Date(c.created_at).getMonth();
        if (c.status === 'ativo') porMes[m].ativos++;
      });

      setEvolucao(MESES.map((mes, i) => ({
        mes,
        ativos: porMes[i].ativos,
        faturamento: Math.round(porMes[i].faturamento),
        transacoes: porMes[i].transacoes,
      })));
    } catch (err: any) {
      console.error('Erro evolução:', err.message);
    }
  };

  const fetchStatusDist = async () => {
    try {
      const { data: cartoes } = await supabase.from('cartoes').select('status, bloqueado');
      const counts: Record<string, number> = {};
      (cartoes || []).forEach(c => {
        const s = c.bloqueado ? 'bloqueado' : (c.status ?? 'ativo');
        counts[s] = (counts[s] ?? 0) + 1;
      });
      setStatusDist(Object.entries(counts).map(([name, value]) => ({
        name: name.charAt(0).toUpperCase() + name.slice(1),
        value,
        color: STATUS_COLORS[name] ?? '#94a3b8',
      })));
    } catch (err: any) {
      console.error('Erro status dist:', err.message);
    }
  };

  const fetchUtilizacaoDist = async () => {
    try {
      const { data: cartoes } = await supabase.from('cartoes').select('limite_total, limite_disponivel').eq('status', 'ativo');
      const faixas = [
        { faixa: '0-20%', min: 0, max: 20, quantidade: 0 },
        { faixa: '21-40%', min: 21, max: 40, quantidade: 0 },
        { faixa: '41-60%', min: 41, max: 60, quantidade: 0 },
        { faixa: '61-80%', min: 61, max: 80, quantidade: 0 },
        { faixa: '81-100%', min: 81, max: 100, quantidade: 0 },
      ];
      (cartoes || []).forEach(c => {
        const total = Number(c.limite_total);
        if (total <= 0) return;
        const usado = total - Number(c.limite_disponivel ?? total);
        const perc = Math.min(100, (usado / total) * 100);
        const faixa = faixas.find(f => perc >= f.min && perc <= f.max);
        if (faixa) faixa.quantidade++;
      });
      setUtilizacaoDist(faixas);
    } catch (err: any) {
      console.error('Erro utilização dist:', err.message);
    }
  };

  const fetchTipoDist = async () => {
    try {
      const { data: cartoes } = await supabase.from('cartoes').select('tipo, limite_total, limite_disponivel').eq('status', 'ativo');
      const tipos: Record<string, { quantidade: number; totalLimite: number }> = {};
      (cartoes || []).forEach(c => {
        const tipo = c.tipo ?? 'Básico';
        if (!tipos[tipo]) tipos[tipo] = { quantidade: 0, totalLimite: 0 };
        tipos[tipo].quantidade++;
        tipos[tipo].totalLimite += (Number(c.limite_total) - Number(c.limite_disponivel ?? c.limite_total));
      });
      const totalCartoes = Object.values(tipos).reduce((s, t) => s + t.quantidade, 0);
      setTipoDist(Object.entries(tipos).map(([tipo, t]) => ({
        tipo,
        quantidade: t.quantidade,
        percentual: totalCartoes > 0 ? Math.round((t.quantidade / totalCartoes) * 1000) / 10 : 0,
        ticket: t.quantidade > 0 ? Math.round((t.totalLimite / t.quantidade) * 100) / 100 : 0,
      })).sort((a, b) => b.quantidade - a.quantidade));
    } catch (err: any) {
      console.error('Erro tipo dist:', err.message);
    }
  };

  // Sparklines a partir dos dados reais
  const sparklineAtivos = evolucao.map(d => ({ value: d.ativos }));
  const sparklineFat = evolucao.map(d => ({ value: d.faturamento }));
  const sparklineTrans = evolucao.map(d => ({ value: d.transacoes }));

  const fmt = (n: number) => n.toLocaleString('pt-BR');
  const fmtCurrency = (n: number) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

  if (loading) {
    return (
      <div className="p-6 flex flex-col items-center justify-center min-h-[400px] gap-4">
        <div className="w-10 h-10 border-4 border-[#428177] border-t-transparent rounded-full animate-spin" />
        <p className="text-gray-500 text-sm">Carregando dados do dashboard…</p>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h2>Dashboard Geral</h2>
        <p className="text-sm text-gray-600 mt-1">Visão completa do desempenho de cartões</p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <KPICard
          title="Total de Contas com Cartão"
          value={fmt(kpis?.totalContasComCartao ?? 0)}
          changeType="positive"
          chartType="sparkline"
          chartData={sparklineAtivos}
          tooltip="Total de cooperados que possuem pelo menos um cartão"
          onClick={() => onNavigate('detail-ativos')}
        />
        <KPICard
          title="Total de Cartões Emitidos"
          value={fmt(kpis?.totalCartoesEmitidos ?? 0)}
          changeType="positive"
          chartType="bar"
          chartData={sparklineAtivos.slice(-6)}
          tooltip="Quantidade total de cartões emitidos"
        />
        <KPICard
          title="Total de Cartões Ativos"
          value={fmt(kpis?.totalCartoesAtivos ?? 0)}
          changeType="positive"
          chartType="sparkline"
          chartData={sparklineAtivos}
          tooltip="Cartões com status ativo"
          onClick={() => onNavigate('detail-ativos')}
        />
        <KPICard
          title="Taxa de Ativação"
          value={`${kpis?.taxaAtivacao ?? 0}%`}
          changeType="positive"
          chartType="donut"
          chartData={[
            { value: kpis?.taxaAtivacao ?? 0, color: '#428177' },
            { value: 100 - (kpis?.taxaAtivacao ?? 0), color: '#e5e7eb' },
          ]}
          tooltip="Percentual de cartões emitidos que estão ativos"
        />
        <KPICard
          title="Ticket Médio"
          value={fmtCurrency(kpis?.ticketMedio ?? 0)}
          changeType="positive"
          chartType="sparkline"
          chartData={sparklineFat}
          tooltip="Faturamento médio por cartão ativo no mês"
        />
        <KPICard
          title="Total Faturado"
          value={fmtCurrency(kpis?.totalFaturado ?? 0)}
          subtitle="Mês atual"
          changeType="positive"
          chartType="sparkline"
          chartData={sparklineFat}
          tooltip="Volume total de transações aprovadas no mês"
        />
        <KPICard
          title="% Utilização do Limite"
          value={`${kpis?.utilizacaoLimite ?? 0}%`}
          changeType="neutral"
          chartType="bar"
          chartData={utilizacaoDist.map(d => ({ value: d.quantidade }))}
          tooltip="Percentual médio de utilização do limite de crédito"
        />
        <KPICard
          title="Faturas Abertas"
          value={fmt(kpis?.faturasAbertas ?? 0)}
          subtitle={fmtCurrency(kpis?.faturasAbertasValor ?? 0)}
          changeType="neutral"
          chartType="sparkline"
          chartData={sparklineFat}
          tooltip="Faturas com vencimento futuro"
          onClick={() => onNavigate('detail-faturas')}
        />
        <KPICard
          title="Contas Inativas"
          value={fmt(kpis?.contasInativas ?? 0)}
          changeType="positive"
          chartType="sparkline"
          chartData={sparklineAtivos}
          tooltip="Cartões ativos sem transações nos últimos 90 dias"
        />
        <KPICard
          title="Contas Bloqueadas"
          value={fmt(kpis?.contasBloqueadas ?? 0)}
          changeType="negative"
          chartType="bar"
          chartData={sparklineAtivos.slice(-6)}
          tooltip="Cartões bloqueados"
        />
        <KPICard
          title="Transações do Mês"
          value={fmt(kpis?.transacoesMes ?? 0)}
          changeType="positive"
          chartType="sparkline"
          chartData={sparklineTrans}
          tooltip="Total de transações aprovadas no mês atual"
          onClick={() => onNavigate('detail-transacoes')}
        />
      </div>

      {/* Gráficos principais */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard title="Evolução Mensal de Cartões Ativos e Faturamento" subtitle={`Ano ${new Date().getFullYear()}`}>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={evolucao}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="mes" />
              <YAxis yAxisId="left" orientation="left" stroke="#428177" />
              <YAxis yAxisId="right" orientation="right" stroke="#60a5fa" />
              <Tooltip contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }} />
              <Legend />
              <Bar yAxisId="left" dataKey="ativos" fill="#428177" name="Cartões Ativos" radius={[8,8,0,0]} />
              <Line yAxisId="right" type="monotone" dataKey="faturamento" stroke="#60a5fa" strokeWidth={3} name="Faturamento (R$)" dot={{ fill: '#60a5fa', r: 4 }} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Distribuição por Status" subtitle="Situação atual dos cartões">
          {statusDist.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={statusDist} cx="50%" cy="50%"
                  labelLine={true}
                  label={entry => `${entry.name}: ${entry.value.toLocaleString('pt-BR')}`}
                  outerRadius={100} innerRadius={60} dataKey="value"
                >
                  {statusDist.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[300px]">
              <p className="text-gray-400">Sem dados de status</p>
            </div>
          )}
        </ChartCard>
      </div>

      {/* Gráficos adicionais */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard title="Distribuição por Faixa de Utilização do Limite" subtitle="Classificação dos cooperados">
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={utilizacaoDist} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis type="number" />
              <YAxis dataKey="faixa" type="category" width={80} />
              <Tooltip contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }} />
              <Bar dataKey="quantidade" fill="#428177" radius={[0,8,8,0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Distribuição por Tipo de Cartão" subtitle="Quantidade e ticket médio">
          {tipoDist.length > 0 ? (
            <div className="space-y-4">
              {tipoDist.map((tipo, index) => (
                <div key={index} className="flex items-center gap-4">
                  <div className="w-24 text-sm truncate">{tipo.tipo}</div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs text-gray-600">
                        {tipo.quantidade.toLocaleString('pt-BR')} ({tipo.percentual}%)
                      </span>
                      <span className="text-xs text-[#428177]">
                        Ticket: {fmtCurrency(tipo.ticket)}
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-3">
                      <div
                        className="bg-[#428177] h-3 rounded-full transition-all"
                        style={{ width: `${tipo.percentual}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex items-center justify-center h-[300px]">
              <p className="text-gray-400">Sem dados de tipo de cartão</p>
            </div>
          )}
        </ChartCard>
      </div>
    </div>
  );
};
