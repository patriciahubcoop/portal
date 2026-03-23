import { useState, useEffect } from 'react';
import { 
  SearchNormal1, 
  ArrowCircleDown, 
  ArrowCircleUp, 
  Clock, 
  DocumentText, 
  TickCircle, 
  CloseCircle 
} from 'iconsax-react';
import { supabase } from '../../../lib/supabase';

// Tipagem atualizada para bater com o banco
type Lancamento = {
  id: string; // UUID no banco
  data_hora: string;
  operacao: 'Credito' | 'Debito' | 'Antecipacao';
  categoria: string;
  cartao_id: string;
  valor: number;
  motivo: string;
  solicitante_nome: string;
  responsavel_logado: string;
  status: 'Concluído' | 'Pendente' | 'Cancelado';
  // Campos vindos do JOIN
  cartoes?: {
    numero: string;
    cooperados: {
      nome: string;
      cooperativas: { nome: string; cooperativa_id: number };
      pas: { nome: string; pa_id: number };
    };
  };
};

type ModalType = 'credito' | 'debito' | 'antecipacao-compras' | 'antecipacao-fatura' | null;

type LancamentosProps = {
  isCooperativaUser?: boolean;
  cooperativaId?: number | null;
  cooperativaNome?: string;
  isPAUser?: boolean;
  paId?: number | null;
  paNome?: string;
  usuarioLogadoNome?: string; // Nome do usuário vindo do App.tsx
};

