import { useEffect, useState } from 'react';
import { TrendUp, Danger, Task, Setting2, Card, Wallet3, People, TrendDown, DollarCircle, ChartSquare, DocumentText } from 'iconsax-react';
import { supabase } from '../../../lib/supabase';

type HomeProps = {
  onNavigate: (page: string) => void;
  isCooperativaUser?: boolean;
  cooperativaNome?: string;
  cooperativaId?: number | null;
  isPAUser?: boolean;
  paNome?: string;
  paId?: number | null;
};

type KPIs = {
  cartoesAtivos: number;
  percentualAtivos: number;
  volumeMensal: number;
  variacaoVolume: number | null;
  inadimplencia: number;
  oportunidades: number;
};

export function Home({
  onNavigate,
  isCooperativaUser = false,
  cooperativaNome = "",
  cooperativaId = null,
  isPAUser = false,
  paNome = "",
  paId = null,
}: HomeProps) {
  const [kpis, setKpis] = useState<KPIs | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchKPIs(); }, [cooperativaId, isPAUser, paId]);

  const fetchKPIs = async () => {
    setLoading(true);
    try {
      // Monta filtro por hierarquia (cooperados → cartões)
      let cooperadoIds: string[] | null = null;

      if (isPAUser && paId) {
        const { data: pa } = await supabase.from('pas').select('id').eq('pa_id', paId).single();
        if (pa) {
          const { data: coops } = await supabase.from('cooperados').select('id').eq('pa_id', pa.id);
          cooperadoIds = (coops || []).map(c => c.id);
        }
      } else if (isCooperativaUser && cooperativaId) {
        const { data: coop } = await supabase.from('cooperativas').select('id').eq('cooperativa_id', cooperativaId).single();
        if (coop) {
          const { data: coops } = await supabase.from('cooperados').select('id').eq('cooperativa_id', coop.id);
          cooperadoIds = (coops || []).map(c => c.id);
        }
      }

      // 1. Cartões ativos
      let cartaoQuery = supabase.from('cartoes').select('id, status, bloqueado, cooperado_id');
      if (cooperadoIds) cartaoQuery = cartaoQuery.in('cooperado_id', cooperadoIds);
      const { data: cartoes } = await cartaoQuery;

      const totalCartoes = cartoes?.length ?? 0;
      const ativos = (cartoes || []).filter(c => !c.bloqueado && c.status === 'ativo').length;
      const percentualAtivos = totalCartoes > 0 ? Math.round((ativos / totalCartoes) * 1000) / 10 : 0;
      const cartaoIds = (cartoes || []).map(c => c.id);

      // 2. Volume mensal (mês atual)
      const inicioMes = new Date();
      inicioMes.setDate(1); inicioMes.setHours(0, 0, 0, 0);
      const inicioMesAnterior = new Date(inicioMes);
      inicioMesAnterior.setMonth(inicioMesAnterior.getMonth() - 1);
      const fimMesAnterior = new Date(inicioMes);
      fimMesAnterior.setMilliseconds(-1);

      let transQuery = supabase.from('transacoes').select('valor').eq('status', 'aprovada').gte('data_hora', inicioMes.toISOString());
      let transAnteriorQuery = supabase.from('transacoes').select('valor').eq('status', 'aprovada')
        .gte('data_hora', inicioMesAnterior.toISOString()).lte('data_hora', fimMesAnterior.toISOString());

      if (cartaoIds.length > 0) {
        transQuery = transQuery.in('cartao_id', cartaoIds);
        transAnteriorQuery = transAnteriorQuery.in('cartao_id', cartaoIds);
      }

      const [{ data: transMes }, { data: transAnterior }] = await Promise.all([transQuery, transAnteriorQuery]);

      const volumeMensal = (transMes || []).reduce((s, t) => s + Number(t.valor), 0);
      const volumeAnterior = (transAnterior || []).reduce((s, t) => s + Number(t.valor), 0);
      const variacaoVolume = volumeAnterior > 0
        ? Math.round(((volumeMensal - volumeAnterior) / volumeAnterior) * 1000) / 10
        : null;

      // 3. Inadimplência (faturas vencidas / total faturas abertas + vencidas)
      let fatQuery = supabase.from('faturas').select('status');
      if (cartaoIds.length > 0) fatQuery = fatQuery.in('cartao_id', cartaoIds);
      const { data: faturas } = await fatQuery.in('status', ['aberta', 'vencida']);
      const totalFaturas = faturas?.length ?? 0;
      const vencidas = (faturas || []).filter(f => f.status === 'vencida').length;
      const inadimplencia = totalFaturas > 0
        ? Math.round((vencidas / totalFaturas) * 1000) / 10
        : 0;

      // 4. Oportunidades (análises de risco pendentes / cooperados sem cartão)
      let riscoQuery = supabase.from('analise_risco').select('id', { count: 'exact', head: true });
      if (cooperadoIds) riscoQuery = riscoQuery.in('cooperado_id', cooperadoIds);
      const { count: oportunidades } = await riscoQuery;

      setKpis({
        cartoesAtivos: ativos,
        percentualAtivos,
        volumeMensal,
        variacaoVolume,
        inadimplencia,
        oportunidades: oportunidades ?? 0,
      });
    } catch (err: any) {
      console.error('Erro KPIs Home:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const fmtVolume = (v: number) => {
    if (v >= 1_000_000) return `R$ ${(v / 1_000_000).toFixed(1)}M`;
    if (v >= 1_000) return `R$ ${(v / 1_000).toFixed(1)}K`;
    return `R$ ${v.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`;
  };

  const k = kpis;

  return (
    <div className="space-y-6 pt-[24px]">
      {/* KPIs Principais */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-white rounded-lg p-6 border border-[#E8EDF2] shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center gap-3 mb-3">
            <Card variant="Bulk" className="w-8 h-8 text-[#009688]" />
            <div className="text-sm text-gray-600">Cartões Ativos</div>
          </div>
          <div className="text-3xl text-gray-900 mb-1 font-parkinsans font-extrabold">
            {loading ? <span className="text-gray-300 animate-pulse">—</span> : (k?.cartoesAtivos ?? 0).toLocaleString('pt-BR')}
          </div>
          <div className="text-xs text-gray-500">
            {loading ? '' : `${k?.percentualAtivos ?? 0}% da base total`}
          </div>
        </div>

        <div className="bg-white rounded-lg p-6 border border-[#E8EDF2] shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center gap-3 mb-3">
            <DollarCircle variant="Bulk" className="w-8 h-8 text-[#4A90E2]" />
            <div className="text-sm text-gray-600">Volume Mensal</div>
          </div>
          <div className="text-3xl text-gray-900 mb-1 font-parkinsans font-extrabold">
            {loading ? <span className="text-gray-300 animate-pulse">—</span> : fmtVolume(k?.volumeMensal ?? 0)}
          </div>
          {!loading && k?.variacaoVolume !== null && k?.variacaoVolume !== undefined && (
            <div className={`text-xs font-semibold ${k.variacaoVolume >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {k.variacaoVolume >= 0 ? '↑' : '↓'} {Math.abs(k.variacaoVolume)}% vs mês anterior
            </div>
          )}
        </div>

        <div className="bg-white rounded-lg p-6 border border-[#E8EDF2] shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center gap-3 mb-3">
            <Danger variant="Bulk" className="w-8 h-8 text-[#EF5350]" />
            <div className="text-sm text-gray-600">Inadimplência</div>
          </div>
          <div className="text-3xl text-gray-900 mb-1 font-parkinsans font-extrabold">
            {loading ? <span className="text-gray-300 animate-pulse">—</span> : `${k?.inadimplencia ?? 0}%`}
          </div>
          <div className="text-xs text-gray-500">faturas vencidas / total</div>
        </div>

        <div className="bg-white rounded-lg p-6 border border-[#E8EDF2] shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center gap-3 mb-3">
            <Task variant="Bulk" className="w-8 h-8 text-[#00BCD4]" />
            <div className="text-sm text-gray-600">Oportunidades</div>
          </div>
          <div className="text-3xl text-gray-900 mb-1 font-parkinsans font-extrabold">
            {loading ? <span className="text-gray-300 animate-pulse">—</span> : (k?.oportunidades ?? 0).toLocaleString('pt-BR')}
          </div>
          <div className="text-xs text-gray-500">análises de risco em aberto</div>
        </div>
      </div>

      {/* Módulos Principais */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
        <button onClick={() => onNavigate('visao-estrategica')}
          className="bg-white rounded-lg border border-[#E8EDF2] p-8 text-left hover:shadow-xl hover:border-[#009688] hover:-translate-y-1 transition-all group h-full flex flex-col">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-4 rounded-lg bg-[#009688] text-white shadow-md"><TrendUp className="w-7 h-7" /></div>
          </div>
          <h3 className="text-gray-900 font-semibold mb-4">Desempenho e Estratégia</h3>
          <ul className="text-sm text-gray-600 space-y-2 ml-1">
            <li>• Volume e transações</li>
            <li>• Engajamento e wallets</li>
            <li>• Emissões e cancelamentos</li>
          </ul>
        </button>

        <button onClick={() => onNavigate('risco-pagamento')}
          className="bg-white rounded-lg border border-[#E8EDF2] p-8 text-left hover:shadow-xl hover:border-[#4A90E2] hover:-translate-y-1 transition-all group h-full flex flex-col">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-4 rounded-lg bg-[#4A90E2] text-white shadow-md"><Danger className="w-7 h-7" /></div>
          </div>
          <h3 className="text-gray-900 font-semibold mb-4">Risco e Comportamento</h3>
          <ul className="text-sm text-gray-600 space-y-2 ml-1">
            <li>• Faturas e inadimplência</li>
            <li>• Chargebacks e contestações</li>
            <li>• ROI de cobrança</li>
          </ul>
        </button>

        <button onClick={() => onNavigate('inteligencia-comercial')}
          className="bg-white rounded-lg border border-[#E8EDF2] p-8 text-left hover:shadow-xl hover:border-[#00BCD4] hover:-translate-y-1 transition-all group h-full flex flex-col">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-4 rounded-lg bg-[#00BCD4] text-white shadow-md"><Task className="w-7 h-7" /></div>
          </div>
          <h3 className="text-gray-900 font-semibold mb-4">Inteligência Comercial</h3>
          <ul className="text-sm text-gray-600 space-y-2 ml-1">
            <li>• Oportunidades e upgrade</li>
            <li>• Reengajamento de clientes</li>
            <li>• Taxa de conversão</li>
          </ul>
        </button>

        <button onClick={() => onNavigate('visao-operacional')}
          className="bg-white rounded-lg border border-[#E8EDF2] p-8 text-left hover:shadow-xl hover:border-[#009688] hover:-translate-y-1 transition-all group h-full flex flex-col">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-4 rounded-lg bg-[#009688] text-white shadow-md"><Setting2 className="w-7 h-7" /></div>
          </div>
          <h3 className="text-gray-900 font-semibold mb-4">Visão Operacional</h3>
          <ul className="text-sm text-gray-600 space-y-2 ml-1">
            <li>• Gestão da base ativa</li>
            <li>• Cartões virtuais e wallets</li>
            <li>• Serviços contratados</li>
          </ul>
        </button>

        <button onClick={() => onNavigate('gestao-financeira')}
          className="bg-white rounded-lg border border-[#E8EDF2] p-8 text-left hover:shadow-xl hover:border-[#4A90E2] hover:-translate-y-1 transition-all group h-full flex flex-col">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-4 rounded-lg bg-[#4A90E2] text-white shadow-md"><Wallet3 className="w-7 h-7" /></div>
          </div>
          <h3 className="text-gray-900 font-semibold mb-4">Gestão Financeira</h3>
          <ul className="text-sm text-gray-600 space-y-2 ml-1">
            <li>• Limites e garantias</li>
            <li>• Ticket médio e compras</li>
            <li>• Análise por cooperado</li>
          </ul>
        </button>
      </div>

      {/* Acesso Rápido */}
      <div className="bg-white rounded-lg border border-[#E8EDF2] p-5">
        <h2 className="text-gray-700 mb-3 text-sm font-semibold">Acesso Rápido</h2>
        <div className="grid grid-cols-4 md:grid-cols-8 gap-2">
          {[
            { page: 'visao-estrategica', color: '#009688', Icon: ChartSquare, label: 'Volume' },
            { page: 'risco-pagamento', color: '#4A90E2', Icon: DollarCircle, label: 'Faturas' },
            { page: 'inteligencia-comercial', color: '#00BCD4', Icon: Task, label: 'Oportunidades' },
            { page: 'visao-operacional', color: '#009688', Icon: Setting2, label: 'Operacional' },
            { page: 'gestao-financeira', color: '#4A90E2', Icon: Wallet3, label: 'Limites' },
            { page: 'inteligencia-comercial', color: '#00BCD4', Icon: TrendUp, label: 'Upgrade' },
            { page: 'risco-pagamento', color: '#EF5350', Icon: TrendDown, label: 'Inadimplência' },
            { page: 'relatorios', color: '#009688', Icon: DocumentText, label: 'Relatórios' },
          ].map(({ page, color, Icon, label }) => (
            <button key={label} onClick={() => onNavigate(page)}
              className="flex flex-col items-center gap-1.5 p-3 rounded-lg hover:bg-gray-50 transition-colors group">
              <div className="p-2.5 rounded-lg transition-all"
                style={{ backgroundColor: `${color}1A`, color }}
                onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.backgroundColor = color; (e.currentTarget as HTMLDivElement).style.color = '#fff'; }}
                onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.backgroundColor = `${color}1A`; (e.currentTarget as HTMLDivElement).style.color = color; }}>
                <Icon className="w-4 h-4" />
              </div>
              <span className="text-xs text-gray-700 text-center leading-tight">{label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
