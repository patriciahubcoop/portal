import { useState, useEffect } from 'react';
import { SearchNormal1, People, TickCircle, ProfileDelete, Edit2, DocumentDownload, Add, Calendar } from 'iconsax-react';
import { supabase } from '../../../lib/supabase'; 
import { Loader2 } from 'lucide-react';

// Adaptando o tipo para as colunas reais da sua tabela perfis_usuarios
type Usuario = {
  id: string;
  nome: string;
  perfil: 'Administrador' | 'Gerente' | 'Atendente' | 'Visualizador';
  tipo_acesso: 'Central' | 'Cooperativa' | 'PA';
  cooperativa_id?: string;
  pa_id?: string;
  status?: string; // Campo opcional se ainda não houver no banco
};

type UsuariosProps = {
  isCooperativaUser?: boolean;
  cooperativaNome?: string;
  isPAUser?: boolean;
  paNome?: string;
  onNavigate?: (page: string) => void;
  activeTab: 'usuarios' | 'logs';
  onTabChange: (tab: 'usuarios' | 'logs') => void;
};

export function Usuarios({ 
  onNavigate,
  activeTab,
}: UsuariosProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [usuariosDB, setUsuariosDB] = useState<Usuario[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // 1. Busca de dados no Supabase
  useEffect(() => {
    async function fetchUsuarios() {
      setIsLoading(true);
      try {
        // Seleciona da tabela que você criou
        const { data, error } = await supabase
          .from('perfis_usuarios')
          .select('*');

        if (error) throw error;
        setUsuariosDB(data || []);
      } catch (error: any) {
        console.error("Erro ao carregar usuários:", error.message);
      } finally {
        setIsLoading(false);
      }
    }

    if (activeTab === 'usuarios') {
      fetchUsuarios();
    }
  }, [activeTab]);

  // 2. Lógica de Filtros e KPIs (Baseada nos dados do Banco)
  const filteredUsuarios = usuariosDB.filter(
    (u) => u.nome.toLowerCase().includes(searchTerm.toLowerCase()) || 
           u.perfil.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalUsuarios = usuariosDB.length;
  const usuariosAtivos = totalUsuarios; // Ajustar quando tiver coluna 'ativo' no banco

  const getPerfilBadgeStyle = (perfil: string) => {
    const styles: Record<string, string> = {
      Administrador: 'bg-red-50 text-red-700 border-red-200',
      Gerente: 'bg-purple-50 text-purple-700 border-purple-200',
      Atendente: 'bg-blue-50 text-blue-700 border-blue-200',
      Visualizador: 'bg-gray-50 text-gray-700 border-gray-200',
    };
    return styles[perfil] || 'bg-gray-50 text-gray-700 border-gray-200';
  };

  return (
    <div className="mt-[40px]">
      <div className="space-y-6 pt-[24px]">
        {activeTab === 'usuarios' && (
          <>
            {/* KPIs */}
            <div className="grid grid-cols-3 gap-6">
              <div className="bg-white p-6 rounded-lg border border-[#E8EDF2] shadow-sm">
                <div className="flex items-center gap-3 mb-3">
                  <People variant="Bulk" className="w-8 h-8 text-blue-600" />
                  <div className="text-sm text-gray-600">Total Usuários</div>
                </div>
                <div className="text-3xl text-gray-900 font-extrabold">{totalUsuarios}</div>
              </div>

              <div className="bg-white p-6 rounded-lg border border-[#E8EDF2] shadow-sm">
                <div className="flex items-center gap-3 mb-3">
                  <TickCircle variant="Bulk" className="w-8 h-8 text-green-600" />
                  <div className="text-sm text-gray-600">Usuários na Base</div>
                </div>
                <div className="text-3xl text-gray-900 font-extrabold">{usuariosAtivos}</div>
              </div>
            </div>

            {/* Barra de Busca */}
            <div className="bg-white rounded-lg shadow-sm border border-[#E8EDF2] p-6">
              <div className="flex items-center gap-3">
                <div className="flex-1 relative">
                  <SearchNormal1 className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Buscar por nome ou perfil..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full min-h-[40px] pl-10 pr-4 py-2 rounded-[8px] border border-[#D1D5DC] text-sm focus:outline-none focus:ring-2 focus:ring-[#428177]"
                  />
                </div>
                <button 
                  onClick={() => onNavigate && onNavigate('configuracoes')}
                  className="px-4 py-2 bg-gray-800 text-white rounded-md flex items-center gap-2"
                >
                  <Add className="w-4 h-4" /> Novo Usuário
                </button>
              </div>
            </div>

            {/* Tabela de Dados Reais */}
            <div className="bg-white rounded-lg shadow-sm border border-[#E8EDF2] overflow-hidden">
              {isLoading ? (
                <div className="p-12 flex flex-col items-center gap-3">
                  <Loader2 className="w-8 h-8 animate-spin text-[#428177]" />
                  <p className="text-gray-500">Carregando usuários do banco...</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-gray-200 bg-gray-50">
                        <th className="px-6 py-3 text-left text-gray-900 text-sm">Nome</th>
                        <th className="px-6 py-3 text-left text-gray-900 text-sm">ID (UUID)</th>
                        <th className="px-6 py-3 text-left text-gray-900 text-sm">Perfil</th>
                        <th className="px-6 py-3 text-left text-gray-900 text-sm">Tipo de Acesso</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {filteredUsuarios.map((usuario) => (
                        <tr key={usuario.id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-6 py-4 text-gray-900 font-medium">{usuario.nome}</td>
                          <td className="px-6 py-4 text-gray-500 text-xs font-mono">{usuario.id}</td>
                          <td className="px-6 py-4">
                            <span className={`inline-flex px-2 py-1 rounded-md text-xs border ${getPerfilBadgeStyle(usuario.perfil)}`}>
                              {usuario.perfil}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <span className="text-sm text-gray-600">
                              {usuario.tipo_acesso || 'Não definido'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}

        {/* Aba Logs - Implementação similar quando criar a tabela de logs no Supabase */}
        {activeTab === 'logs' && (
          <div className="p-12 text-center bg-white border rounded-lg">
            <p className="text-gray-500">Aguardando criação da tabela 'logs_auditoria' no Supabase.</p>
          </div>
        )}
      </div>
    </div>
  );
}