export function Lancamentos({ 
  isCooperativaUser = false, 
  cooperativaId = null,
  cooperativaNome = "",
  isPAUser = false,
  paId = null,
  paNome = "",
  usuarioLogadoNome = "Usuário Logado"
}: LancamentosProps) {
  const [lancamentos, setLancamentos] = useState<Lancamento[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('todas');
  const [activeModal, setActiveModal] = useState<ModalType>(null);
  
  // Form states
  const [categoria, setCategoria] = useState('Fatura');
  const [valorTotal, setValorTotal] = useState('');
  const [idCartao, setIdCartao] = useState('');
  const [quemSolicitou, setQuemSolicitou] = useState('');
  const [motivo, setMotivo] = useState('');
  const [numParcelas, setNumParcelas] = useState('1');

  useEffect(() => {
    fetchLancamentos();
  }, [cooperativaId, paId]);

  async function fetchLancamentos() {
    try {
      setLoading(true);
      // Query com JOIN para pegar dados do cartão e do portador
      let query = supabase
        .from('lancamentos_manuais')
        .select(`
          *,
          cartoes (
            numero,
            cooperados (
              nome,
              cooperativas (nome, cooperativa_id),
              pas (nome, pa_id)
            )
          )
        `)
        .order('data_hora', { ascending: false });

      // Filtros de Hierarquia
      if (isPAUser && paId) {
        query = query.eq('cartoes.cooperados.pa_id', paId);
      } else if (isCooperativaUser && cooperativaId) {
        query = query.eq('cartoes.cooperados.cooperativa_id', cooperativaId);
      }

      const { data, error } = await query;

      if (error) throw error;
      setLancamentos(data || []);
    } catch (error) {
      console.error('Erro ao carregar lançamentos:', error);
    } finally {
      setLoading(false);
    }
  }

  const filteredLancamentos = lancamentos.filter((l) => {
    const searchLower = searchTerm.toLowerCase();
    const matchesSearch =
      l.cartao_id?.toLowerCase().includes(searchLower) ||
      l.cartoes?.numero.includes(searchTerm) ||
      l.solicitante_nome?.toLowerCase().includes(searchLower) ||
      l.responsavel_logado?.toLowerCase().includes(searchLower);

    const matchesCategory = categoryFilter === 'todas' || l.categoria === categoryFilter;

    return matchesSearch && matchesCategory;
  });

  const handleCloseModal = () => {
    setActiveModal(null);
    setCategoria('Fatura');
    setValorTotal('');
    setIdCartao('');
    setQuemSolicitou('');
    setMotivo('');
    setNumParcelas('1');
  };

  const handleConfirmarLancamento = async () => {
    if (!idCartao || !valorTotal) {
      alert("Por favor, preencha o ID do cartão e o valor.");
      return;
    }

    try {
      setSaving(true);
      
      // Define a operação com base no modal
      let op: 'Credito' | 'Debito' | 'Antecipacao' = 'Credito';
      if (activeModal === 'debito') op = 'Debito';
      if (activeModal?.includes('antecipacao')) op = 'Antecipacao';

      const { error } = await supabase
        .from('lancamentos_manuais')
        .insert([{
          cartao_id: idCartao,
          operacao: op,
          categoria: activeModal?.includes('antecipacao') ? (activeModal === 'antecipacao-compras' ? 'Antecipação Parc. Compras' : 'Antecipação Parc. Fatura') : categoria,
          valor: parseFloat(valorTotal.replace('.', '').replace(',', '.')),
          motivo: motivo,
          solicitante_nome: quemSolicitou,
          responsavel_logado: usuarioLogadoNome,
          status: 'Concluído',
          data_hora: new Date().toISOString()
        }]);

      if (error) throw error;

      alert('Lançamento realizado com sucesso!');
      fetchLancamentos();
      handleCloseModal();
    } catch (error: any) {
      alert('Erro ao realizar lançamento: ' + error.message);
    } finally {
      setSaving(false);
    }
  };

  const getOperacaoBadgeStyle = (operacao: string) => {
    const styles = {
      Credito: 'bg-green-50 text-green-700 border-green-200',
      Debito: 'bg-red-50 text-red-700 border-red-200',
      Antecipacao: 'bg-blue-50 text-blue-700 border-blue-200',
    };
    return styles[operacao as keyof typeof styles] || 'bg-gray-50 text-gray-700 border-gray-200';
  };

  return (
    <div>
      {/* Quick Action Cards */}
      <div className="grid grid-cols-4 gap-4 mt-[40px] mb-[40px]">
        <button onClick={() => setActiveModal('credito')} className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 hover:shadow-md hover:border-[#428177] transition-all text-left group">
          <div className="flex flex-col items-start gap-3">
            <div className="w-12 h-12 bg-green-50 rounded-full flex items-center justify-center group-hover:bg-green-100 transition-colors">
              <ArrowCircleDown className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <h3 className="text-gray-900 mb-1">Novo Lançamento a Crédito</h3>
              <p className="text-gray-500 text-sm">Pagamento já realizado / Estorno</p>
            </div>
          </div>
        </button>

        <button onClick={() => setActiveModal('debito')} className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 hover:shadow-md hover:border-[#428177] transition-all text-left group">
          <div className="flex flex-col items-start gap-3">
            <div className="w-12 h-12 bg-red-50 rounded-full flex items-center justify-center group-hover:bg-red-100 transition-colors">
              <ArrowCircleUp className="w-6 h-6 text-red-600" />
            </div>
            <div>
              <h3 className="text-gray-900 mb-1">Novo Lançamento a Débito</h3>
              <p className="text-gray-500 text-sm">Cobrança / Dívida nova</p>
            </div>
          </div>
        </button>

        <button onClick={() => setActiveModal('antecipacao-compras')} className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 hover:shadow-md hover:border-[#428177] transition-all text-left group">
          <div className="flex flex-col items-start gap-3">
            <div className="w-12 h-12 bg-blue-50 rounded-full flex items-center justify-center group-hover:bg-blue-100 transition-colors">
              <Clock className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <h3 className="text-gray-900 mb-1">Nova Antecipação de Compras</h3>
              <p className="text-gray-500 text-sm">Adiantar parcelas de compras</p>
            </div>
          </div>
        </button>

        <button onClick={() => setActiveModal('antecipacao-fatura')} className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 hover:shadow-md hover:border-[#428177] transition-all text-left group">
          <div className="flex flex-col items-start gap-3">
            <div className="w-12 h-12 bg-purple-50 rounded-full flex items-center justify-center group-hover:bg-purple-100 transition-colors">
              <DocumentText className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <h3 className="text-gray-900 mb-1">Nova Antecipação de Fatura</h3>
              <p className="text-gray-500 text-sm">Adiantar refinanciamento</p>
            </div>
          </div>
        </button>
      </div>

      {/* Main Card */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <div className="mb-4">
            <h2 className="text-gray-900 mb-1">Central de Lançamentos</h2>
            <p className="text-gray-500 text-sm">Gestão de créditos, débitos e antecipações manuais.</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex-1 relative">
              <SearchNormal1 className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Buscar Cartão, ID ou Solicitante..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full min-h-[40px] pl-10 pr-4 py-2 rounded-[8px] outline outline-1 outline-[#D1D5DC] text-sm focus:outline-[#428177]"
              />
            </div>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="appearance-none min-h-[40px] px-3 py-2 pr-12 rounded-[8px] outline outline-1 outline-[#D1D5DC] text-sm focus:outline-[#428177] bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTYiIGhlaWdodD0iMTYiIHZpZXdCb3g9IjAgMCAxNiAxNiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHBhdGggZD0iTTQgNkw4IDEwTDEyIDYiIHN0cm9rZT0iIzlDQTNCRiIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiLz4KPC9zdmc+Cg==')] bg-[length:16px_16px] bg-[position:right_12px_center] bg-no-repeat"
            >
              <option value="todas">Todas as Categorias</option>
              <option value="Anuidade">Anuidade</option>
              <option value="Fatura">Fatura</option>
              <option value="Antecipação Parc. Compras">Antecipação Parc. Compras</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-12 text-center text-gray-500">Carregando lançamentos...</div>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50 text-left">
                  <th className="px-6 py-3 text-gray-900 text-sm">Data/Hora</th>
                  <th className="px-6 py-3 text-gray-900 text-sm">Operação</th>
                  <th className="px-6 py-3 text-gray-900 text-sm">Categoria</th>
                  <th className="px-6 py-3 text-gray-900 text-sm">Detalhes do Cartão</th>
                  <th className="px-6 py-3 text-gray-900 text-sm">Coop/PA</th>
                  <th className="px-6 py-3 text-gray-900 text-sm">Valor</th>
                  <th className="px-6 py-3 text-gray-900 text-sm">Auditoria</th>
                  <th className="px-6 py-3 text-gray-900 text-sm">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredLancamentos.map((l) => (
                  <tr key={l.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 text-gray-500 text-sm">
                      {new Date(l.data_hora).toLocaleString('pt-BR')}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex px-2 py-1 rounded-md text-xs border ${getOperacaoBadgeStyle(l.operacao)}`}>
                        {l.operacao}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-gray-700">{l.categoria}</td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="text-gray-700">{l.cartoes?.numero || 'N/A'}</span>
                        <span className="text-gray-500 text-sm">ID: {l.cartao_id}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="text-gray-700">{l.cartoes?.cooperados?.cooperativas?.nome || cooperativaNome}</span>
                        <span className="text-gray-500 text-sm">{l.cartoes?.cooperados?.pas?.nome || paNome}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-900">
                      {l.valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <div className="flex flex-col">
                        <span className="text-gray-700">Realizado: {l.responsavel_logado}</span>
                        {l.solicitante_nome && <span className="text-gray-500">Solicitado: {l.solicitante_nome}</span>}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-green-700">
                        <TickCircle className="w-4 h-4" />
                        <span className="text-sm">{l.status}</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {!loading && filteredLancamentos.length === 0 && (
            <div className="p-12 text-center text-gray-500">Nenhum lançamento encontrado.</div>
          )}
        </div>
      </div>

      {/* Modals */}
      {activeModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto custom-scrollbar">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-gray-900 mb-1">
                    {activeModal === 'credito' && 'Novo Lançamento a Crédito'}
                    {activeModal === 'debito' && 'Novo Lançamento a Débito'}
                    {activeModal === 'antecipacao-compras' && 'Antecipação de Parcela de Compras'}
                    {activeModal === 'antecipacao-fatura' && 'Antecipação de Parcelamento de Fatura'}
                  </h2>
                  <p className={`text-sm ${activeModal === 'credito' ? 'text-green-600' : activeModal === 'debito' ? 'text-red-600' : 'text-blue-600'}`}>
                    {activeModal === 'credito' && 'O portador JÁ realizou o pagamento.'}
                    {activeModal === 'debito' && 'O portador AINDA IRÁ pagar (Cobrança).'}
                    {activeModal?.includes('antecipacao') && 'Ajuste de parcelas futuras.'}
                  </p>
                </div>
                <button onClick={handleCloseModal} className="text-gray-400 hover:text-gray-600">
                  <CloseCircle className="w-6 h-6" />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-700 text-sm mb-2">Categoria</label>
                  {!activeModal?.includes('antecipacao') ? (
                    <select
                      value={categoria}
                      onChange={(e) => setCategoria(e.target.value)}
                      className="w-full px-4 py-2 border rounded-md focus:ring-2 focus:ring-[#428177]"
                    >
                      <option value="Fatura">Fatura</option>
                      <option value="Anuidade">Anuidade</option>
                    </select>
                  ) : (
                    <input type="text" value={activeModal === 'antecipacao-compras' ? 'Antecipação Parc. Compras' : 'Antecipação Parc. Fatura'} disabled className="w-full px-4 py-2 border rounded-md bg-gray-100" />
                  )}
                </div>
                <div>
                  <label className="block text-gray-700 text-sm mb-2">Valor Total (R$)</label>
                  <input
                    type="text"
                    placeholder="0,00"
                    value={valorTotal}
                    onChange={(e) => setValorTotal(e.target.value)}
                    className="w-full px-4 py-2 border rounded-md focus:ring-2 focus:ring-[#428177]"
                  />
                </div>
              </div>

              {activeModal?.includes('antecipacao') && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-blue-900 text-sm mb-2">Nº Parcelas a Adiantar</label>
                      <input type="number" value={numParcelas} onChange={(e) => setNumParcelas(e.target.value)} className="w-full px-4 py-2 border border-blue-300 rounded-md bg-white" />
                    </div>
                    <div>
                      <label className="block text-blue-900 text-sm mb-2">Aviso</label>
                      <p className="text-blue-700 text-xs">O valor será processado com o desconto proporcional.</p>
                    </div>
                  </div>
                </div>
              )}

              <div className="border border-gray-300 rounded-lg p-4">
                <h3 className="text-gray-800 mb-4">Dados do Cartão</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-gray-700 text-sm mb-2">ID do Cartão (UUID)</label>
                    <input
                      type="text"
                      placeholder="Cole o ID do Cartão aqui"
                      value={idCartao}
                      onChange={(e) => setIdCartao(e.target.value)}
                      className="w-full px-4 py-2 border rounded-md focus:ring-2 focus:ring-[#428177]"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-700 text-sm mb-2">Quem Solicitou?</label>
                    <input
                      type="text"
                      placeholder="Ex: Gerente João"
                      value={quemSolicitou}
                      onChange={(e) => setQuemSolicitou(e.target.value)}
                      className="w-full px-4 py-2 border rounded-md focus:ring-2 focus:ring-[#428177]"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-gray-700 text-sm mb-2">Motivo do Lançamento</label>
                <textarea
                  placeholder="Descreva detalhadamente o motivo..."
                  value={motivo}
                  onChange={(e) => setMotivo(e.target.value)}
                  rows={3}
                  className="w-full px-4 py-2 border rounded-md focus:ring-2 focus:ring-[#428177]"
                />
              </div>
            </div>

            <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
              <button onClick={handleCloseModal} className="text-[#428177] hover:underline">Voltar</button>
              <div className="flex gap-3">
                <button onClick={handleCloseModal} className="px-6 py-2 border rounded-md text-gray-700 hover:bg-gray-50">Cancelar</button>
                <button
                  onClick={handleConfirmarLancamento}
                  disabled={saving}
                  className="px-6 py-2 bg-gray-800 text-white rounded-md hover:bg-gray-900 disabled:opacity-50"
                >
                  {saving ? 'Processando...' : 'Confirmar Lançamento'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}