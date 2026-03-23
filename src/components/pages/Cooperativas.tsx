import { SearchNormal1, CloseCircle, Edit2, Building, Eye } from 'iconsax-react';
import { useState, useEffect } from 'react';
import { supabase } from '../../../lib/supabase';

type Cooperativa = {
  id: string;           // UUID do banco
  cooperativa_id: number;
  nome: string;
  cnpj: string;
  email: string;
  nomeCompleto: string; // responsavel
  telefone: string;
  cidade: string;
  estado: string;
  dataCadastro: string;
  status: 'Ativa' | 'Inativa';
};

type CooperativasProps = {
  isCooperativaUser?: boolean;
  cooperativaNome?: string;
  cooperativaId?: number | null; // cooperativa_id integer do usuário logado
  onNavigate?: (page: string, tab?: string) => void;
};

export function Cooperativas({ 
  isCooperativaUser = false, 
  cooperativaNome = "",
  cooperativaId = null,
  onNavigate
}: CooperativasProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCooperativa, setSelectedCooperativa] = useState<Cooperativa | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [cooperativas, setCooperativas] = useState<Cooperativa[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCooperativas();
  }, [isCooperativaUser, cooperativaId]);

  const fetchCooperativas = async () => {
    setLoading(true);
    try {
      let query = supabase
        .from('cooperativas')
        .select('id, cooperativa_id, nome, cnpj, email, responsavel, telefone, cidade, estado, data_cadastro, status')
        .order('nome', { ascending: true });

      // Cooperativa só vê a si mesma
      if (isCooperativaUser && cooperativaId) {
        query = query.eq('cooperativa_id', cooperativaId);
      }

      const { data, error } = await query;
      if (error) throw error;

      if (data) {
        setCooperativas(data.map(c => ({
          id: c.id,
          cooperativa_id: c.cooperativa_id,
          nome: c.nome,
          cnpj: c.cnpj,
          email: c.email ?? '',
          nomeCompleto: c.responsavel ?? '',
          telefone: c.telefone ?? '',
          cidade: c.cidade ?? '',
          estado: c.estado ?? '',
          dataCadastro: c.data_cadastro
            ? new Date(c.data_cadastro).toLocaleDateString('pt-BR')
            : '—',
          status: c.status === 'Ativa' ? 'Ativa' : 'Inativa',
        })));
      }
    } catch (err: any) {
      console.error('Erro ao buscar cooperativas:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const filteredCooperativas = cooperativas.filter(
    (coop) =>
      coop.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
      coop.cnpj.includes(searchTerm)
  );

  const handleVerDetalhes = (cooperativa: Cooperativa) => {
    setSelectedCooperativa(cooperativa);
    setShowModal(true);
  };

  const handleEditar = () => {
    setShowModal(false);
    if (onNavigate) {
      onNavigate('configuracoes', 'cooperativas');
    }
  };

  return (
    <div>
      <div className="space-y-6">
        {/* Filtro */}
        <div className="bg-white rounded-lg shadow-sm border border-[#E8EDF2]">
          <div className="p-6">
            <div className="relative max-w-md">
              <SearchNormal1 className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Buscar cooperativa..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full min-h-[40px] pl-10 pr-4 py-2 rounded-[8px] outline outline-1 outline-[#D1D5DC] -outline-offset-1 text-sm font-raleway placeholder:text-black/50 placeholder:font-raleway focus:outline-2 focus:outline-[#428177]"
              />
            </div>
          </div>
        </div>

        {/* Tabela */}
        <div className="bg-white rounded-lg shadow-sm border border-[#E8EDF2]">
          <div className="overflow-x-auto">
            {loading ? (
              <div className="p-12 flex justify-center">
                <div className="w-8 h-8 border-4 border-[#428177] border-t-transparent rounded-full animate-spin" />
              </div>
            ) : (
              <table className="w-full">
                <thead>
                  <tr className="border-b border-[#E8EDF2] bg-gray-50">
                    <th className="px-6 py-3 text-left text-gray-900">Nome</th>
                    <th className="px-6 py-3 text-left text-gray-900">CNPJ</th>
                    <th className="px-6 py-3 text-left text-gray-900">Responsável</th>
                    <th className="px-6 py-3 text-center text-gray-900">Status</th>
                    <th className="px-6 py-3 text-center text-gray-900">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8EDF2]">
                  {filteredCooperativas.map((cooperativa) => (
                    <tr key={cooperativa.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 text-gray-900">{cooperativa.nome}</td>
                      <td className="px-6 py-4 text-gray-500">{cooperativa.cnpj}</td>
                      <td className="px-6 py-4 text-gray-500">{cooperativa.nomeCompleto}</td>
                      <td className="px-6 py-4 text-center">
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                          cooperativa.status === 'Ativa'
                            ? 'bg-green-100 text-green-700'
                            : 'bg-red-100 text-red-700'
                        }`}>
                          {cooperativa.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <button
                          onClick={() => handleVerDetalhes(cooperativa)}
                          className="inline-flex items-center justify-center text-gray-600 hover:text-[#428177] transition-colors"
                          title="Ver detalhes"
                        >
                          <Eye className="w-5 h-5" variant="Bold" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {!loading && filteredCooperativas.length === 0 && (
            <div className="p-12 text-center">
              <p className="text-gray-500">Nenhuma cooperativa encontrada.</p>
            </div>
          )}
        </div>
      </div>

      {/* Modal de Detalhes */}
      {showModal && selectedCooperativa && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg w-full max-w-3xl max-h-[90vh] overflow-y-auto shadow-xl">
            {/* Modal Header */}
            <div className="p-6 border-b border-[#E8EDF2] flex items-center justify-between sticky top-0 bg-white z-10">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-[#428177] rounded-lg flex items-center justify-center">
                  <Building variant="Bulk" className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-gray-900">Detalhes da Cooperativa</h3>
                  <p className="text-sm text-gray-500">{selectedCooperativa.nome}</p>
                </div>
              </div>
              <button
                onClick={() => setShowModal(false)}
                className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 transition-colors"
              >
                <CloseCircle className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-6">
              <div>
                <h4 className="text-gray-900 font-semibold mb-4">Informações Básicas</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-gray-50 border border-[#E8EDF2] rounded-lg p-4">
                    <p className="text-xs text-gray-500 mb-1 uppercase tracking-wide">Nome da Cooperativa</p>
                    <p className="text-gray-900 font-medium">{selectedCooperativa.nome}</p>
                  </div>
                  <div className="bg-gray-50 border border-[#E8EDF2] rounded-lg p-4">
                    <p className="text-xs text-gray-500 mb-1 uppercase tracking-wide">CNPJ</p>
                    <p className="text-gray-900 font-medium">{selectedCooperativa.cnpj}</p>
                  </div>
                  <div className="bg-gray-50 border border-[#E8EDF2] rounded-lg p-4">
                    <p className="text-xs text-gray-500 mb-1 uppercase tracking-wide">Data de Cadastro</p>
                    <p className="text-gray-900 font-medium">{selectedCooperativa.dataCadastro}</p>
                  </div>
                  <div className="bg-gray-50 border border-[#E8EDF2] rounded-lg p-4">
                    <p className="text-xs text-gray-500 mb-1 uppercase tracking-wide">Status</p>
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                      selectedCooperativa.status === 'Ativa'
                        ? 'bg-green-100 text-green-700'
                        : 'bg-red-100 text-red-700'
                    }`}>
                      {selectedCooperativa.status}
                    </span>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="text-gray-900 font-semibold mb-4">Informações de Contato</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-gray-50 border border-[#E8EDF2] rounded-lg p-4">
                    <p className="text-xs text-gray-500 mb-1 uppercase tracking-wide">Responsável</p>
                    <p className="text-gray-900 font-medium">{selectedCooperativa.nomeCompleto || '—'}</p>
                  </div>
                  <div className="bg-gray-50 border border-[#E8EDF2] rounded-lg p-4">
                    <p className="text-xs text-gray-500 mb-1 uppercase tracking-wide">E-mail</p>
                    <p className="text-gray-900 font-medium">{selectedCooperativa.email || '—'}</p>
                  </div>
                  <div className="bg-gray-50 border border-[#E8EDF2] rounded-lg p-4 col-span-2">
                    <p className="text-xs text-gray-500 mb-1 uppercase tracking-wide">Telefone</p>
                    <p className="text-gray-900 font-medium">{selectedCooperativa.telefone || '—'}</p>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="text-gray-900 font-semibold mb-4">Localização</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-gray-50 border border-[#E8EDF2] rounded-lg p-4">
                    <p className="text-xs text-gray-500 mb-1 uppercase tracking-wide">Cidade</p>
                    <p className="text-gray-900 font-medium">{selectedCooperativa.cidade || '—'}</p>
                  </div>
                  <div className="bg-gray-50 border border-[#E8EDF2] rounded-lg p-4">
                    <p className="text-xs text-gray-500 mb-1 uppercase tracking-wide">Estado</p>
                    <p className="text-gray-900 font-medium">{selectedCooperativa.estado || '—'}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-6 border-t border-[#E8EDF2] bg-gray-50 flex items-center justify-end gap-3 sticky bottom-0">
              <button
                onClick={() => setShowModal(false)}
                className="px-6 py-2.5 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors"
              >
                Fechar
              </button>
              {!isCooperativaUser && (
                <button
                  onClick={handleEditar}
                  className="px-6 py-2.5 bg-[#364153] text-white rounded-lg hover:bg-[#2a3342] transition-colors flex items-center gap-2"
                >
                  <Edit2 className="w-4 h-4" />
                  Editar
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
