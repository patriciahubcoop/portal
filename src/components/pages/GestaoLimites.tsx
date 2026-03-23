import { useState, useEffect } from "react";
import { Search, Edit, Check, X, DollarSign, Loader2 } from "lucide-react";
// CAMINHO MEMORIZADO: Três níveis conforme sua regra
import { supabase } from "../../../lib/supabase";

// Helper function to get tabs for GestaoLimites
export function getGestaoLimitesTabs(isCooperativaUser: boolean, isPAUser: boolean) {
  if (isPAUser) {
    return [
      { id: 'solicitar', label: 'Solicitar Aumento' },
    ];
  }
  
  if (isCooperativaUser) {
    return [
      { id: 'definir', label: 'Definir Limites' },
      { id: 'utilizacao', label: 'Utilização' },
      { id: 'autorizacoes', label: 'Autorizações' },
    ];
  }
  
  return [
    { id: 'definir', label: 'Definir Limites' },
    { id: 'utilizacao', label: 'Utilização' },
    { id: 'autorizacoes', label: 'Autorizações' },
    { id: 'configuracao', label: 'Configuração de Regras' },
  ];
}

type Cooperativa = {
  id: string; // UUID
  nome: string;
  documento: string;
  limiteAtual: number;
  codigo: string;
};

type PA = {
  id: string; // UUID
  nome: string;
  codigo: string;
  cooperativa: string;
  limiteAtual: number;
  limiteDisponivel: number;
};

type SolicitacaoBase = {
  id: string;
  limite_atual: number;
  limite_solicitado: number;
  data_solicitacao: string;
  justificativa?: string;
  solicitante_nome?: string;
  status: string;
};

type SolicitacaoLimite = SolicitacaoBase & {
  cooperativa_nome: string;
};

type SolicitacaoPA = SolicitacaoBase & {
  pa_nome: string;
  pa_codigo: string;
};

type GestaoLimitesProps = {
  isCooperativaUser?: boolean;
  cooperativaId?: number | null; // ID numérico para filtros
  cooperativaNome?: string;
  isPAUser?: boolean;
  paId?: number | null;
  paNome?: string;
  activeTab?: string;
  onTabChange?: (tab: string) => void;
  usuarioLogadoNome?: string;
};

