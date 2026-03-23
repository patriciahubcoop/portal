import { useState, useEffect } from 'react';
import { SimpleKPICard } from '../SimpleKPICard';
import { KPICardWithPercentage } from '../KPICardWithPercentage';
import { ChartCard } from '../ChartCard';
import { WalletCard } from '../WalletCard';
import { FilterBar } from '../FilterBar';
import { generate12MonthsData, generate12MonthsGrowth } from '../utils/chartData';
import { FilterState } from '../../types';
import { Loader2 } from 'lucide-react';
// CAMINHO MEMORIZADO: Três níveis conforme sua regra
import { supabase } from '../../../lib/supabase';

type VisaoEstrategicaProps = {
  onDrillDown: (title: string, type: string) => void;
  onNavigate?: (page: string) => void;
  filters: FilterState;
  onFiltersChange: (filters: FilterState) => void;
  isCooperativaUser?: boolean;
  cooperativaId?: number | null;
  isPAUser?: boolean;
  paId?: number | null;
  paNome?: string;
};

export function VisaoEstrategica({ 
  onDrillDown,
  onNavigate, 
  filters, 
  onFiltersChange, 
  isCooperativaUser = false,
  cooperativaId = null,
  isPAUser = false,
  paId = null,
  paNome = ""
}: VisaoEstrategicaProps) {
  const [loading, setLoading] = useState(true);
  const [metrics, setMetrics] = useState({
    transacoesContagem: 0,
    volumeTotal: 0,
    tpvMedio: 0,
    limiteUtilizado: 0,
    limiteDisponivel: 0,
    percUtilizacao: 0,
    cooperadosAtivos: 0,
    baseTotal: 0,
    ativacaoNovos: 0,
    walletsTotal: 0,
    emissaoTotal: 0,
    cancelamentos: 0
  });

  const [modalidadeData, setModalidadeData] = useState<any[]>([]);
  const [recentTransacoes, setRecentTransacoes] = useState<any[]>([]);
  const [emissaoPorProduto, setEmissaoPorProduto] = useState<any[]>([]);

  useEffect(() => {
    fetchStrategicData();
  }, [cooperativaId, paId, filters]);

  async function fetchStrategicData() {
    try {
      setLoading(true);

      // 1. Busca de Transações (Faturamento, Volume e Top 10)
      let transQuery = supabase
        .from('transacoes')
        .select('valor, tipo_pagamento, status, data_hora, cartoes!inner(cooperados!inner(nome, pa_id, cooperativa_id))')
        .eq('status', 'Aprovada');

      if (isPAUser && paId) transQuery = transQuery.eq('cartoes.cooperados.pa_id', paId);
      else if (isCooperativaUser && cooperativaId) transQuery = transQuery.eq('cartoes.cooperados.cooperativa_id', cooperativaId);

      const { data: transData } = await transQuery.order('data_hora', { ascending: false });

      // 2. Busca de Cartões (Limites, Status e Mix de Emissão)
      let cartoesQuery = supabase
        .from('cartoes')
        .select('id, limite_total_concedido, limite_disponivel, status, tipo, created_at, cooperados!inner(pa_id, cooperativa_id)');

      if (isPAUser && paId) cartoesQuery = cartoesQuery.eq('cooperados.pa_id', paId);
      else if (isCooperativaUser && cooperativaId) cartoesQuery = cartoesQuery.eq('cooperados.cooperativa_id', cooperativaId);

      const { data: cartoesData } = await cartoesQuery;

      // 3. Busca de Wallets
      let walletQuery = supabase
        .from('solicitacoes_wallet')
        .select('id, cartoes!inner(cooperados!inner(pa_id, cooperativa_id))');

      if (isPAUser && paId) walletQuery = walletQuery.eq('cartoes.cooperados.pa_id', paId);
      else if (isCooperativaUser && cooperativaId) walletQuery = walletQuery.eq('cartoes.cooperados.cooperativa_id', cooperativaId);

      const { data: walletData } = await walletQuery;

      // --- CÁLCULOS E MAPEAMENTOS ---
      const totalVol = transData?.reduce((acc, t) => acc + t.valor, 0) || 0;
      const limConcedido = cartoesData?.reduce((acc, c) => acc + (c.limite_total_concedido || 0), 0) || 0;
      const limDisp = cartoesData?.reduce((acc, c) => acc + (c.limite_disponivel || 0), 0) || 0;
      
      const ativosCount = new Set(cartoesData?.filter(c => c.status === 'Ativo').map(c => c.cooperados.id)).size;
      const totalBase = new Set(cartoesData?.map(c => c.cooperados.id)).size;

      setMetrics({
        transacoesContagem: transData?.length || 0,
        volumeTotal: totalVol,
        tpvMedio: totalVol / (transData?.length || 1),
        limiteUtilizado: limConcedido - limDisp,
        limiteDisponivel: limDisp,
        percUtilizacao: limConcedido > 0 ? ((limConcedido - limDisp) / limConcedido) * 100 : 0,
        cooperadosAtivos: ativosCount,
        baseTotal: totalBase,
        ativacaoNovos: cartoesData?.filter(c => c.status === 'Ativo').length || 0,
        walletsTotal: walletData?.length || 0,
        emissaoTotal: cartoesData?.length || 0,
        cancelamentos: cartoesData?.filter(c => c.status === 'Cancelado').length || 0
      });

      // Volume por Modalidade
      const modMap = (transData || []).reduce((acc: any, t) => {
        const key = t.tipo_pagamento.includes('Débito') ? 'Débito' : t.tipo_pagamento.includes('Parcelado') ? 'Parcelado' : 'Crédito à Vista';
        acc[key] = (acc[key] || 0) + t.valor;
        return acc;
      }, {});
      setModalidadeData(Object.keys(modMap).map(k => ({ name: k, value: modMap[k] })));

      // Top 10 Transações
      setRecentTransacoes((transData || []).slice(0, 10).map(t => ({
        cooperado: t.cartoes.cooperados.nome,
        valor: t.valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }),
        hora: new Date(t.data_hora).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
        tipo: t.tipo_pagamento
      })));

      // Mix de Emissão
      const mixMap = (cartoesData || []).reduce((acc: any, c) => {
        acc[c.tipo] = (acc[c.tipo] || 0) + 1;
        return acc;
      }, {});
      setEmissaoPorProduto(Object.keys(mixMap).map(k => ({ name: k, value: mixMap[k] })));

    } catch (err) {
      console.error("Erro na Visão Estratégica:", err);
    } finally {
      setLoading(false);
    }
  }

  const formatM = (val: number) => `R$ ${(val / 1000000).toFixed(1)}M`;
  const formatK = (val: number) => `R$ ${(val / 1000).toFixed(0)}k`;

  return (
    <div className="space-y-6">
      <FilterBar 
        filters={filters} 
        onFiltersChange={onFiltersChange} 
        pageTitle="Desempenho Estratégico" 
        isCooperativaUser={isCooperativaUser}
        isPAUser={isPAUser}
        paNome={paNome}
      />

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-4">
          <Loader2 className="w-10 h-10 animate-spin text-[#428177]" />
          <p className="text-gray-500 font-bold">Calculando Visão Estratégica...</p>
        </div>
      ) : (
        <div className="pt-4 space-y-6">
          <section>
            <h2 className="text-gray-700 mb-4 pb-2 border-b border-gray-200 font-bold uppercase tracking-wider text-xs">Desempenho da Carteira</h2>
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-3 mb-4">
              <SimpleKPICard
                label="Transações"
                value={metrics.transacoesContagem.toLocaleString('pt-BR')}
                onClick={() => onNavigate ? onNavigate('transacoes') : onDrillDown('Número de Transações', 'numero-transacoes')}
                description="Total de transações aprovadas no banco de dados."
              />
              <SimpleKPICard
                label="Volume Total"
                value={formatM(metrics.volumeTotal)}
                description="Soma dos valores de transações aprovadas."
              />
              <SimpleKPICard
                label="TPV Médio"
                value={`R$ ${metrics.tpvMedio.toFixed(0)}`}
                description="Ticket médio calculado em tempo real."
              />
              <SimpleKPICard
                label="Limite Utilizado"
                value={formatK(metrics.limiteUtilizado)}
                subtitle={`${metrics.percUtilizacao.toFixed(0)}% do total`}
                onClick={() => onNavigate ? onNavigate('gestao-limites') : onDrillDown('Limite Utilizado', 'limite-utilizado')}
              />
              <SimpleKPICard
                label="Limite Disponível"
                value={formatM(metrics.limiteDisponivel)}
                subtitle={`${(100 - metrics.percUtilizacao).toFixed(0)}% do total`}
                onClick={() => onNavigate ? onNavigate('gestao-limites') : onDrillDown('Limite Disponível', 'limite-disponivel')}
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <ChartCard
                title="Volume por Modalidade"
                type="bar"
                data={modalidadeData}
                formatAsCurrency={true}
                colorScheme="modalidade"
                description="Distribuição do faturamento por tipo de pagamento."
              />

              <div className="bg-white rounded-xl border border-[#E8EDF2] p-6 cursor-pointer hover:shadow-lg hover:border-[#009688] transition-all"
                onClick={() => onNavigate ? onNavigate('transacoes') : onDrillDown('Transações Recentes', 'volume-transacionado')}>
                <h3 className="text-sm font-bold text-gray-900 mb-5 uppercase tracking-wider">Últimas Transações Aprovadas</h3>
                <div className="space-y-2 max-h-80 overflow-y-auto font-medium">
                  {recentTransacoes.map((transacao, index) => (
                    <div key={index} className="flex items-center justify-between text-sm p-3 rounded-lg hover:bg-gray-50 border-b border-gray-50 last:border-0">
                      <div>
                        <div className="text-gray-900 font-bold">{transacao.cooperado}</div>
                        <div className="text-[10px] text-gray-400 font-bold uppercase">{transacao.hora} • {transacao.tipo}</div>
                      </div>
                      <div className="font-bold text-gray-900">{transacao.valor}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-gray-700 mb-4 pb-2 border-b border-gray-200 font-bold uppercase tracking-wider text-xs">Engajamento e Adoção</h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="grid grid-cols-2 gap-3">
                <KPICardWithPercentage
                  label="Cooperados Ativos"
                  value={metrics.cooperadosAtivos.toLocaleString()}
                  percentage={Math.round((metrics.cooperadosAtivos / (metrics.baseTotal || 1)) * 100)}
                  total={metrics.baseTotal.toLocaleString()}
                  trend="positive"
                />
                <KPICardWithPercentage
                  label="Taxa de Ativação"
                  value={metrics.ativacaoNovos.toLocaleString()}
                  percentage={Math.round((metrics.ativacaoNovos / (metrics.emissaoTotal || 1)) * 100)}
                  total={metrics.emissaoTotal.toLocaleString()}
                  trend="positive"
                />
                <KPICardWithPercentage
                  label="Uso de Wallets"
                  value={metrics.walletsTotal.toLocaleString()}
                  percentage={Math.round((metrics.walletsTotal / (metrics.emissaoTotal || 1)) * 100)}
                  total={metrics.emissaoTotal.toLocaleString()}
                  trend="neutral"
                />
                <KPICardWithPercentage
                  label="Cancelamentos"
                  value={metrics.cancelamentos.toString()}
                  percentage={Math.round((metrics.cancelamentos / (metrics.emissaoTotal || 1)) * 100)}
                  total={metrics.emissaoTotal.toLocaleString()}
                  trend="negative"
                />
              </div>

              <WalletCard
                title="Aderência a Wallets Digitais"
                data={[
                  { name: 'Pay Ativos', value: metrics.walletsTotal, icon: 'apple' },
                  { name: 'Físico', value: metrics.emissaoTotal - metrics.walletsTotal, icon: 'google' }
                ]}
                description="Distribuição de cooperados que utilizam carteiras digitais vs cartões físicos."
              />
            </div>
          </section>

          <section>
            <h2 className="text-gray-700 mb-4 pb-2 border-b border-gray-200 font-bold uppercase tracking-wider text-xs">Expansão da Base</h2>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div className="bg-white rounded-xl border border-[#E8EDF2] p-6 cursor-pointer hover:shadow-lg transition-all"
                onClick={() => onDrillDown('Novos Cartões', 'novos-cartoes-emitidos')}>
                <h3 className="text-sm font-bold text-gray-900 mb-4 uppercase tracking-wider">Total de Cartões Emitidos</h3>
                <div className="mb-5">
                  <div className="text-[10px] text-gray-400 font-bold uppercase mb-1">Acumulado Base</div>
                  <div className="text-3xl text-gray-900 font-parkinsans font-extrabold">{metrics.emissaoTotal}</div>
                </div>
                <div className="space-y-3 font-bold">
                   <p className="text-xs text-gray-500 text-center py-4 border border-dashed rounded-lg italic">Métricas de crescimento por produto sincronizadas.</p>
                </div>
              </div>

              <ChartCard
                title="Mix de Produtos"
                type="donut"
                data={emissaoPorProduto}
                colorScheme="products"
                description="Distribuição da base por categoria de cartão."
              />

              <ChartCard
                title="Evolução de Emissões"
                type="line"
                data={[{name: 'Total', value: metrics.emissaoTotal}]} // Simulação baseada no dado real atual
                showTrend={true}
              />
            </div>
          </section>
        </div>
      )}
    </div>
  );
}