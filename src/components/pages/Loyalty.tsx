import { useState, useEffect } from 'react';
import { Gift, Add, CloseCircle, TickCircle } from 'iconsax-react';
import { Eye, X } from 'lucide-react';
import { PontosListagem } from './PontosListagem';
// CAMINHO MEMORIZADO: Conforme sua instrução direta
import { supabase } from '../../../lib/supabase';

export function getPontosTabs(isPAUser: boolean) {
  const allTabs = [
    { id: 'pontos', label: 'Pontos' },
    { id: 'catalogo', label: 'Catálogo & Regras' },
    { id: 'autorizacoes', label: 'Autorizações Pendentes' },
    { id: 'validade', label: 'Validade & Parametrização' },
  ];

  if (isPAUser) {
    return allTabs.filter(tab => tab.id === 'pontos' || tab.id === 'catalogo');
  }

  return allTabs;
}

// Tipagem baseada EXATAMENTE no schema da tabela catalogo_premios
type RewardItem = {
  id: string;
  titulo: string;
  categoria: string | null;
  custo_pontos: number;
  estoque_limite: number | null;
  descricao: string | null;
  regras: string | null;
  ativo: boolean | null;
};

type PendingApproval = {
  id: string;
  data_solicitacao: string;
  pontos_utilizados: number;
  protocolo: string;
  status_resgate: string;
  item_id: string;
  cooperado_id: string;
  cooperados: {
    nome: string;
    cpf: string;
    cooperativa_id: string;
    pa_id: string;
  };
  // Join com a tabela correta
  catalogo_premios: {
    titulo: string;
  };
};

type LoyaltyProps = {
  isCooperativaUser?: boolean;
  cooperativaId?: number | null;
  cooperativaNome?: string;
  isPAUser?: boolean;
  paId?: number | null;
  paNome?: string;
  activeTab?: string;
  onTabChange?: (tab: string) => void;
};

