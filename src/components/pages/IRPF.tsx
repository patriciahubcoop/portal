import { Download, Loader2 } from "lucide-react";
import { useState, useEffect } from "react";
import { supabase } from "../../../lib/supabase";

type Comprovante = {
  id: string; // UUID
  ano_calendario: number;
  valor_rendimentos: number;
  status: string;
  data_geracao: string | null;
  cooperado_nome: string;
  cooperado_cpf: string;
};

type IRPFProps = {
  isCooperativaUser?: boolean;
  cooperativaNome?: string;
  cooperativaId?: number | null;
  isPAUser?: boolean;
  paNome?: string;
  paId?: number | null;
};

export function IRPF({
  isCooperativaUser = false,
  cooperativaNome = "",
  cooperativaId = null,
  isPAUser = false,
  paNome = "",
  paId = null,
}: IRPFProps) {
  const [comprovantes, setComprovantes] = useState<Comprovante[]>([]);
  const [loading, setLoading] = useState(true);
  const [anoCalendario, setAnoCalendario] = useState(new Date().getFullYear() - 1);
  const [cpfFilter, setCpfFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("todos");

  useEffect(() => { fetchComprovantes(); }, [anoCalendario, statusFilter, cooperativaId, paId]);

  async function fetchComprovantes() {
    setLoading(true);
    try {
      // Resolve cooperado_ids por hierarquia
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

      // Busca comprovantes com JOIN em cooperados
      let query = supabase
        .from('comprovantes_irpf')  // tabela correta no schema
        .select(`
          id, ano_calendario, valor_rendimentos, status, data_geracao,
          cooperados(id, nome, cpf)
        `)
        .eq('ano_calendario', anoCalendario)
        .order('data_geracao', { ascending: false });

      if (statusFilter !== 'todos') query = query.eq('status', statusFilter);
      if (cooperadoIds) query = query.in('cooperado_id', cooperadoIds);

      const { data, error } = await query;
      if (error) throw error;

      setComprovantes((data || []).map((c: any) => ({
        id: c.id,
        ano_calendario: c.ano_calendario,
        valor_rendimentos: Number(c.valor_rendimentos ?? 0),
        status: c.status ?? 'pendente',
        data_geracao: c.data_geracao,
        cooperado_nome: c.cooperados?.nome ?? '—',
        cooperado_cpf: c.cooperados?.cpf ?? '—',
      })));
    } catch (err: any) {
      console.error('Erro IRPF:', err.message);
    } finally {
      setLoading(false);
    }
  }

  const handleBaixar = async (id: string) => {
    const { error } = await supabase
      .from('comprovantes_irpf')
      .update({ status: 'baixado' })
      .eq('id', id);

    if (!error) {
      setComprovantes(prev => prev.map(c => c.id === id ? { ...c, status: 'baixado' } : c));
      alert('Comprovante baixado com sucesso!');
    } else {
      alert('Erro ao registrar download: ' + error.message);
    }
  };

  // Filtro local por CPF (evita query a cada tecla)
  const filtrados = comprovantes.filter(c =>
    cpfFilter ? c.cooperado_cpf.replace(/\D/g, '').includes(cpfFilter.replace(/\D/g, '')) : true
  );

  const fmtBRL = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const fmtCPF = (cpf: string) => cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');

  // Anos disponíveis: atual - 1 até atual - 5
  const anoAtual = new Date().getFullYear();
  const anos = Array.from({ length: 5 }, (_, i) => anoAtual - 1 - i);

  return (
    <div className="space-y-6 pt-[24px]">
      {/* Filtros */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-[#4A5565] text-sm mb-2 font-medium">Ano-Calendário</label>
            <select value={anoCalendario} onChange={e => setAnoCalendario(Number(e.target.value))}
              className="w-full h-[40px] px-3 border border-gray-300 rounded-lg text-[#364153] focus:outline-none focus:ring-2 focus:ring-[#428177]">
              {anos.map(a => <option key={a} value={a}>{a}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-[#4A5565] text-sm mb-2 font-medium">CPF do Cooperado</label>
            <input type="text" placeholder="Buscar por CPF..." value={cpfFilter}
              onChange={e => setCpfFilter(e.target.value)}
              className="w-full h-[40px] px-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#428177]" />
          </div>
          <div>
            <label className="block text-[#4A5565] text-sm mb-2 font-medium">Status</label>
            <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
              className="w-full h-[40px] px-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#428177]">
              <option value="todos">Todos</option>
              <option value="disponivel">Disponível</option>
              <option value="baixado">Baixado</option>
              <option value="pendente">Pendente</option>
            </select>
          </div>
        </div>
      </div>

      {/* Tabela */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        {loading ? (
          <div className="p-12 flex flex-col items-center gap-3">
            <Loader2 className="w-8 h-8 animate-spin text-[#428177]" />
            <p className="text-gray-500">Consultando base de dados...</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  {['Cooperado','CPF','Ano','Rendimentos','Gerado em','Status','Ação'].map(h => (
                    <th key={h} className={`px-6 py-3 text-[#4A5565] text-xs font-semibold uppercase ${h === 'Ação' ? 'text-center' : 'text-left'}`}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtrados.map(c => (
                  <tr key={c.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm text-[#364153]">{c.cooperado_nome}</td>
                    <td className="px-6 py-4 text-sm text-[#364153] font-mono">{fmtCPF(c.cooperado_cpf)}</td>
                    <td className="px-6 py-4 text-sm text-[#364153]">{c.ano_calendario}</td>
                    <td className="px-6 py-4 text-sm text-[#364153]">{fmtBRL(c.valor_rendimentos)}</td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {c.data_geracao ? new Date(c.data_geracao).toLocaleDateString('pt-BR') : '—'}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded text-xs font-medium ${
                        c.status === 'disponivel' ? 'bg-green-100 text-green-700' :
                        c.status === 'baixado' ? 'bg-blue-100 text-blue-700' :
                        'bg-yellow-100 text-yellow-700'
                      }`}>
                        {c.status.toUpperCase()}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <button onClick={() => handleBaixar(c.id)}
                        disabled={c.status === 'pendente'}
                        title={c.status === 'pendente' ? 'Comprovante ainda não disponível' : 'Baixar comprovante'}
                        className="p-2 bg-[#428177] text-white rounded-lg hover:bg-[#356860] transition-colors disabled:bg-gray-200 disabled:cursor-not-allowed">
                        <Download className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filtrados.length === 0 && (
              <div className="p-12 text-center">
                <p className="text-gray-500">Nenhum comprovante encontrado para os filtros selecionados.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
