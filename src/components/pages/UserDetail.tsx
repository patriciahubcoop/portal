import { ArrowLeft, User, Warning2 } from 'iconsax-react';
import { useState, useEffect } from 'react';
import { BlockProductsModal } from '../BlockProductsModal';
// CAMINHO MEMORIZADO: Três níveis conforme sua regra
import { supabase } from '../../../lib/supabase';

type UserDetailProps = {
  userId: string; // Alterado para string para suportar UUID do Supabase
  onBack: () => void;
};

type UserData = {
  id: string;
  name: string;
  email: string;
  cpf: string;
  phone: string;
  role: string;
  produtos: {
    id: string;
    tipo: string;
    numero: string;
    funcao: string;
    status: string;
  }[];
};

export function UserDetail({ userId, onBack }: UserDetailProps) {
  const [user, setUser] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    fetchUserDetails();
  }, [userId]);

  async function fetchUserDetails() {
    try {
      setLoading(true);

      // Busca o cooperado e seus cartões (produtos vinculados) vinculados via foreign key
      const { data, error } = await supabase
        .from('cooperados')
        .select(`
          id,
          nome,
          email,
          cpf,
          telefone,
          funcao,
          cartoes (
            id,
            tipo,
            numero,
            funcao,
            status
          )
        `)
        .eq('id', userId)
        .single();

      if (error) throw error;

      if (data) {
        setUser({
          id: data.id,
          name: data.nome,
          email: data.email || 'Não informado',
          cpf: data.cpf,
          phone: data.telefone || 'Não informado',
          role: data.funcao || 'Cooperado',
          produtos: data.cartoes || []
        });
      }
    } catch (err) {
      console.error("Erro ao carregar detalhes do usuário:", err);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="p-6 text-center">
        <p className="text-gray-500 font-bold italic">Carregando perfil do cooperado...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="space-y-6">
        {/* Breadcrumb */}
        <button onClick={onBack} className="flex items-center gap-2 text-[#428177] hover:text-[#00BCD4] transition-colors font-bold">
          <ArrowLeft className="w-4 h-4" />
          <span>Voltar para Listagem</span>
        </button>

        {/* Main Content */}
        <div className="pt-1">
          <p className="text-gray-600 font-medium">Cooperado não encontrado na base de dados.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <button onClick={onBack} className="flex items-center gap-2 text-[#428177] hover:text-[#00BCD4] transition-colors font-bold">
        <ArrowLeft className="w-4 h-4" />
        <span>Voltar para Listagem</span>
      </button>

      {/* Main Content */}
      <div className="space-y-6">
        {/* Profile Summary Card */}
        <div className="bg-white rounded-lg border border-[#E8EDF2] p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="space-y-2">
              <h2 className="text-gray-900 font-bold text-2xl">{user.name}</h2>
              <div className="flex items-center gap-2 text-sm text-gray-500 font-medium">
                <span>UUID: {user.id.substring(0, 8)}...</span>
                <span>•</span>
                <div className="flex items-center gap-1">
                  <User className="w-4 h-4" />
                  <span className="uppercase tracking-wider">{user.role}</span>
                </div>
              </div>
            </div>
            <button
              className="flex items-center gap-2 px-6 py-2.5 border-2 border-red-600 text-red-600 rounded-lg hover:bg-red-50 transition-colors font-bold"
              onClick={() => setIsModalOpen(true)}
            >
              <Warning2 className="w-5 h-5" />
              <span>Bloqueios</span>
            </button>
          </div>
        </div>

        {/* Content Area - Two Columns */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Card - Personal Info (1/3 width) */}
          <div className="bg-white rounded-lg border border-[#E8EDF2] p-6 shadow-sm">
            <div className="space-y-4">
              <div className="pb-3 border-b border-gray-200">
                <h3 className="text-gray-900 font-bold uppercase text-xs tracking-widest text-[#428177]">Dados Cadastrais</h3>
              </div>
              
              <div className="space-y-5 font-medium">
                <div className="space-y-1">
                  <label className="text-xs text-gray-400 font-bold uppercase">CPF</label>
                  <p className="text-gray-900">{user.cpf}</p>
                </div>
                
                <div className="space-y-1">
                  <label className="text-xs text-gray-400 font-bold uppercase">Email</label>
                  <p className="text-gray-900">{user.email}</p>
                </div>
                
                <div className="space-y-1">
                  <label className="text-xs text-gray-400 font-bold uppercase">Telefone</label>
                  <p className="text-gray-900">{user.phone}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Card - Linked Products (2/3 width) */}
          <div className="lg:col-span-2 bg-white rounded-lg border border-[#E8EDF2] p-6 shadow-sm">
            <div className="space-y-4">
              <div className="pb-3 border-b border-gray-200">
                <h3 className="text-gray-900 font-bold uppercase text-xs tracking-widest text-[#428177]">Produtos Vinculados</h3>
              </div>
              
              {/* Table */}
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200 bg-gray-50">
                      <th className="px-4 py-3 text-left text-[10px] text-gray-500 uppercase font-bold tracking-widest">
                        Produto
                      </th>
                      <th className="px-4 py-3 text-left text-[10px] text-gray-500 uppercase font-bold tracking-widest">
                        Detalhe
                      </th>
                      <th className="px-4 py-3 text-left text-[10px] text-gray-500 uppercase font-bold tracking-widest">
                        Status
                      </th>
                    </tr>
                  </thead>
                  <tbody className="font-medium">
                    {user.produtos.map((produto, index) => (
                      <tr key={index} className="border-b border-gray-100 last:border-b-0 hover:bg-gray-50 transition-colors">
                        <td className="px-4 py-4 text-gray-900 font-bold">
                          {produto.tipo}
                        </td>
                        <td className="px-4 py-4">
                          <div className="text-gray-900">
                            {produto.numero} <span className="text-gray-400 text-xs ml-1 uppercase">({produto.funcao})</span>
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold ${
                            produto.status === 'Ativa' || produto.status === 'Ativo' 
                              ? 'bg-green-100 text-green-700' 
                              : 'bg-red-100 text-red-700'
                          }`}>
                            {produto.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                    {user.produtos.length === 0 && (
                      <tr>
                        <td colSpan={3} className="px-4 py-10 text-center text-gray-400 italic">
                          Nenhum cartão ou produto vinculado a este cooperado.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        {/* Block Products Modal */}
        <BlockProductsModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onBlockConfirm={(selectedIds) => {
            console.log('Solicitando bloqueio para IDs:', selectedIds);
            setIsModalOpen(false);
          }}
          userId={user.id}
          userName={user.name}
          produtos={user.produtos}
        />
      </div>
    </div>
  );
}