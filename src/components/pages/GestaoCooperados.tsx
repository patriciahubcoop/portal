import { SearchNormal1, Add, Eye, DocumentText, CloseCircle, DocumentDownload } from 'iconsax-react';
import { useState, useEffect } from 'react';
import { supabase } from '../../../lib/supabase';

type Cooperado = {
  id: string; // UUID
  nome: string;
  email: string;
  cpf: string;
  cooperativa: string;
  cooperativaId: string; // UUID da cooperativa
  tipo: string;
  funcao: string;
  paId: string | null;   // UUID da PA
  paNome: string;
  hasOverdueInvoices: boolean;
};

type FaturaAtrasada = {
  id: string;
  vencimento: string;
  valor: number;
  diasAtraso: number;
};

type GestaoCooperadosProps = {
  onViewUser: (userId: string) => void;
  onViewFaturas?: (userId: string) => void;
  isCooperativaUser?: boolean;
  cooperativaNome?: string;
  cooperativaId?: number | null;
  isPAUser?: boolean;
  paNome?: string;
  paId?: number | null;
  activeTab?: 'listagem' | 'cadastro';
  onTabChange?: (tab: 'listagem' | 'cadastro') => void;
};

const SELECT_STYLE = "appearance-none w-full min-h-[40px] px-3 py-2 pr-10 rounded-[8px] border border-[#E5E7EB] text-sm font-raleway text-[#6B7280] focus:outline-none focus:border-[#428177] focus:ring-1 focus:ring-[#428177] bg-white";