export function Loyalty({ 
  isCooperativaUser = false, 
  cooperativaId = null,
  isPAUser = false,
  paId = null,
  activeTab = "catalogo",
  onTabChange
}: LoyaltyProps) {
  const [rewardItems, setRewardItems] = useState<RewardItem[]>([]);
  const [pendingApprovals, setPendingApprovals] = useState<PendingApproval[]>([]);
  const [loading, setLoading] = useState(true);

  // Modais
  const [showCatalogModal, setShowCatalogModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showConfirmationModal, setShowConfirmationModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingItem, setEditingItem] = useState<RewardItem | null>(null);
  
  const [catalogData, setCatalogData] = useState({
    titulo: '',
    categoria: 'Voucher',
    custo_pontos: '',
    estoque_limite: '',
    descricao: '',
    regras: '',
    ativo: true,
  });

  useEffect(() => {
    fetchData();
  }, [activeTab, cooperativaId, paId]);

  async function fetchData() {
    try {
      setLoading(true);
      if (activeTab === 'catalogo') {
        const { data, error } = await supabase
          .from('catalogo_premios')
          .select('*')
          .order('titulo');
        if (error) throw error;
        setRewardItems(data || []);
      }
      
      if (activeTab === 'autorizacoes') {
        let query = supabase
          .from('resgates_pontos')
          .select(`
            *,
            cooperados!inner (nome, cpf, cooperativa_id, pa_id),
            catalogo_premios (titulo)
          `)
          .eq('status_resgate', 'Pendente');

        if (isPAUser && paId) query = query.eq('cooperados.pa_id', paId);
        else if (isCooperativaUser && cooperativaId) query = query.eq('cooperados.cooperativa_id', cooperativaId);

        const { data, error } = await query;
        if (error) throw error;
        setPendingApprovals(data as any || []);
      }
    } catch (err) {
      console.error("Erro Loyalty:", err);
    } finally {
      setLoading(false);
    }
  }

  const handleCatalogInputChange = (field: string, value: string | boolean) => {
    setCatalogData(prev => ({ ...prev, [field]: value }));
  };

  const handleOpenEditModal = (item: RewardItem) => {
    setEditingItem(item);
    setIsEditing(true);
    setCatalogData({
      titulo: item.titulo,
      categoria: item.categoria || 'Voucher',
      custo_pontos: item.custo_pontos.toString(),
      estoque_limite: (item.estoque_limite || '').toString(),
      descricao: item.descricao || '',
      regras: item.regras || '',
      ativo: item.ativo ?? true,
    });
    setShowEditModal(true);
  };

  const handleSubmitCatalog = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        titulo: catalogData.titulo,
        categoria: catalogData.categoria,
        custo_pontos: parseInt(catalogData.custo_pontos),
        estoque_limite: parseInt(catalogData.estoque_limite),
        descricao: catalogData.descricao,
        regras: catalogData.regras,
        ativo: catalogData.ativo,
      };

      const { error } = await supabase.from('catalogo_premios').insert([payload]);
      if (error) throw error;

      setShowCatalogModal(false);
      setIsEditing(false);
      setShowConfirmationModal(true);
      fetchData();
      setTimeout(() => setShowConfirmationModal(false), 3000);
    } catch (err: any) {
      alert("Erro: " + err.message);
    }
  };

  const handleSubmitEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (!editingItem) return;
      const { error } = await supabase
        .from('catalogo_premios')
        .update({
          titulo: catalogData.titulo,
          categoria: catalogData.categoria,
          custo_pontos: parseInt(catalogData.custo_pontos),
          estoque_limite: parseInt(catalogData.estoque_limite),
          descricao: catalogData.descricao,
          regras: catalogData.regras,
          ativo: catalogData.ativo,
        })
        .eq('id', editingItem.id);

      if (error) throw error;
      setShowEditModal(false);
      setIsEditing(true);
      setShowConfirmationModal(true);
      fetchData();
      setTimeout(() => setShowConfirmationModal(false), 3000);
    } catch (err: any) {
      alert("Erro: " + err.message);
    }
  };

  const handleAction = async (id: string, status: 'Aprovado' | 'Negado') => {
    try {
      const { error } = await supabase
        .from('resgates_pontos')
        .update({ status_resgate: status })
        .eq('id', id);
      if (error) throw error;
      fetchData();
    } catch (err: any) {
      alert("Erro: " + err.message);
    }
  };

  return (
    <div className="mt-[40px]">
      {activeTab === 'pontos' && (
        <PontosListagem isPAUser={isPAUser} paId={paId} cooperativaId={cooperativaId} />
      )}

      {activeTab === 'catalogo' && (
        <div className="space-y-6 pt-[24px]">
          <div className="flex items-start justify-between mb-[24px]">
            <div>
              <h2 className="text-gray-900 mb-1 font-bold">Catálogo de Prêmios</h2>
              <p className="text-sm text-gray-500">
                {isPAUser ? 'Itens disponíveis para resgate.' : 'Gerencie o inventário e pontuação.'}
              </p>
            </div>
            {!isPAUser && (
              <button onClick={() => setShowCatalogModal(true)} className="flex items-center gap-2 px-4 py-2.5 bg-[#2C3E50] text-white rounded-xl hover:bg-[#428177] transition-all shadow-sm font-semibold">
                <Add className="w-5 h-5" />
                <span className="text-sm">Novo Item</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {loading ? (
              <div className="col-span-full text-center py-10">Sincronizando com Supabase...</div>
            ) : (
              rewardItems.map((item) => (
                <div key={item.id} onClick={() => !isPAUser && handleOpenEditModal(item)} className={`bg-white rounded-2xl border border-[#E8EDF2] p-6 hover:shadow-md transition-shadow ${!isPAUser ? 'cursor-pointer' : ''}`}>
                  <div className="flex items-start justify-between mb-4">
                    <span className="inline-block px-3 py-1 bg-gray-100 text-gray-600 text-xs rounded-full font-bold">{item.categoria}</span>
                    {!isPAUser && (
                      <button onClick={(e) => { e.stopPropagation(); handleOpenEditModal(item); }} className="text-sm text-[#428177] font-bold">Editar</button>
                    )}
                  </div>
                  <h3 className="text-gray-900 mb-4 font-bold">{item.titulo}</h3>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-500">Valor:</span>
                      <span className="text-sm font-bold text-[#428177]">{item.custo_pontos.toLocaleString()} pts</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-500">Estoque Limite:</span>
                      <span className="text-sm text-gray-900 font-bold">{item.estoque_limite ?? 'Sem limite'}</span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {activeTab === 'autorizacoes' && (
        <div className="space-y-6 pt-[24px]">
          <div className="bg-white rounded-2xl border border-[#E8EDF2] overflow-hidden shadow-sm">
            <div className="p-6 border-b border-[#E8EDF2]">
              <h3 className="text-gray-900 font-bold mb-1">Autorizações Pendentes</h3>
              <p className="text-sm text-gray-500">Aprovação de resgates manuais.</p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs text-gray-600 uppercase font-bold">Data</th>
                    <th className="px-6 py-4 text-left text-xs text-gray-600 uppercase font-bold">Cooperado</th>
                    <th className="px-6 py-4 text-left text-xs text-gray-600 uppercase font-bold">Prêmio</th>
                    <th className="px-6 py-4 text-left text-xs text-gray-600 uppercase font-bold">Pontos</th>
                    <th className="px-6 py-4 text-left text-xs text-gray-600 uppercase font-bold">Ação</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {pendingApprovals.map((approval) => (
                    <tr key={approval.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 text-sm">{new Date(approval.data_solicitacao).toLocaleDateString()}</td>
                      <td className="px-6 py-4">
                        <div className="text-sm font-bold text-gray-900">{approval.cooperados.nome}</div>
                        <div className="text-xs text-gray-500">{approval.cooperados.cpf}</div>
                      </td>
                      <td className="px-6 py-4 text-sm">{approval.catalogo_premios?.titulo}</td>
                      <td className="px-6 py-4 text-sm font-bold text-[#428177]">{approval.pontos_utilizados.toLocaleString()}</td>
                      <td className="px-6 py-4">
                        <div className="flex gap-2">
                          <button onClick={() => handleAction(approval.id, 'Aprovado')} className="px-4 py-2 bg-[#E8F5E9] text-[#2E7D32] rounded-lg text-xs font-bold hover:bg-green-100">APROVAR</button>
                          <button onClick={() => handleAction(approval.id, 'Negado')} className="px-4 py-2 bg-[#FFEBEE] text-[#C62828] rounded-lg text-xs font-bold hover:bg-red-100">NEGAR</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* MODAL DE CADASTRO (SCHEMA catalogo_premios) */}
      {showCatalogModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-[#E8EDF2] flex items-center justify-between sticky top-0 bg-white z-10">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-[#428177] rounded-lg flex items-center justify-center">
                  <Gift className="w-6 h-6 text-white" />
                </div>
                <div><h3 className="text-gray-900 font-bold">Novo Prêmio</h3><p className="text-sm text-gray-500">Adicione ao banco de dados oficial.</p></div>
              </div>
              <button onClick={() => setShowCatalogModal(false)}><CloseCircle className="w-6 h-6 text-gray-400" /></button>
            </div>

            <form onSubmit={handleSubmitCatalog} className="p-6 space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-gray-700 text-sm font-bold mb-1">Título do Prêmio</label>
                  <input type="text" value={catalogData.titulo} onChange={(e) => handleCatalogInputChange('titulo', e.target.value)} required className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#428177]" />
                </div>
                <div>
                  <label className="block text-gray-700 text-sm font-bold mb-1">Categoria</label>
                  <select value={catalogData.categoria} onChange={(e) => handleCatalogInputChange('categoria', e.target.value)} className="w-full px-4 py-2 border rounded-lg">
                    <option value="Voucher">Voucher</option><option value="Investimento">Investimento</option><option value="Milhas">Milhas</option>
                  </select>
                </div>
                <div>
                  <label className="block text-gray-700 text-sm font-bold mb-1">Custo (Pontos)</label>
                  <input type="number" value={catalogData.custo_pontos} onChange={(e) => handleCatalogInputChange('custo_pontos', e.target.value)} required className="w-full px-4 py-2 border rounded-lg" />
                </div>
                <div className="col-span-2">
                  <label className="block text-gray-700 text-sm font-bold mb-1">Estoque Limite</label>
                  <input type="number" value={catalogData.estoque_limite} onChange={(e) => handleCatalogInputChange('estoque_limite', e.target.value)} className="w-full px-4 py-2 border rounded-lg" />
                </div>
              </div>
              <div>
                <label className="block text-gray-700 text-sm font-bold mb-1">Regras de Resgate</label>
                <textarea value={catalogData.regras} onChange={(e) => handleCatalogInputChange('regras', e.target.value)} className="w-full px-4 py-2 border rounded-lg" rows={3} />
              </div>
              <div className="p-4 bg-gray-50 border-t flex justify-end gap-3">
                <button type="button" onClick={() => setShowCatalogModal(false)} className="px-6 py-2 font-bold">Cancelar</button>
                <button type="submit" className="px-6 py-2 bg-[#428177] text-white rounded-lg font-bold shadow-sm">Cadastrar</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL DE SUCESSO */}
      {showConfirmationModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 text-center">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-10">
            <div className="w-20 h-20 bg-green-50 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6"><TickCircle className="w-12 h-12" /></div>
            <h3 className="text-2xl font-bold text-gray-900 mb-2">Salvo!</h3>
            <p className="text-gray-500 mb-6">{isEditing ? 'Prêmio atualizado no catálogo.' : 'Prêmio adicionado com sucesso.'}</p>
          </div>
        </div>
      )}
    </div>
  );
}