import { useState, useEffect } from 'react';
import { SearchNormal1, Add, Edit2, ShieldTick, Notification, CloseCircle, TickCircle, InfoCircle } from 'iconsax-react';
// CAMINHO MEMORIZADO: Três níveis conforme solicitado
import { supabase } from '../../../lib/supabase';

type ServicosAdicionaisProps = {
  isCooperativaUser?: boolean;
  cooperativaId?: number | null;
  cooperativaNome?: string;
  isPAUser?: boolean;
  paId?: number | null;
  paNome?: string;
  activeTab: 'seguro' | 'notificacoes';
  onTabChange: (tab: 'seguro' | 'notificacoes') => void;
  usuarioLogadoNome?: string;
};

export function ServicosAdicionais({ 
  isCooperativaUser = false, 
  cooperativaId = null,
  cooperativaNome = "",
  isPAUser = false,
  paId = null,
  paNome = "",
  activeTab,
  onTabChange,
  usuarioLogadoNome = "Usuário do Sistema"
}: ServicosAdicionaisProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [records, setRecords] = useState<any[]>([]);

  // Modais
  const [showModal, setShowModal] = useState(false);
  const [showValidationModal, setShowValidationModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [modalType, setModalType] = useState<'seguro' | 'notificacoes'>('seguro');
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    nomeCooperado: '',
    cpfCooperado: '',
    numeroCartao: '', // cartao_id (UUID ou texto)
    numeroParcelas: 1,
    canalNotificacao: 'SMS' as 'SMS' | 'WhatsApp' | 'Todos',
  });

  const valorTotalSeguro = 179.40;
  const valorParcelaSeguro = valorTotalSeguro / formData.numeroParcelas;

  const valoresNotificacao = {
    SMS: 5.90,
    WhatsApp: 9.90,
    Todos: 15.80,
  };
  const valorNotificacao = valoresNotificacao[formData.canalNotificacao];

  // Carregar dados reais do Supabase
  useEffect(() => {
    fetchRecords();
  }, [activeTab, cooperativaId, paId]);

  async function fetchRecords() {
    try {
      setLoading(true);
      // Filtramos por categoria para separar o que é seguro do que é notificação
      const categoriaFiltro = activeTab === 'seguro' ? 'Seguro PPR' : 'Serviço de Notificação';

      let query = supabase
        .from('lancamentos_manuais')
        .select(`
          *,
          cartoes!inner (
            numero,
            cooperados!inner (
              nome,
              cpf,
              cooperativa_id,
              pa_id
            )
          )
        `)
        .eq('categoria', categoriaFiltro);

      // Hierarquia
      if (isPAUser && paId) {
        query = query.eq('cartoes.cooperados.pa_id', paId);
      } else if (isCooperativaUser && cooperativaId) {
        query = query.eq('cartoes.cooperados.cooperativa_id', cooperativaId);
      }

      const { data, error } = await query;
      if (error) throw error;
      setRecords(data || []);
    } catch (error) {
      console.error('Erro ao buscar serviços:', error);
    } finally {
      setLoading(false);
    }
  }

  const handleInputChange = (field: string, value: string | number) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleOpenModal = (type: 'seguro' | 'notificacoes') => {
    setModalType(type);
    setIsEditing(false);
    setEditingId(null);
    setFormData({
      nomeCooperado: '',
      cpfCooperado: '',
      numeroCartao: '',
      numeroParcelas: 1,
      canalNotificacao: 'SMS' as 'SMS' | 'WhatsApp' | 'Todos',
    });
    setShowModal(true);
  };

  const handleSubmit = () => {
    setShowModal(false);
    setShowValidationModal(true);
  };

  const handleConfirm = async () => {
    try {
      setSaving(true);
      
      const payload = {
        cartao_id: formData.numeroCartao,
        operacao: 'Debito',
        categoria: modalType === 'seguro' ? 'Seguro PPR' : 'Serviço de Notificação',
        valor: modalType === 'seguro' ? valorTotalSeguro : valorNotificacao,
        motivo: modalType === 'seguro' 
          ? `Contratação Seguro PPR em ${formData.numeroParcelas}x` 
          : `Assinatura mensal Notificações via ${formData.canalNotificacao}`,
        solicitante_nome: formData.nomeCooperado,
        responsavel_logado: usuarioLogadoNome,
        status: 'Concluído',
        data_hora: new Date().toISOString()
      };

      if (isEditing && editingId) {
        const { error } = await supabase
          .from('lancamentos_manuais')
          .update(payload)
          .eq('id', editingId);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('lancamentos_manuais')
          .insert([payload]);
        if (error) throw error;
      }

      setShowValidationModal(false);
      setShowSuccessModal(true);
      fetchRecords();
    } catch (error: any) {
      alert('Erro ao salvar serviço: ' + error.message);
    } finally {
      setSaving(false);
    }
  };

  const handleReject = () => {
    setShowValidationModal(false);
    setShowModal(true);
  };

  const handleCloseSuccess = () => {
    setShowSuccessModal(false);
    setFormData({
      nomeCooperado: '',
      cpfCooperado: '',
      numeroCartao: '',
      numeroParcelas: 1,
      canalNotificacao: 'SMS' as 'SMS' | 'WhatsApp' | 'Todos',
    });
  };

  const filteredData = records.filter(item =>
    item.solicitante_nome?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.cartao_id?.includes(searchTerm) ||
    item.cartoes?.numero.includes(searchTerm)
  );

  return (
    <div className="mt-[40px]">
      <div className="space-y-6 pt-[24px]">
        {/* Filtro */}
        <div className="bg-white rounded-lg shadow-sm border border-[#E8EDF2]">
          <div className="p-6">
            <div className="relative max-w-md">
              <SearchNormal1 className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Buscar por Nome ou Cartão..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#428177]"
              />
            </div>
          </div>
        </div>

        {/* Tabela */}
        <div className="bg-white rounded-lg shadow-sm border border-[#E8EDF2]">
          <div className="p-6 border-b border-gray-200 flex justify-end">
            <button
              onClick={() => handleOpenModal(activeTab)}
              className="bg-[#2d3748] hover:bg-[#1a202c] text-white px-4 py-2 rounded-md transition-colors flex items-center gap-2 font-bold"
            >
              <Add className="w-4 h-4" />
              Nova Contratação
            </button>
          </div>

          <div className="overflow-x-auto">
            {loading ? (
              <div className="p-12 text-center text-gray-500">Buscando dados no Supabase...</div>
            ) : (
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200 bg-gray-50 text-left">
                    <th className="px-6 py-3 text-xs text-gray-500 uppercase font-bold tracking-wider">Contratante</th>
                    <th className="px-6 py-3 text-xs text-gray-500 uppercase font-bold tracking-wider">Cartão</th>
                    <th className="px-6 py-3 text-xs text-gray-500 uppercase font-bold tracking-wider">Valor / Cobrança</th>
                    <th className="px-6 py-3 text-xs text-gray-500 uppercase font-bold tracking-wider">
                      {activeTab === 'seguro' ? 'Status Pagamento' : 'Canal'}
                    </th>
                    <th className="px-6 py-3 text-xs text-gray-500 uppercase font-bold tracking-wider text-center">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 font-medium">
                  {filteredData.map((item) => (
                    <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="text-gray-900 font-bold">{item.solicitante_nome}</div>
                        <div className="text-sm text-gray-500">{item.cartoes?.cooperados?.cpf}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-gray-900 font-bold">{item.cartoes?.numero || 'N/A'}</div>
                        <div className="text-sm text-gray-500">ID: {item.cartao_id}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-[#2E7D32] font-bold">
                          {item.valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                        </div>
                        <div className="text-xs text-gray-500">{new Date(item.data_hora).toLocaleDateString()}</div>
                      </td>
                      <td className="px-6 py-4">
                        {activeTab === 'seguro' ? (
                          <div className="flex items-center gap-3">
                            <div className="flex-1 max-w-[100px] h-2 bg-gray-200 rounded-full overflow-hidden">
                              <div className="h-full bg-[#2d3748] rounded-full w-[100%]" />
                            </div>
                            <span className="text-xs font-bold text-gray-600">QUITADO</span>
                          </div>
                        ) : (
                          <span className="inline-flex px-3 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-700">
                            ATIVO
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <button className="p-2 rounded-full hover:bg-gray-100 transition-colors">
                          <Edit2 className="w-4 h-4 text-gray-400" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
          {!loading && filteredData.length === 0 && (
            <div className="p-12 text-center text-gray-500 font-medium">Nenhum serviço contratado encontrado.</div>
          )}
        </div>
      </div>

      {/* Modal de Formulário */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-[#E8EDF2] flex items-center justify-between sticky top-0 bg-white">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-[#428177] rounded-lg flex items-center justify-center">
                  {modalType === 'seguro' ? <ShieldTick className="w-6 h-6 text-white" /> : <Notification className="w-6 h-6 text-white" />}
                </div>
                <div>
                  <h3 className="text-gray-900 font-bold text-xl">{modalType === 'seguro' ? 'Contratação de Seguro PPR' : 'Serviço de Notificação'}</h3>
                  <p className="text-sm text-gray-500 font-medium">Preencha os dados do cooperado contratante.</p>
                </div>
              </div>
              <button onClick={() => setShowModal(false)}><CloseCircle className="w-6 h-6 text-gray-400" /></button>
            </div>

            <form onSubmit={(e) => { e.preventDefault(); handleSubmit(); }}>
              <div className="p-6 space-y-6">
                <div>
                  <h4 className="text-gray-900 font-bold mb-4 uppercase text-xs tracking-widest text-[#428177]">Dados do Cooperado</h4>
                  <div className="grid grid-cols-2 gap-4 font-medium">
                    <div className="col-span-2">
                      <label className="block text-gray-700 text-sm font-bold mb-1">Nome Completo</label>
                      <input type="text" value={formData.nomeCooperado} onChange={(e) => handleInputChange('nomeCooperado', e.target.value)} required className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#428177]" />
                    </div>
                    <div>
                      <label className="block text-gray-700 text-sm font-bold mb-1">ID do Cartão (UUID)</label>
                      <input type="text" value={formData.numeroCartao} onChange={(e) => handleInputChange('numeroCartao', e.target.value)} required className="w-full px-4 py-2 border rounded-lg" placeholder="UUID do Cartão no Supabase" />
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="text-gray-900 font-bold mb-4 uppercase text-xs tracking-widest text-[#428177]">Configuração do Serviço</h4>
                  {modalType === 'seguro' ? (
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-gray-700 text-sm font-bold mb-1">Parcelamento</label>
                        <select value={formData.numeroParcelas} onChange={(e) => handleInputChange('numeroParcelas', parseInt(e.target.value))} className="w-full px-4 py-2 border rounded-lg font-bold">
                          {[1,2,3,6,12].map(n => <option key={n} value={n}>{n}x</option>)}
                        </select>
                      </div>
                      <div>
                        <label className="block text-gray-700 text-sm font-bold mb-1">Valor Parcela</label>
                        <div className="w-full px-4 py-2 bg-gray-50 border rounded-lg font-bold text-gray-900">
                          R$ {valorParcelaSeguro.toFixed(2).replace('.', ',')}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-4 font-bold">
                      <div>
                        <label className="block text-gray-700 text-sm mb-1">Canal</label>
                        <select value={formData.canalNotificacao} onChange={(e) => handleInputChange('canalNotificacao', e.target.value as any)} className="w-full px-4 py-2 border rounded-lg">
                          <option value="SMS">SMS</option><option value="WhatsApp">WhatsApp</option><option value="Todos">SMS + WhatsApp</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-gray-700 text-sm mb-1">Valor Mensal</label>
                        <div className="w-full px-4 py-2 bg-gray-50 border rounded-lg">R$ {valorNotificacao.toFixed(2).replace('.', ',')}</div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="bg-[#F5F7FA] border border-[#E8EDF2] rounded-lg p-5">
                  <h4 className="text-gray-900 font-bold mb-3 uppercase text-[10px] tracking-widest">Resumo da Contratação</h4>
                  <div className="space-y-2 font-medium">
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-gray-600">Serviço:</span>
                      <span className="text-gray-900 font-bold">{modalType === 'seguro' ? 'Seguro de Vida PPR' : `Notificações ${formData.canalNotificacao}`}</span>
                    </div>
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-gray-600">Custo Total:</span>
                      <span className="text-[#428177] font-bold">R$ {modalType === 'seguro' ? valorTotalSeguro.toFixed(2).replace('.', ',') : valorNotificacao.toFixed(2).replace('.', ',')}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-6 border-t bg-gray-50 flex items-center justify-end gap-3 sticky bottom-0">
                <button type="button" onClick={() => setShowModal(false)} className="px-6 py-2 border rounded-lg text-gray-700 font-bold">Cancelar</button>
                <button type="submit" className="px-6 py-2 bg-[#364153] text-white rounded-lg font-bold shadow-md hover:bg-[#2a3342]">Validar Contratação</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal de Validação */}
      {showValidationModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md p-8">
            <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-6">
              <InfoCircle className="w-10 h-10" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 text-center mb-2">Revisar Informações</h3>
            <p className="text-sm text-gray-500 text-center mb-6 font-medium">Confirme se os dados de faturamento para o cooperado <span className="font-bold text-gray-900">{formData.nomeCooperado}</span> estão corretos.</p>
            <div className="flex gap-3">
              <button onClick={handleReject} className="flex-1 px-4 py-2 border rounded-lg font-bold text-gray-700 hover:bg-gray-50">Voltar</button>
              <button onClick={handleConfirm} disabled={saving} className="flex-1 px-4 py-2 bg-[#364153] text-white rounded-lg font-bold shadow-md">
                {saving ? 'Gravando...' : 'Confirmar'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Sucesso */}
      {showSuccessModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md p-10 text-center">
            <div className="w-20 h-20 bg-green-50 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6 border-4 border-white shadow-sm">
              <TickCircle variant="Bulk" className="w-12 h-12" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-2">Sucesso!</h3>
            <p className="text-sm text-gray-500 font-medium mb-8">A contratação do serviço foi registrada com sucesso na base de lançamentos.</p>
            <button onClick={handleCloseSuccess} className="w-full py-3 bg-gray-900 text-white rounded-lg font-bold hover:bg-black transition-all shadow-md">Concluído</button>
          </div>
        </div>
      )}
    </div>
  );
}