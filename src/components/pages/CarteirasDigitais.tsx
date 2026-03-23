import { useState, useEffect } from "react";
import { Search, Smartphone, CheckCircle, X } from "lucide-react";
import { supabase } from "../../../lib/supabase";

type SolicitacaoWallet = {
  id: string;
  dataHora: string;
  cooperado: string;
  numeroCartao: string;
  idCartao: string;
  produto: string;
  wallet: string;
  metodoValidacao: string;
  metodoDescricao: string;
  status: string;
  scoreRisco: string;
  cooperativa: string;
  pa: string;
};

type CarteirasDigitaisProps = {
  isCooperativaUser?: boolean;
  cooperativaNome?: string;
  cooperativaId?: number | null;
  isPAUser?: boolean;
  paNome?: string;
  paId?: number | null;
};

const walletBadgeStyle = (wallet: string) => {
  if (wallet === 'apple_pay' || wallet === 'Apple Pay') return 'bg-black text-white';
  if (wallet === 'samsung_pay' || wallet === 'Samsung Pay') return 'bg-blue-600 text-white';
  return 'bg-white border border-gray-300 text-gray-700'; // Google Pay
};

const walletLabel = (wallet: string) => {
  if (wallet === 'apple_pay') return 'Apple Pay';
  if (wallet === 'google_pay') return 'Google Pay';
  if (wallet === 'samsung_pay') return 'Samsung Pay';
  return wallet;
};

const scoreColor = (score: string) => {
  if (score === 'baixo' || score === 'Baixo') return 'text-green-600';
  if (score === 'medio' || score === 'Médio') return 'text-yellow-600';
  return 'text-red-600';
};

const statusBadge = (status: string) => {
  const s = status.toLowerCase();
  if (s === 'aprovado' || s === 'approved') return 'bg-green-100 text-green-700';
  if (s === 'negado' || s === 'rejected') return 'bg-red-100 text-red-700';
  return 'bg-yellow-100 text-yellow-700'; // pendente
};

const statusLabel = (status: string) => {
  const s = status.toLowerCase();
  if (s === 'aprovado' || s === 'approved') return 'Aprovado';
  if (s === 'negado' || s === 'rejected') return 'Negado';
  return 'Pendente';
};

