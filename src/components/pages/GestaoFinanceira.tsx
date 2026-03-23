import { useState, useEffect } from 'react';
import { SimpleKPICard } from '../SimpleKPICard';
import { ChartCard } from '../ChartCard';
import { FilterBar } from '../FilterBar';
import { FilterState } from '../../types';
import { Loader2 } from 'lucide-react';
// CAMINHO MEMORIZADO: Três níveis conforme sua instrução
import { supabase } from '../../../lib/supabase';

type GestaoFinanceiraProps = {
  onDrillDown: (title: string, type: string) => void;
  filters: FilterState;
  onFiltersChange: (filters: FilterState) => void;
  isCooperativaUser?: boolean;
  cooperativaId?: number | null;
  isPAUser?: boolean;
  paId?: number | null;
  paNome?: string;
  usuarioLogadoNome?: string;
};

export function GestaoFinanceira({ 
  onDrillDown, 
  filters, 
  onFiltersChange, 
  isCooperativaUser = false,
  cooperativaId = null,
  isPAUser = false,
  paId = null,
  paNome = ""
}: GestaoFinanceiraProps) {
  const [loading, setLoading] = useState(true);
  const [metrics, setMetrics] = useState({
    limiteConcedido: 0,
    limiteUtilizado: 0,
    limiteDisponivel: 0,
    taxaUtilizacao: 0,
    ticketMedio: 0,
    totalGarantias: 0,
    garantiaMedia: 0,
    percGarantido: 0
  });

  const [distribuicaoLimites, setDistribuicaoLimites] = useState<any[]>([]);
  const [ticketPorModalidade, setTicketPorModalidade] = useState<any[]>([]);
  const [topCooperados, setTopCooperados] = useState<any[]>([]);
  const [gastosPorCategoria, setGastosPorCategoria] = useState<any[]>([]);
  const [concentracaoHorario, setConcentracaoHorario] = useState<any[]>([]);

  useEffect(() => {
    fetchFinanceData();
  }, [cooperativaId, paId, filters]);

  async function fetchFinanceData() {
    try {
      setLoading(true);

      // 1. Busca de Cartões para Gestão de Limites
      let cartoesQuery = supabase
        .from('cartoes')
        .select('id, limite_total_concedido, limite_disponivel, tipo, status, cooperados!inner(pa_id, cooperativa_id, nome, cpf)');

      if (isPAUser && paId) cartoesQuery = cartoesQuery.eq('cooperados.pa_id', paId);
      else if (isCooperativaUser && cooperativaId) cartoesQuery = cartoesQuery.eq('cooperados.cooperativa_id', cooperativaId);

      const { data: cartoesData } = await cartoesQuery;

      // 2. Busca de Transações para Ticket Médio e Categorias
      let transQuery = supabase
        .from('transacoes')
        .select('valor, categoria, data_hora, status, cartoes!inner(tipo, cooperados!inner(pa_id, cooperativa_id))')
        .eq('status', 'Aprovada');

      if (isPAUser && paId) transQuery = transQuery.eq('cartoes.cooperados.pa_id', paId);
      else if (isCooperativaUser && cooperativaId) transQuery = transQuery.eq('cartoes.cooperados.cooperativa_id', cooperativaId);

      const { data: transData } = await transQuery;

      // 3. Busca de Garantias (Tabela contratos_servicos como referência de valor)
      let garantiasQuery = supabase
        .from('contratos_servicos')
        .select('valor_total, cooperados!inner(pa_id, cooperativa_id)');

      if (isPAUser && paId) garantiasQuery = garantiasQuery.eq('cooperados.pa_id', paId);
      else if (isCooperativaUser && cooperativaId) garantiasQuery = garantiasQuery.eq('cooperados.cooperativa_id', cooperativaId);

      const { data: garantiasData } = await garantiasQuery;

      // --- PROCESSAMENTO DE MÉTRICAS ---
      const totalConcedido = cartoesData?.reduce((acc, c) => acc + (c.limite_total_concedido || 0), 0) || 0;
      const totalDisponivel = cartoesData?.reduce((acc, c) => acc + (c.limite_disponivel || 0), 0) || 0;
      const totalUtilizado = totalConcedido - totalDisponivel;
      
      const totalVolumeTransacional = transData?.reduce((acc, t) => acc + t.valor, 0) || 0;
      const cartoesComTransacao = new Set(transData?.map(t => t.cartao_id)).size || 1;

      const vGarantias = garantiasData?.reduce((acc, g) => acc + (g.valor_total || 0), 0) || 0;

      setMetrics({
        limiteConcedido: totalConcedido,
        limiteUtilizado: totalUtilizado,
        limiteDisponivel: totalDisponivel,
        taxaUtilizacao: totalConcedido > 0 ? (totalUtilizado / totalConcedido) * 100 : 0,
        ticketMedio: totalVolumeTransacional / (transData?.length || 1),
        totalGarantias: vGarantias,
        garantiaMedia: vGarantias / (garantiasData?.length || 1),
        percGarantido: (garantiasData?.length || 0) / (cartoesData?.length || 1) * 100
      });

      // --- PROCESSAMENTO DE GRÁFICOS ---
      
      // Distribuição de Limites
      const faixas = [
        { name: 'Até R$ 2k', value: cartoesData?.filter(c => c.limite_total_concedido <= 2000).length || 0 },
        { name: 'R$ 2k - 5k', value: cartoesData?.filter(c => c.limite_total_concedido > 2000 && c.limite_total_concedido <= 5000).length || 0 },
        { name: 'R$ 5k - 10k', value: cartoesData?.filter(c => c.limite_total_concedido > 5000 && c.limite_total_concedido <= 10000).length || 0 },
        { name: 'Acima 10k', value: cartoesData?.filter(c => c.limite_total_concedido > 10000).length || 0 }
      ];
      setDistribuicaoLimites(faixas);

      // Ticket Médio por Modalidade
      const tipos = ['Essencial', 'Gold', 'Platinum', 'Black'];
      const ticketTipos = tipos.map(tipo => {
        const transDoTipo = transData?.filter(t => t.cartoes.tipo === tipo) || [];
        const vol = transDoTipo.reduce((acc, t) => acc + t.valor, 0);
        return { name: tipo, value: transDoTipo.length > 0 ? vol / transDoTipo.length : 0 };
      });
      setTicketPorModalidade(ticketTipos);

      // Top 10 Cooperados
      const sortedCoop = (cartoesData || [])
        .map(c => ({
          nome: c.cooperados.nome,
          limite: c.limite_total_concedido,
          utilizado: c.limite_total_concedido - c.limite_disponivel,
          perc: ( (c.limite_total_concedido - c.limite_disponivel) / (c.limite_total_concedido || 1) ) * 100
        }))
        .sort((a, b) => b.utilizado - a.utilizado)
        .slice(0, 10);
      setTopCooperados(sortedCoop);

      // Categorias Top 5
      const catMap = (transData || []).reduce((acc: any, t) => {
        acc[t.categoria] = (acc[t.categoria] || 0) + t.valor;
        return acc;
      }, {});
      setGastosPorCategoria(Object.keys(catMap).map(k => ({ name: k, value: catMap[k] })).sort((a,b) => b.value - a.value).slice(0, 5));

    } catch (err) {
      console.error("Erro na Gestão Financeira:", err);
    } finally {
      setLoading(false);
    }
  }

  const formatBRL = (val: number) => `R$ ${(val / 1000000).toFixed(1)}M`;

  return (
    <div className="space-y-6">
      <FilterBar 
        filters={filters} 
        onFiltersChange={onFiltersChange} 
        pageTitle="Gestão Financeira" 
        isCooperativaUser={isCooperativaUser}
        isPAUser={isPAUser}
        paNome={paNome}
      />

      <div className="pt-4 space-y-6">
        <div>
          <h1 className="text-gray-900 mb-2 font-bold">Gestão Financeira de Cartões</h1>
          <p className="text-gray-600 font-medium">Análise de limites, garantias e ticket médio baseada em dados reais do Supabase.</p>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <Loader2 className="w-10 h-10 animate-spin text-[#428177]" />
            <p className="text-gray-500 font-bold">Sincronizando base financeira...</p>
          </div>
        ) : (
          <>
            <section>
              <h2 className="text-gray-700 mb-4 pb-2 border-b border-gray-200 font-bold">Visão Geral Financeira</h2>
              <div className="grid grid-cols-1 lg:grid-cols-6 gap-3">
                <SimpleKPICard
                  label="Limite Concedido"
                  value={formatBRL(metrics.limiteConcedido)}
                  onClick={() => onDrillDown('Limite Concedido', 'limite-total-concedido')}
                  description="Soma de todos os limites cadastrados na tabela cartões."
                />
                <SimpleKPICard
                  label="Limite Utilizado"
                  value={formatBRL(metrics.limiteUtilizado)}
                  onClick={() => onDrillDown('Limite Utilizado', 'limite-total-utilizado')}
                  description="Volume de crédito comprometido pelos cooperados."
                />
                <SimpleKPICard
                  label="Limite Disponível"
                  value={formatBRL(metrics.limiteDisponivel)}
                  onClick={() => onDrillDown('Limite Disponível', 'limite-disponivel-global')}
                  description="Saldo remanescente nos cartões da base."
                />
                <SimpleKPICard
                  label="Taxa Utilização"
                  value={`${metrics.taxaUtilizacao.toFixed(1)}%`}
                  trend="positive"
                  onClick={() => onDrillDown('Taxa Utilização', 'taxa-utilizacao-limite')}
                />
                <SimpleKPICard
                  label="Ticket Médio"
                  value={`R$ ${metrics.ticketMedio.toFixed(0)}`}
                  onClick={() => onDrillDown('Ticket Médio', 'ticket-medio-cooperado')}
                  description="Valor médio por transação aprovada."
                />
                <SimpleKPICard
                  label="Garantias"
                  value={formatBRL(metrics.totalGarantias)}
                  onClick={() => onDrillDown('Garantias', 'garantias-vinculadas')}
                  description="Volume total de contratos de serviço vinculados."
                />
              </div>
            </section>

            <section>
              <h2 className="text-gray-700 mb-4 pb-2 border-b border-gray-200 font-bold">Gestão de Limites e Garantias</h2>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
                <ChartCard
                  title="Distribuição de Limites"
                  type="donut"
                  data={distribuicaoLimites}
                  colorScheme="faixa"
                  description="Contagem de cooperados por faixa de limite concedido."
                />
                <ChartCard
                  title="Ticket Médio por Modalidade"
                  type="bar"
                  data={ticketPorModalidade}
                  formatAsCurrency={true}
                  colorScheme="modalidade-cartao"
                />
              </div>
            </section>

            <section>
              <h2 className="text-gray-700 mb-4 pb-2 border-b border-gray-200 font-bold">Análise por Cooperados</h2>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
                <div className="bg-white rounded-xl border border-[#E8EDF2] p-6 cursor-pointer hover:shadow-lg transition-all"
                  onClick={() => onDrillDown('Top Cooperados', 'top-cooperados-limite')}>
                  <h3 className="text-sm font-bold text-gray-900 mb-5 uppercase tracking-wider">Top 10 Cooperados por Limite Utilizado</h3>
                  <div className="space-y-2 max-h-80 overflow-y-auto font-medium">
                    {topCooperados.map((cooperado, index) => (
                      <div key={index} className="flex items-center justify-between text-sm p-3 rounded-lg hover:bg-gray-50 border-b border-gray-50 last:border-0">
                        <div className="flex-1">
                          <div className="text-gray-900 mb-1 font-bold">{cooperado.nome}</div>
                          <div className="text-xs text-gray-400 font-bold">LIMITE: R$ {cooperado.limite.toLocaleString()}</div>
                        </div>
                        <div className="text-right">
                          <div className="text-gray-900 font-bold">R$ {cooperado.utilizado.toLocaleString()}</div>
                          <div className="text-[10px] font-bold uppercase" style={{ color: cooperado.perc > 85 ? '#ef4444' : '#00a86b' }}>
                            {cooperado.perc.toFixed(1)}% em uso
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <ChartCard
                  title="Gastos por Categoria - Top 5"
                  type="donut"
                  data={gastosPorCategoria}
                  formatAsCurrency={true}
                  colorScheme="categoria"
                  description="Concentração de volume transacional por mcc/categoria."
                />
              </div>
            </section>

            <section>
              <h2 className="text-gray-700 mb-4 pb-2 border-b border-gray-200 font-bold">Segurança e Garantia Financeira</h2>
              <div className="grid grid-cols-1 lg:grid-cols-4 gap-3 mb-4">
                <SimpleKPICard
                  label="Garantia Média"
                  value={`R$ ${metrics.garantiaMedia.toLocaleString('pt-BR', { maximumFractionDigits: 0 })}`}
                />
                <SimpleKPICard
                  label="% Base com Garantia"
                  value={`${metrics.percGarantido.toFixed(1)}%`}
                  trend="positive"
                />
              </div>
            </section>
          </>
        )}
      </div>
    </div>
  );
}