export function GestaoLimites({ 
  isCooperativaUser = false, 
  cooperativaId = null,
  cooperativaNome = "",
  isPAUser = false,
  paId = null,
  paNome = "",
  activeTab = "utilizacao",
  onTabChange,
  usuarioLogadoNome = "Gestor"
}: GestaoLimitesProps) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  
  // Estados de Dados do Banco
  const [cooperativasDb, setCooperativasDb] = useState<Cooperativa[]>([]);
  const [pasDb, setPasDb] = useState<PA[]>([]);
  const [solicitacoesDb, setSolicitacoesDb] = useState<any[]>([]);

  // Estados de Modais
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedCooperativa, setSelectedCooperativa] = useState<Cooperativa | null>(null);
  const [novoLimite, setNovoLimite] = useState("");
  
  const [showAprovarModal, setShowAprovarModal] = useState(false);
  const [showRejeitarModal, setShowRejeitarModal] = useState(false);
  const [selectedSolicitacao, setSelectedSolicitacao] = useState<any>(null);
  const [motivoRejeicao, setMotivoRejeicao] = useState("");

  // Configuração de Regras states
  const [gatilhoCooperativa, setGatilhoCooperativa] = useState("10");
  const [aprovadorCooperativa, setAprovadorCooperativa] = useState("Central");

  // PA Edit states
  const [selectedPA, setSelectedPA] = useState<PA | null>(null);
  const [showEditPAModal, setShowEditPAModal] = useState(false);
  const [novoLimitePA, setNovoLimitePA] = useState("");

  // Estados para Solicitar Limite
  const [limiteAtualSolicitacao, setLimiteAtualSolicitacao] = useState(0);
  const [limiteNovoSolicitacao, setLimiteNovoSolicitacao] = useState(0);
  const [percentualAumentoSolicitacao, setPercentualAumentoSolicitacao] = useState(0);
  const [justificativaSolicitacao, setJustificativaSolicitacao] = useState("");

  const [showConfirmarSolicitacaoModal, setShowConfirmarSolicitacaoModal] = useState(false);
  const [showSucessoSolicitacaoModal, setShowSucessoSolicitacaoModal] = useState(false);

  // Efeito de carregamento inicial
  useEffect(() => {
    fetchData();
  }, [activeTab, cooperativaId, paId]);

  async function fetchData() {
    try {
      setLoading(true);
      if (activeTab === 'definir' || activeTab === 'utilizacao') {
        if (!isCooperativaUser) {
          const { data } = await supabase.from('cooperativas').select('*').order('nome');
          setCooperativasDb(data?.map(c => ({
            id: c.id,
            nome: c.nome,
            documento: c.cnpj || '00.000.000/0001-00',
            limiteAtual: c.limite_total_concedido || 0,
            codigo: `COOP${c.cooperativa_id}`
          })) || []);
        } else {
          const { data } = await supabase.from('pas').select('*').eq('cooperativa_id', cooperativaId).order('nome');
          setPasDb(data?.map(p => ({
            id: p.id,
            nome: p.nome,
            codigo: `PA${p.pa_id}`,
            cooperativa: cooperativaNome,
            limiteAtual: p.limite_operacional || 500000,
            limiteDisponivel: p.limite_disponivel || 300000
          })) || []);
        }
      }

      if (activeTab === 'autorizacoes') {
        let query = supabase.from('solicitacoes_limite').select(`
          *,
          cooperativas(nome),
          pas(nome, pa_id)
        `).eq('status', 'Pendente');

        if (isCooperativaUser) query = query.eq('cooperativa_id', cooperativaId);
        
        const { data } = await query;
        setSolicitacoesDb(data || []);
      }

      if (activeTab === 'solicitar') {
        // Busca limite atual para pré-preenchimento
        const table = isPAUser ? 'pas' : 'cooperativas';
        const idCol = isPAUser ? 'pa_id' : 'cooperativa_id';
        const idVal = isPAUser ? paId : cooperativaId;

        const { data } = await supabase.from(table).select('limite_total_concedido, limite_operacional').eq(idCol, idVal).single();
        const current = data?.limite_total_concedido || data?.limite_operacional || 0;
        setLimiteAtualSolicitacao(current);
        setLimiteNovoSolicitacao(current);
      }
    } finally {
      setLoading(false);
    }
  }

  // Handlers de Negócio
  const handleSliderChange = (value: number) => {
    setLimiteNovoSolicitacao(value);
    if (limiteAtualSolicitacao > 0) {
      const percentual = ((value - limiteAtualSolicitacao) / limiteAtualSolicitacao) * 100;
      setPercentualAumentoSolicitacao(Math.round(percentual * 100) / 100);
    }
  };

  const handleEnviarSolicitacao = async () => {
    try {
      setSaving(true);
      const { error } = await supabase.from('solicitacoes_limite').insert([{
        cooperativa_id: isCooperativaUser || isPAUser ? (await supabase.from('cooperativas').select('id').eq('cooperativa_id', cooperativaId).single()).data?.id : null,
        pa_id: isPAUser ? (await supabase.from('pas').select('id').eq('pa_id', paId).single()).data?.id : null,
        limite_atual: limiteAtualSolicitacao,
        limite_solicitado: limiteNovoSolicitacao,
        justificativa: justificativaSolicitacao,
        status: 'Pendente',
        solicitante_nome: usuarioLogadoNome
      }]);

      if (error) throw error;
      setShowConfirmarSolicitacaoModal(false);
      setShowSucessoSolicitacaoModal(true);
    } catch (err: any) {
      alert("Erro ao enviar: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleSalvarLimite = async () => {
    if (!novoLimite || !selectedCooperativa) return;
    try {
      const { error } = await supabase
        .from('cooperativas')
        .update({ limite_total_concedido: parseFloat(novoLimite) })
        .eq('id', selectedCooperativa.id);
      
      if (error) throw error;
      alert("Limite atualizado!");
      setShowEditModal(false);
      fetchData();
    } catch (err: any) { alert(err.message); }
  };

  const confirmarAprovacao = async () => {
    try {
      setSaving(true);
      // 1. Atualiza solicitação
      await supabase.from('solicitacoes_limite').update({ status: 'Aprovado' }).eq('id', selectedSolicitacao.id);
      
      // 2. Atualiza limite na tabela destino
      if (selectedSolicitacao.pa_id) {
        await supabase.from('pas').update({ limite_operacional: selectedSolicitacao.limite_solicitado }).eq('id', selectedSolicitacao.pa_id);
      } else {
        await supabase.from('cooperativas').update({ limite_total_concedido: selectedSolicitacao.limite_solicitado }).eq('id', selectedSolicitacao.cooperativa_id);
      }

      setShowAprovarModal(false);
      fetchData();
    } finally { setSaving(false); }
  };

  // Filtros em Memória
  const filteredCooperativas = cooperativasDb.filter(c => c.nome.toLowerCase().includes(searchTerm.toLowerCase()));
  const filteredPAs = pasDb.filter(p => p.nome.toLowerCase().includes(searchTerm.toLowerCase()));

  return (
    <div className="mt-[40px]">
      {loading && (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-[#428177]" />
          <span className="ml-3 text-gray-500 font-medium">Sincronizando alçadas de limite...</span>
        </div>
      )}

      {!loading && activeTab === "definir" && (
        <div className="space-y-6 pt-[24px]">
          <div className="bg-white rounded-2xl border border-[#E8EDF2] overflow-hidden">
            <div className="p-6 border-b border-[#E8EDF2]">
              <h2 className="text-gray-900 mb-4 font-bold">
                {isCooperativaUser ? `Gestão de PAs - ${cooperativaNome}` : "Limites das Cooperativas"}
              </h2>
              <div className="relative max-w-md">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Buscar unidade..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-[#428177] outline-none"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50 border-b border-[#E8EDF2] text-left">
                    <th className="px-6 py-4 text-xs text-gray-600 uppercase font-bold tracking-wider">Unidade</th>
                    <th className="px-6 py-4 text-xs text-gray-600 uppercase font-bold tracking-wider">Identificação</th>
                    <th className="px-6 py-4 text-xs text-gray-600 uppercase font-bold tracking-wider">Limite Atual</th>
                    <th className="px-6 py-4 text-xs text-gray-600 uppercase font-bold tracking-wider">Ação</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 font-medium">
                  {(isCooperativaUser ? filteredPAs : filteredCooperativas).map((item, index) => (
                    <tr key={index} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 text-sm text-gray-900 font-bold">{item.nome}</td>
                      <td className="px-6 py-4">
                        <p className="text-gray-500 text-xs font-bold uppercase">{item.codigo}</p>
                        {!isCooperativaUser && <p className="text-gray-400 text-[10px]">{(item as Cooperativa).documento}</p>}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900 font-parkinsans font-extrabold">
                        {new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(item.limiteAtual)}
                      </td>
                      <td className="px-6 py-4">
                        <button
                          onClick={() => isCooperativaUser ? handleEditarLimitePA(item as PA) : handleEditarLimite(item as Cooperativa)}
                          className="flex items-center gap-2 text-[#428177] hover:text-[#356860] transition-colors text-sm font-bold"
                        >
                          <Edit className="w-4 h-4" /> Alterar
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === "autorizacoes" && !loading && (
        <div className="space-y-6 pt-[24px]">
          {solicitacoesDb.map((sol) => {
            const perc = (((sol.limite_solicitado - sol.limite_atual) / sol.limite_atual) * 100).toFixed(1);
            return (
              <div key={sol.id} className="bg-white rounded-2xl border border-[#E8EDF2] overflow-hidden shadow-sm">
                <div className="p-6">
                  <div className="flex justify-between mb-4">
                    <div>
                      <h3 className="text-gray-900 font-bold">{sol.pas?.nome || sol.cooperativas?.nome}</h3>
                      <p className="text-gray-500 text-xs font-medium">Solicitante: {sol.solicitante_nome}</p>
                    </div>
                    <span className="bg-yellow-100 text-yellow-700 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest">Aguardando Central</span>
                  </div>
                  <div className="grid grid-cols-3 gap-4 mb-6 p-4 bg-gray-50 rounded-xl">
                    <div><p className="text-[10px] text-gray-400 font-bold uppercase">Limite Atual</p><p className="font-parkinsans font-bold">R$ {sol.limite_atual.toLocaleString()}</p></div>
                    <div><p className="text-[10px] text-gray-400 font-bold uppercase">Solicitado</p><p className="font-parkinsans font-bold text-[#428177]">R$ {sol.limite_solicitado.toLocaleString()}</p></div>
                    <div><p className="text-[10px] text-gray-400 font-bold uppercase">Aumento</p><p className="text-red-600 font-bold">+{perc}%</p></div>
                  </div>
                  {sol.justificativa && (
                    <div className="mb-6 p-3 border-l-4 border-[#428177] bg-[#428177]/5">
                      <p className="text-xs text-gray-400 font-bold uppercase mb-1">Motivação Comercial</p>
                      <p className="text-sm text-gray-700 font-medium italic">"{sol.justificativa}"</p>
                    </div>
                  )}
                  <div className="flex gap-3 justify-end">
                    <button onClick={() => { setSelectedSolicitacao(sol); setShowAprovarModal(true); }} className="px-6 py-2 bg-green-600 text-white rounded-lg font-bold text-sm shadow-md">APROVAR</button>
                    <button onClick={() => { setSelectedSolicitacao(sol); setShowRejeitarModal(true); }} className="px-6 py-2 bg-red-600 text-white rounded-lg font-bold text-sm shadow-md">REJEITAR</button>
                  </div>
                </div>
              </div>
            );
          })}
          {solicitacoesDb.length === 0 && <div className="text-center py-20 text-gray-400 font-medium italic">Nenhuma autorização pendente para sua unidade no momento.</div>}
        </div>
      )}

      {activeTab === "solicitar" && !loading && (
        <div className="pt-[24px]">
          <div className="bg-white rounded-2xl border border-[#E8EDF2] p-8 max-w-3xl mx-auto shadow-sm">
            <h2 className="text-gray-900 font-bold text-2xl mb-2 text-center">Solicitar Aumento Estratégico</h2>
            <p className="text-gray-500 text-center mb-8 font-medium italic">Unidade: {isPAUser ? paNome : cooperativaNome}</p>
            
            <div className="space-y-8">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                  <label className="text-[10px] text-gray-400 font-bold uppercase">Capacidade Atual</label>
                  <p className="text-xl font-parkinsans font-extrabold text-gray-900">R$ {limiteAtualSolicitacao.toLocaleString()}</p>
                </div>
                <div className="p-4 bg-[#428177]/5 rounded-xl border border-[#428177]/20">
                  <label className="text-[10px] text-[#428177] font-bold uppercase">Nova Proposta</label>
                  <p className="text-xl font-parkinsans font-extrabold text-[#428177]">R$ {limiteNovoSolicitacao.toLocaleString()}</p>
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-4">Ajuste Fino de Valor</label>
                <input
                  type="range"
                  min={limiteAtualSolicitacao}
                  max={limiteAtualSolicitacao * 3}
                  value={limiteNovoSolicitacao}
                  onChange={(e) => handleSliderChange(parseInt(e.target.value))}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[#428177]"
                />
                <div className="flex justify-between text-[10px] font-bold text-gray-400 mt-2">
                  <span>MÍN: {limiteAtualSolicitacao.toLocaleString()}</span>
                  <span>MÁX: {(limiteAtualSolicitacao * 3).toLocaleString()}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Valor Exato (R$)</label>
                  <input type="number" value={limiteNovoSolicitacao} onChange={(e) => handleSliderChange(Number(e.target.value))} className="w-full p-3 border rounded-xl font-bold focus:ring-2 focus:ring-[#428177] outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Incremento (%)</label>
                  <input type="text" value={percentualAumentoSolicitacao + "%"} readOnly className="w-full p-3 border rounded-xl bg-gray-50 font-bold text-red-600" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Justificativa da Expansão</label>
                <textarea rows={4} value={justificativaSolicitacao} onChange={(e) => setJustificativaSolicitacao(e.target.value)} className="w-full p-4 border rounded-xl font-medium focus:ring-2 focus:ring-[#428177] outline-none" placeholder="Ex: Aumento de demanda por capital de giro no setor agro industrial local..."></textarea>
              </div>

              <button
                onClick={() => setShowConfirmarSolicitacaoModal(true)}
                disabled={limiteNovoSolicitacao <= limiteAtualSolicitacao}
                className="w-full bg-[#428177] text-white py-4 rounded-xl font-bold text-lg hover:bg-[#356860] shadow-lg disabled:opacity-30 transition-all uppercase tracking-widest"
              >
                Submeter para Análise Central
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modais de Edição e Confirmação Preservados... */}
      {showEditModal && selectedCooperativa && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-8 max-w-md w-full mx-4 shadow-2xl">
            <h3 className="text-gray-900 font-bold text-xl mb-6">Redefinir Limite Operacional</h3>
            <div className="mb-6 font-medium">
              <label className="text-[10px] text-gray-400 font-bold uppercase mb-1 block">Unidade Selecionada</label>
              <p className="text-gray-900">{selectedCooperativa.nome}</p>
            </div>
            <div className="mb-8">
              <label className="text-xs font-bold text-gray-600 mb-1 block">Novo Montante de Crédito</label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#428177]" />
                <input type="number" value={novoLimite} onChange={(e) => setNovoLimite(e.target.value)} className="w-full pl-10 pr-4 py-3 border rounded-xl font-parkinsans font-bold focus:ring-2 focus:ring-[#428177] outline-none" />
              </div>
            </div>
            <div className="flex gap-3 font-bold">
              <button onClick={handleSalvarLimite} className="flex-1 bg-[#428177] text-white py-3 rounded-xl hover:bg-[#356860]">Confirmar</button>
              <button onClick={() => setShowEditModal(false)} className="flex-1 bg-gray-100 text-gray-700 py-3 rounded-xl hover:bg-gray-200">Cancelar</button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Sucesso */}
      {showSucessoSolicitacaoModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-8 max-w-md w-full mx-4 text-center shadow-2xl">
            <div className="w-20 h-20 bg-green-50 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
              <Check className="w-10 h-10" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-2">Protocolo Registrado</h3>
            <p className="text-gray-500 font-medium mb-8 italic">Sua solicitação de R$ {limiteNovoSolicitacao.toLocaleString()} foi encaminhada para a mesa de crédito da Central.</p>
            <button onClick={() => { setShowSucessoSolicitacaoModal(false); onTabChange?.('utilizacao'); }} className="w-full bg-gray-900 text-white py-3 rounded-xl font-bold uppercase tracking-widest">Entendido</button>
          </div>
        </div>
      )}
    </div>
  );
}