export function CarteirasDigitais({
  isCooperativaUser = false,
  cooperativaNome = "",
  cooperativaId = null,
  isPAUser = false,
  paNome = "",
  paId = null,
}: CarteirasDigitaisProps) {
  const [solicitacoes, setSolicitacoes] = useState<SolicitacaoWallet[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("Pendentes");
  const [showModal, setShowModal] = useState(false);
  const [selectedSolicitacao, setSelectedSolicitacao] = useState<SolicitacaoWallet | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchSolicitacoes();
  }, [cooperativaId, isPAUser, paId]);

  const fetchSolicitacoes = async () => {
    setLoading(true);
    try {
      // solicitacoes_wallet → cartoes → cooperados → cooperativas + pas
      let query = supabase
        .from('solicitacoes_wallet')
        .select(`
          id, wallet_tipo, metodo_validacao, status, score_risco, data_solicitacao,
          cartao_id,
          cartoes(
            id, numero_mascarado, tipo, bandeira,
            cooperado_id,
            cooperados(
              nome,
              cooperativas(nome),
              pas(nome)
            )
          )
        `)
        .order('data_solicitacao', { ascending: false })
        .limit(200);

      const { data, error } = await query;
      if (error) throw error;

      let mapped: SolicitacaoWallet[] = (data || []).map((s: any) => {
        const cartao = s.cartoes;
        const coop = cartao?.cooperados;
        const cooperativa = coop?.cooperativas;
        const pa = coop?.pas;

        const metodoDescricao: Record<string, string> = {
          'app_to_app': 'Validação via token do aplicativo.',
          'otp_sms': 'Código de verificação enviado via SMS.',
          'biometria': 'Validação via impressão digital.',
          'call_center': 'Validação via central de atendimento.',
        };

        const metodo = s.metodo_validacao ?? 'otp_sms';
        const metodoLabel: Record<string, string> = {
          'app_to_app': 'App-to-App',
          'otp_sms': 'OTP (SMS)',
          'biometria': 'Biometria',
          'call_center': 'Call Center',
        };

        return {
          id: s.id,
          dataHora: s.data_solicitacao
            ? new Date(s.data_solicitacao).toLocaleString('pt-BR')
            : '—',
          cooperado: coop?.nome ?? '—',
          numeroCartao: cartao?.numero_mascarado ?? '—',
          idCartao: cartao?.id?.slice(0, 8) ?? '—',
          produto: `${cartao?.bandeira ?? ''} ${cartao?.tipo ?? ''}`.trim() || '—',
          wallet: walletLabel(s.wallet_tipo ?? ''),
          metodoValidacao: metodoLabel[metodo] ?? metodo,
          metodoDescricao: metodoDescricao[metodo] ?? 'Método de validação padrão.',
          status: statusLabel(s.status ?? 'pendente'),
          scoreRisco: s.score_risco === 'alto' ? 'Alto' : s.score_risco === 'medio' ? 'Médio' : 'Baixo',
          cooperativa: cooperativa?.nome ?? '—',
          pa: pa?.nome ?? '—',
        };
      });

      // Filtro por hierarquia
      if (isPAUser && paNome) mapped = mapped.filter(s => s.pa === paNome);
      else if (isCooperativaUser && cooperativaNome) mapped = mapped.filter(s => s.cooperativa === cooperativaNome);

      setSolicitacoes(mapped);
    } catch (err: any) {
      console.error('Erro ao buscar carteiras:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAprovar = async () => {
    if (!selectedSolicitacao) return;
    setSaving(true);
    try {
      const { error } = await supabase
        .from('solicitacoes_wallet')
        .update({ status: 'aprovado' })
        .eq('id', selectedSolicitacao.id);
      if (error) throw error;

      // Atualiza localmente
      setSolicitacoes(prev =>
        prev.map(s => s.id === selectedSolicitacao.id ? { ...s, status: 'Aprovado' } : s)
      );
      setShowModal(false);
      setSelectedSolicitacao(null);
    } catch (err: any) {
      alert('Erro ao aprovar: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleNegar = async () => {
    if (!selectedSolicitacao) return;
    setSaving(true);
    try {
      const { error } = await supabase
        .from('solicitacoes_wallet')
        .update({ status: 'negado' })
        .eq('id', selectedSolicitacao.id);
      if (error) throw error;

      setSolicitacoes(prev =>
        prev.map(s => s.id === selectedSolicitacao.id ? { ...s, status: 'Negado' } : s)
      );
      setShowModal(false);
      setSelectedSolicitacao(null);
    } catch (err: any) {
      alert('Erro ao negar: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  // Filtros locais
  const filteredSolicitacoes = solicitacoes.filter(sol => {
    const matchSearch =
      sol.cooperado.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sol.numeroCartao.includes(searchTerm) ||
      sol.idCartao.includes(searchTerm);

    if (filterStatus === 'Pendentes') return matchSearch && sol.status === 'Pendente';
    if (filterStatus === 'Aprovados') return matchSearch && sol.status === 'Aprovado';
    if (filterStatus === 'Negados') return matchSearch && sol.status === 'Negado';
    return matchSearch;
  });

  const pendentes = solicitacoes.filter(s => s.status === 'Pendente').length;

  return (
    <div>
      {/* Summary Card */}
      <div className="bg-white rounded-2xl border border-[#E8EDF2] overflow-hidden mb-6 mt-[40px]">
        <div className="p-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-gray-100 rounded-xl flex items-center justify-center">
              <Smartphone className="w-6 h-6 text-gray-600" />
            </div>
            <div>
              <h2 className="text-gray-900 mb-1">Carteiras Virtuais</h2>
              <p className="text-gray-500 text-sm">
                Autorização de provisionamento de tokens (Apple, Google, Samsung).
              </p>
            </div>
          </div>
          <div className="bg-gray-100 px-4 py-2 rounded-lg">
            <span className="text-gray-700 text-sm">
              Pendentes: <span className="font-medium">{loading ? '…' : pendentes}</span>
            </span>
          </div>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="bg-white rounded-2xl border border-[#E8EDF2] overflow-hidden mb-6">
        <div className="p-6">
          <div className="flex gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Buscar Cooperado, Cartão ou ID..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#428177] focus:border-transparent"
              />
            </div>
            <select
              value={filterStatus}
              onChange={e => setFilterStatus(e.target.value)}
              className="appearance-none min-h-[40px] px-3 py-2 pr-10 rounded-[8px] outline outline-1 outline-[#D1D5DC] text-sm font-raleway focus:outline-2 focus:outline-[#428177] bg-white"
            >
              <option value="Pendentes">Pendentes</option>
              <option value="Todos">Todos</option>
              <option value="Aprovados">Aprovados</option>
              <option value="Negados">Negados</option>
            </select>
          </div>
        </div>
      </div>

      {/* Data Table */}
      <div className="bg-white rounded-2xl border border-[#E8EDF2] overflow-hidden">
        {loading ? (
          <div className="p-12 flex justify-center">
            <div className="w-8 h-8 border-4 border-[#428177] border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 border-b border-[#E8EDF2]">
                  {['Data/Hora','Cooperado','Dados do Cartão','Wallet','Método Validação','Status','Ação'].map(h => (
                    <th key={h} className="px-6 py-4 text-left text-xs text-gray-600 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredSolicitacoes.map(sol => (
                  <tr key={sol.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4"><p className="text-gray-900 text-sm">{sol.dataHora}</p></td>
                    <td className="px-6 py-4"><p className="text-gray-900 font-medium text-sm">{sol.cooperado}</p></td>
                    <td className="px-6 py-4">
                      <p className="text-gray-900 text-sm">{sol.numeroCartao}</p>
                      <p className="text-gray-500 text-xs">ID: {sol.idCartao} | {sol.produto}</p>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex px-3 py-1 rounded-full text-xs font-medium ${walletBadgeStyle(sol.wallet)}`}>
                        {sol.wallet}
                      </span>
                    </td>
                    <td className="px-6 py-4"><p className="text-gray-900 text-sm">{sol.metodoValidacao}</p></td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex px-3 py-1 rounded-full text-xs ${statusBadge(sol.status)}`}>
                        {sol.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => { setSelectedSolicitacao(sol); setShowModal(true); }}
                        className="px-4 py-2 bg-gray-800 text-white rounded-lg hover:bg-gray-700 transition-colors text-sm"
                      >
                        Avaliar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filteredSolicitacoes.length === 0 && (
              <div className="p-12 text-center"><p className="text-gray-500">Nenhuma solicitação encontrada.</p></div>
            )}
          </div>
        )}
      </div>

      {/* Modal de Autorização */}
      {showModal && selectedSolicitacao && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl w-full max-w-lg mx-4">
            <div className="p-6 border-b border-[#E8EDF2] flex items-center justify-between">
              <h3 className="text-gray-900">Autorização de Provisionamento</h3>
              <button onClick={() => { setShowModal(false); setSelectedSolicitacao(null); }}
                className="text-gray-400 hover:text-gray-600 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6">
              {/* Wallet badge */}
              <div className="text-center mb-6">
                <span className={`inline-flex px-6 py-2 rounded-full text-sm font-medium ${walletBadgeStyle(selectedSolicitacao.wallet)}`}>
                  Adicionar ao {selectedSolicitacao.wallet}
                </span>
                <p className="text-gray-500 text-sm mt-2">{selectedSolicitacao.dataHora}</p>
              </div>

              {/* Detalhes */}
              <div className="bg-gray-50 rounded-xl p-4 mb-6 space-y-3">
                {[
                  { label: 'Cooperado:', value: selectedSolicitacao.cooperado },
                  { label: 'Cartão:', value: selectedSolicitacao.numeroCartao },
                  { label: 'ID Cartão:', value: selectedSolicitacao.idCartao },
                  { label: 'Produto:', value: selectedSolicitacao.produto },
                ].map(item => (
                  <div key={item.label} className="flex justify-between items-center">
                    <span className="text-gray-600 text-sm">{item.label}</span>
                    <span className="text-gray-900 text-sm font-medium">{item.value}</span>
                  </div>
                ))}
              </div>

              {/* Método Validação */}
              <div className="mb-6">
                <p className="text-gray-500 text-xs uppercase tracking-wider mb-2">Método de Validação Requerido</p>
                <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                  <div className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-blue-900 font-medium text-sm">{selectedSolicitacao.metodoValidacao}</p>
                      <p className="text-blue-700 text-sm">{selectedSolicitacao.metodoDescricao}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Score Risco */}
              <div className="flex justify-between items-center mb-6">
                <span className="text-gray-600 text-sm">Score de Risco:</span>
                <span className={`font-medium text-sm ${scoreColor(selectedSolicitacao.scoreRisco)}`}>
                  {selectedSolicitacao.scoreRisco}
                </span>
              </div>

              {/* Ações */}
              <div className="flex gap-3">
                <button onClick={handleNegar} disabled={saving}
                  className="flex-1 px-4 py-3 border-2 border-red-600 text-red-600 rounded-xl hover:bg-red-50 transition-colors font-medium disabled:opacity-50">
                  {saving ? '…' : 'Negar Solicitação'}
                </button>
                <button onClick={handleAprovar} disabled={saving}
                  className="flex-1 px-4 py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-colors font-medium disabled:opacity-50">
                  {saving ? 'Salvando…' : 'Aprovar Adição'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