export function GestaoCooperados({
  onViewUser,
  onViewFaturas,
  isCooperativaUser = false,
  cooperativaNome = "",
  cooperativaId = null,
  isPAUser = false,
  paNome = "",
  paId = null,
  activeTab = 'listagem',
  onTabChange,
}: GestaoCooperadosProps) {
  const [cooperados, setCooperados] = useState<Cooperado[]>([]);
  const [loading, setLoading] = useState(true);

  // Filtros
  const [searchNome, setSearchNome] = useState("");
  const [searchCPF, setSearchCPF] = useState("");
  const [cooperativaFilter, setCooperativaFilter] = useState("todas");
  const [paFilter, setPaFilter] = useState("todos");
  const [tipoFilter, setTipoFilter] = useState("todos");
  const [funcaoFilter, setFuncaoFilter] = useState("todas");

  // Listas para os selects de filtro
  const [listaCooperativas, setListaCooperativas] = useState<{id: string, nome: string}[]>([]);
  const [listaPas, setListaPas] = useState<{id: string, nome: string}[]>([]);

  // Modal faturas atrasadas
  const [showFaturasModal, setShowFaturasModal] = useState(false);
  const [selectedCooperado, setSelectedCooperado] = useState<Cooperado | null>(null);
  const [faturasAtrasadas, setFaturasAtrasadas] = useState<FaturaAtrasada[]>([]);
  const [loadingFaturas, setLoadingFaturas] = useState(false);

  // Cadastro
  const [cadNome, setCadNome] = useState("");
  const [cadCPF, setCadCPF] = useState("");
  const [cadEmail, setCadEmail] = useState("");
  const [cadTelefone, setCadTelefone] = useState("");
  const [cadCooperativaId, setCadCooperativaId] = useState("");
  const [cadPaId, setCadPaId] = useState("");
  const [cadTipo, setCadTipo] = useState("");
  const [cadFuncao, setCadFuncao] = useState("");
  const [cadConta, setCadConta] = useState("");
  const [savingCad, setSavingCad] = useState(false);

  useEffect(() => {
    fetchCooperados();
    fetchListaCooperativas();
    fetchListaPas();
  }, [isCooperativaUser, cooperativaId, isPAUser, paId]);

  const fetchCooperados = async () => {
    setLoading(true);
    try {
      let query = supabase
        .from('cooperados')
        .select(`
          id, nome, email, cpf, tipo, funcao, status,
          cooperativa_id, pa_id,
          cooperativas(nome),
          pas(nome)
        `)
        .order('nome', { ascending: true });

      // Filtro por hierarquia
      if (isPAUser && paId) {
        // PA vê apenas seus cooperados — cooperados.pa_id é UUID, precisamos do UUID da PA
        const { data: paData } = await supabase
          .from('pas').select('id').eq('pa_id', paId).single();
        if (paData) query = query.eq('pa_id', paData.id);
      } else if (isCooperativaUser && cooperativaId) {
        const { data: coopData } = await supabase
          .from('cooperativas').select('id').eq('cooperativa_id', cooperativaId).single();
        if (coopData) query = query.eq('cooperativa_id', coopData.id);
      }

      const { data, error } = await query;
      if (error) throw error;

      if (data) {
        // Verificar quais cooperados têm faturas em atraso via cartoes → faturas
        const ids = data.map(c => c.id);
        const { data: faturasVencidas } = await supabase
          .from('faturas')
          .select('cartao_id, cartoes(cooperado_id)')
          .eq('status', 'vencida')
          .gt('dias_atraso', 0);

        const cooperadosComAtraso = new Set(
          (faturasVencidas || [])
            .map((f: any) => f.cartoes?.cooperado_id)
            .filter(Boolean)
        );

        setCooperados(data.map((c: any) => ({
          id: c.id,
          nome: c.nome,
          email: c.email ?? '',
          cpf: c.cpf,
          cooperativa: c.cooperativas?.nome ?? '—',
          cooperativaId: c.cooperativa_id ?? '',
          tipo: c.tipo ?? '—',
          funcao: c.funcao ?? '—',
          paId: c.pa_id ?? null,
          paNome: c.pas?.nome ?? '—',
          hasOverdueInvoices: cooperadosComAtraso.has(c.id),
        })));
      }
    } catch (err: any) {
      console.error('Erro ao buscar cooperados:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchListaCooperativas = async () => {
    const { data } = await supabase.from('cooperativas').select('id, nome').order('nome');
    if (data) setListaCooperativas(data);
  };

  const fetchListaPas = async () => {
    let query = supabase.from('pas').select('id, nome').order('nome');
    if (isCooperativaUser && cooperativaId) {
      query = query.eq('cooperativa_id', cooperativaId);
    }
    const { data } = await query;
    if (data) setListaPas(data);
  };

  const fetchFaturasAtrasadas = async (cooperadoId: string) => {
    setLoadingFaturas(true);
    try {
      // Busca cartões do cooperado
      const { data: cartoes } = await supabase
        .from('cartoes').select('id').eq('cooperado_id', cooperadoId);
      if (!cartoes?.length) return;

      const cartaoIds = cartoes.map(c => c.id);
      const { data: faturas } = await supabase
        .from('faturas')
        .select('id, data_vencimento, valor_total, dias_atraso')
        .in('cartao_id', cartaoIds)
        .eq('status', 'vencida')
        .gt('dias_atraso', 0)
        .order('dias_atraso', { ascending: false });

      setFaturasAtrasadas((faturas || []).map(f => ({
        id: f.id,
        vencimento: new Date(f.data_vencimento).toLocaleDateString('pt-BR'),
        valor: Number(f.valor_total),
        diasAtraso: f.dias_atraso,
      })));
    } catch (err: any) {
      console.error('Erro ao buscar faturas:', err.message);
    } finally {
      setLoadingFaturas(false);
    }
  };

  const handleViewFaturasClick = async (cooperado: Cooperado) => {
    if (cooperado.hasOverdueInvoices) {
      setSelectedCooperado(cooperado);
      setShowFaturasModal(true);
      await fetchFaturasAtrasadas(cooperado.id);
    } else {
      if (onViewFaturas) onViewFaturas(cooperado.id);
    }
  };

  const handleCadastrar = async () => {
    if (!cadNome || !cadCPF) return alert('Nome e CPF são obrigatórios');
    setSavingCad(true);
    try {
      const { error } = await supabase.from('cooperados').insert([{
        nome: cadNome,
        cpf: cadCPF.replace(/\D/g, ''),
        email: cadEmail || null,
        telefone: cadTelefone || null,
        cooperativa_id: cadCooperativaId || null,
        pa_id: cadPaId || null,
        tipo: cadTipo || null,
        funcao: cadFuncao || null,
        conta: cadConta || null,
        status: 'ativo',
        data_cadastro: new Date().toISOString().split('T')[0],
      }]);
      if (error) throw error;
      alert('Cooperado cadastrado com sucesso!');
      setCadNome(""); setCadCPF(""); setCadEmail(""); setCadTelefone("");
      setCadCooperativaId(""); setCadPaId(""); setCadTipo(""); setCadFuncao(""); setCadConta("");
      onTabChange?.('listagem');
      fetchCooperados();
    } catch (err: any) {
      alert('Erro ao cadastrar: ' + err.message);
    } finally {
      setSavingCad(false);
    }
  };

  const handleLimparFiltros = () => {
    setSearchNome(""); setSearchCPF("");
    setCooperativaFilter("todas"); setPaFilter("todos");
    setTipoFilter("todos"); setFuncaoFilter("todas");
  };

  const hasActiveFilters = searchNome || searchCPF || cooperativaFilter !== 'todas'
    || paFilter !== 'todos' || tipoFilter !== 'todos' || funcaoFilter !== 'todas';

  // Aplicar filtros localmente
  const filteredCooperados = cooperados.filter(c => {
    if (searchNome && !c.nome.toLowerCase().includes(searchNome.toLowerCase())) return false;
    if (searchCPF && !c.cpf.replace(/\D/g, '').includes(searchCPF.replace(/\D/g, ''))) return false;
    if (cooperativaFilter !== 'todas' && c.cooperativa !== cooperativaFilter) return false;
    if (paFilter !== 'todos' && c.paNome !== paFilter) return false;
    if (tipoFilter !== 'todos' && c.tipo !== tipoFilter) return false;
    if (funcaoFilter !== 'todas' && c.funcao !== funcaoFilter) return false;
    return true;
  });

  const funcaoColor = (funcao: string) => {
    if (funcao === 'Multiplo' || funcao === 'multiplo') return 'bg-blue-100 text-blue-700';
    if (funcao === 'Credito' || funcao === 'credito') return 'bg-green-100 text-green-700';
    return 'bg-purple-100 text-purple-700';
  };

  const valorTotalAtrasado = faturasAtrasadas.reduce((s, f) => s + f.valor, 0);

  // ─── ABA CADASTRO ────────────────────────────────────────────────────────────
  if (activeTab === 'cadastro') {
    return (
      <div className="space-y-6 mt-[40px]">
        <div className="bg-white rounded-lg border border-[#E8EDF2] p-6 shadow-sm">
          <h3 className="font-parkinsans font-bold text-gray-900 mb-6">Cadastrar Novo Cooperado</h3>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-gray-700 mb-2">Nome Completo *</label>
                <input value={cadNome} onChange={e => setCadNome(e.target.value)}
                  className="w-full min-h-[40px] px-3 py-2 rounded-[8px] outline outline-1 outline-[#D1D5DC] text-sm font-raleway focus:outline-2 focus:outline-[#428177]"
                  placeholder="Digite o nome completo" />
              </div>
              <div>
                <label className="block text-sm text-gray-700 mb-2">CPF *</label>
                <input value={cadCPF} onChange={e => setCadCPF(e.target.value)}
                  className="w-full min-h-[40px] px-3 py-2 rounded-[8px] outline outline-1 outline-[#D1D5DC] text-sm font-raleway focus:outline-2 focus:outline-[#428177]"
                  placeholder="000.000.000-00" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-gray-700 mb-2">Email</label>
                <input value={cadEmail} onChange={e => setCadEmail(e.target.value)} type="email"
                  className="w-full min-h-[40px] px-3 py-2 rounded-[8px] outline outline-1 outline-[#D1D5DC] text-sm font-raleway focus:outline-2 focus:outline-[#428177]"
                  placeholder="email@exemplo.com" />
              </div>
              <div>
                <label className="block text-sm text-gray-700 mb-2">Telefone</label>
                <input value={cadTelefone} onChange={e => setCadTelefone(e.target.value)}
                  className="w-full min-h-[40px] px-3 py-2 rounded-[8px] outline outline-1 outline-[#D1D5DC] text-sm font-raleway focus:outline-2 focus:outline-[#428177]"
                  placeholder="(00) 00000-0000" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {!isCooperativaUser && (
                <div>
                  <label className="block text-sm text-gray-700 mb-2">Cooperativa</label>
                  <select value={cadCooperativaId} onChange={e => setCadCooperativaId(e.target.value)} className={SELECT_STYLE}>
                    <option value="">Selecione...</option>
                    {listaCooperativas.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
                  </select>
                </div>
              )}
              <div>
                <label className="block text-sm text-gray-700 mb-2">PA</label>
                <select value={cadPaId} onChange={e => setCadPaId(e.target.value)} className={SELECT_STYLE}>
                  <option value="">Selecione...</option>
                  {listaPas.map(p => <option key={p.id} value={p.id}>{p.nome}</option>)}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm text-gray-700 mb-2">Tipo</label>
                <select value={cadTipo} onChange={e => setCadTipo(e.target.value)} className={SELECT_STYLE}>
                  <option value="">Selecione...</option>
                  <option value="Titular">Titular</option>
                  <option value="Adicional">Adicional</option>
                </select>
              </div>
              <div>
                <label className="block text-sm text-gray-700 mb-2">Função</label>
                <select value={cadFuncao} onChange={e => setCadFuncao(e.target.value)} className={SELECT_STYLE}>
                  <option value="">Selecione...</option>
                  <option value="Multiplo">Múltiplo</option>
                  <option value="Credito">Crédito</option>
                  <option value="Debito">Débito</option>
                </select>
              </div>
              <div>
                <label className="block text-sm text-gray-700 mb-2">Conta</label>
                <input value={cadConta} onChange={e => setCadConta(e.target.value)}
                  className="w-full min-h-[40px] px-3 py-2 rounded-[8px] outline outline-1 outline-[#D1D5DC] text-sm font-raleway focus:outline-2 focus:outline-[#428177]"
                  placeholder="Número da conta" />
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button onClick={() => onTabChange?.('listagem')}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm">
                Cancelar
              </button>
              <button onClick={handleCadastrar} disabled={savingCad}
                className="px-6 py-2 bg-[#428177] text-white rounded-lg hover:bg-[#356860] transition-colors font-parkinsans font-bold text-sm disabled:opacity-50">
                {savingCad ? 'Cadastrando...' : 'Cadastrar Cooperado'}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ─── ABA LISTAGEM ─────────────────────────────────────────────────────────────
  return (
    <div className="space-y-6 pt-[32px]">
      {/* FilterBar */}
      <div className="bg-white rounded-lg border border-[#E8EDF2] p-6 shadow-sm">
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm text-[#6B7280] mb-2 font-raleway">Nome do Cooperado</label>
              <input type="text" placeholder="Digite o nome do cooperado"
                className="w-full min-h-[40px] px-3 py-2 rounded-[8px] border border-[#E5E7EB] text-sm font-raleway focus:outline-none focus:border-[#428177] focus:ring-1 focus:ring-[#428177]"
                value={searchNome} onChange={e => setSearchNome(e.target.value)} />
            </div>
            <div>
              <label className="block text-sm text-[#6B7280] mb-2 font-raleway">CPF / CNPJ</label>
              <input type="text" placeholder="Digite CPF ou CNPJ"
                className="w-full min-h-[40px] px-3 py-2 rounded-[8px] border border-[#E5E7EB] text-sm font-raleway focus:outline-none focus:border-[#428177] focus:ring-1 focus:ring-[#428177]"
                value={searchCPF} onChange={e => setSearchCPF(e.target.value)} />
            </div>
            {!isCooperativaUser && (
              <div>
                <label className="block text-sm text-[#6B7280] mb-2 font-raleway">Cooperativa</label>
                <select value={cooperativaFilter} onChange={e => setCooperativaFilter(e.target.value)} className={SELECT_STYLE}>
                  <option value="todas">Todas as Cooperativas</option>
                  {listaCooperativas.map(c => <option key={c.id} value={c.nome}>{c.nome}</option>)}
                </select>
              </div>
            )}
          </div>
          <div className="grid grid-cols-3 gap-4">
            {!isPAUser && (
              <div>
                <label className="block text-sm text-[#6B7280] mb-2 font-raleway">PA</label>
                <select value={paFilter} onChange={e => setPaFilter(e.target.value)} className={SELECT_STYLE}>
                  <option value="todos">Todos os PAs</option>
                  {listaPas.map(p => <option key={p.id} value={p.nome}>{p.nome}</option>)}
                </select>
              </div>
            )}
            <div>
              <label className="block text-sm text-[#6B7280] mb-2 font-raleway">Tipo</label>
              <select value={tipoFilter} onChange={e => setTipoFilter(e.target.value)} className={SELECT_STYLE}>
                <option value="todos">Todos os Tipos</option>
                <option value="Titular">Titular</option>
                <option value="Adicional">Adicional</option>
              </select>
            </div>
            <div>
              <label className="block text-sm text-[#6B7280] mb-2 font-raleway">Função</label>
              <select value={funcaoFilter} onChange={e => setFuncaoFilter(e.target.value)} className={SELECT_STYLE}>
                <option value="todas">Todas as Funções</option>
                <option value="Multiplo">Múltiplo</option>
                <option value="Credito">Crédito</option>
                <option value="Debito">Débito</option>
              </select>
            </div>
          </div>
          <div className="flex items-center justify-end gap-3 pt-2">
            <button onClick={handleLimparFiltros} disabled={!hasActiveFilters}
              className="px-5 py-2.5 border border-[#D1D5DC] text-[#6B7280] rounded-[8px] hover:bg-gray-50 transition-colors text-sm font-raleway disabled:opacity-50 disabled:cursor-not-allowed">
              Limpar Filtros
            </button>
            <button className="flex items-center gap-2 px-5 py-2.5 bg-[#428177] text-white rounded-[8px] hover:bg-[#356860] transition-colors text-sm font-raleway">
              <DocumentDownload className="w-4 h-4" />
              Exportar Relatório
            </button>
          </div>
        </div>
      </div>

      {/* Info Header */}
      {(isPAUser || isCooperativaUser) && (
        <div className="bg-[#428177]/10 border border-[#428177]/20 rounded-lg px-4 py-3">
          <p className="text-sm text-[#364153] font-raleway">
            Exibindo <span className="font-semibold text-[#428177]">{filteredCooperados.length}</span> cooperado(s){' '}
            {isPAUser ? `do ${paNome}` : `da ${cooperativaNome}`}
          </p>
        </div>
      )}

      {/* Tabela */}
      <div className="bg-white rounded-lg border border-[#E8EDF2] overflow-hidden shadow-sm">
        {loading ? (
          <div className="p-12 flex justify-center">
            <div className="w-8 h-8 border-4 border-[#428177] border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50">
                <th className="px-6 py-4 text-left text-xs text-gray-600 uppercase tracking-wide">Nome</th>
                <th className="px-6 py-4 text-left text-xs text-gray-600 uppercase tracking-wide">CPF</th>
                {!isCooperativaUser && (
                  <th className="px-6 py-4 text-left text-xs text-gray-600 uppercase tracking-wide">Cooperativa</th>
                )}
                {!isPAUser && (
                  <th className="px-6 py-4 text-left text-xs text-gray-600 uppercase tracking-wide">PA</th>
                )}
                <th className="px-6 py-4 text-left text-xs text-gray-600 uppercase tracking-wide">Tipo</th>
                <th className="px-6 py-4 text-left text-xs text-gray-600 uppercase tracking-wide">Função</th>
                <th className="px-6 py-4 text-right text-xs text-gray-600 uppercase tracking-wide">Ações</th>
              </tr>
            </thead>
            <tbody>
              {filteredCooperados.map((cooperado, index) => (
                <tr key={cooperado.id}
                  className={`border-b border-gray-100 hover:bg-gray-50 transition-colors ${index === filteredCooperados.length - 1 ? 'border-b-0' : ''}`}>
                  <td className="px-6 py-4">
                    <div className="flex flex-col">
                      <span className="text-gray-900">{cooperado.nome}</span>
                      <span className="text-sm text-gray-500">{cooperado.email}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-gray-900 font-mono text-sm">{cooperado.cpf}</span>
                  </td>
                  {!isCooperativaUser && (
                    <td className="px-6 py-4"><span className="text-gray-900">{cooperado.cooperativa}</span></td>
                  )}
                  {!isPAUser && (
                    <td className="px-6 py-4"><span className="text-sm text-gray-600">{cooperado.paNome}</span></td>
                  )}
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-gray-100 text-gray-700">
                      {cooperado.tipo}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm ${funcaoColor(cooperado.funcao)}`}>
                      {cooperado.funcao}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      {cooperado.hasOverdueInvoices && (
                        <button onClick={() => handleViewFaturasClick(cooperado)}
                          className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-red-50 hover:bg-red-100 transition-colors"
                          title="Faturas em Atraso">
                          <DocumentText className="w-4 h-4 text-red-600" />
                        </button>
                      )}
                      <button onClick={() => onViewUser(cooperado.id)}
                        className="inline-flex items-center justify-center w-8 h-8 rounded-lg hover:bg-gray-100 transition-colors"
                        title="Ver Detalhes">
                        <Eye className="w-5 h-5 text-gray-600" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {!loading && filteredCooperados.length === 0 && (
          <div className="px-6 py-12 text-center">
            <p className="text-gray-500">Nenhum cooperado encontrado.</p>
          </div>
        )}
      </div>

      {/* Modal Faturas Atrasadas */}
      {showFaturasModal && selectedCooperado && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full shadow-xl">
            <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
              <div>
                <h3 className="text-gray-900 font-parkinsans font-bold">Faturas em Atraso</h3>
                <p className="text-sm text-gray-600 mt-1">{selectedCooperado.nome} — {selectedCooperado.cpf}</p>
              </div>
              <button onClick={() => { setShowFaturasModal(false); setSelectedCooperado(null); setFaturasAtrasadas([]); }}
                className="text-gray-400 hover:text-gray-600 transition-colors">
                <CloseCircle className="w-6 h-6" />
              </button>
            </div>
            <div className="px-6 py-6 space-y-6">
              <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 flex items-start gap-3">
                <div className="w-5 h-5 bg-red-500 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-white text-xs font-bold">!</span>
                </div>
                <div>
                  <p className="text-sm text-red-800 font-medium">
                    {loadingFaturas ? 'Carregando...' : `Este cooperado possui ${faturasAtrasadas.length} fatura(s) em atraso`}
                  </p>
                  <p className="text-xs text-red-700 mt-1">É possível gerar um boleto único consolidado para facilitar o pagamento.</p>
                </div>
              </div>

              {loadingFaturas ? (
                <div className="flex justify-center py-4">
                  <div className="w-6 h-6 border-4 border-[#428177] border-t-transparent rounded-full animate-spin" />
                </div>
              ) : (
                <div className="space-y-3">
                  <h4 className="text-sm font-parkinsans font-bold text-gray-700 uppercase tracking-wide">Faturas Vencidas</h4>
                  {faturasAtrasadas.map(fatura => (
                    <div key={fatura.id} className="bg-gray-50 border border-gray-200 rounded-lg px-4 py-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="flex items-center gap-3">
                            <span className="text-sm font-bold text-gray-900">{fatura.id}</span>
                            <span className="px-2 py-0.5 bg-red-100 text-red-700 text-xs rounded-full">
                              {fatura.diasAtraso} dias de atraso
                            </span>
                          </div>
                          <p className="text-xs text-gray-600 mt-1">Vencimento: {fatura.vencimento}</p>
                        </div>
                        <p className="text-gray-900 font-bold">
                          R$ {fatura.valor.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="bg-[#428177]/10 border border-[#428177]/30 rounded-lg px-4 py-4">
                <div className="flex items-center justify-between">
                  <span className="text-gray-700 font-parkinsans font-bold">Valor Total em Atraso</span>
                  <span className="text-[#428177] font-parkinsans font-extrabold text-xl">
                    R$ {valorTotalAtrasado.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </span>
                </div>
              </div>
            </div>
            <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between gap-3">
              <button onClick={() => {
                setShowFaturasModal(false); setSelectedCooperado(null); setFaturasAtrasadas([]);
                if (onViewFaturas && selectedCooperado) onViewFaturas(selectedCooperado.id);
              }} className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm">
                Ver Todas as Faturas
              </button>
              <button onClick={() => { alert('Gerando boleto único consolidado...'); setShowFaturasModal(false); setSelectedCooperado(null); setFaturasAtrasadas([]); }}
                className="flex items-center gap-2 px-6 py-2.5 bg-[#428177] text-white rounded-lg hover:bg-[#356860] transition-colors font-parkinsans font-bold">
                <DocumentText className="w-5 h-5" />
                Gerar Boleto Único
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function getGestaoCooperadosTabs() {
  return [
    { id: 'listagem', label: 'Listagem de Cooperados' },
    { id: 'cadastro', label: 'Cadastro de Cooperado' }
  ];
}
