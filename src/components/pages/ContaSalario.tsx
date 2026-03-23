import { useState, useEffect } from "react";
import {
  Search,
  Eye,
  X,
  Building2,
  CreditCard,
  Landmark,
  User,
  Loader2,
  MapPin,
  Calendar,
  Hash,
  CheckCircle,
  XCircle,
  AlertCircle,
} from "lucide-react";
import { supabase } from '../../../lib/supabase';

type Colaborador = {
  id: string;
  is_conta_salario: boolean;
  empresa_nome: string;
  empresa_cnpj: string;
  empresa_responsavel: string;
  numero_mascarado: string;
  status: "Ativo" | "Bloqueado" | "Cancelado";
  data_emissao: string;
  data_validade: string;
  numero_conta: string;
  status_conta: string;
  numero_conta_cartao: string;
  status_conta_cartao: string;
  data_abertura_conta: string;
  endereco_entrega: string;
  cidade_entrega: string;
  cep_entrega: string;
  cooperados: {
    nome: string;
    cpf: string;
  };
};

type Props = {
  cooperativaId?: number | null;
  paId?: number | null;
  isCooperativaUser?: boolean;
  isPAUser?: boolean;
};

export function ContaSalario({ cooperativaId, paId, isCooperativaUser, isPAUser }: Props) {
  const [searchTerm, setSearchTerm] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [selectedColaborador, setSelectedColaborador] = useState<Colaborador | null>(null);
  const [colaboradores, setColaboradores] = useState<Colaborador[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchColaboradores();
  }, [cooperativaId, paId]);

  async function fetchColaboradores() {
    setLoading(true);
    try {
      let query = supabase
        .from('cartoes')
        .select('*, cooperados(nome, cpf, cooperativa_id, pa_id)')
        .eq('is_conta_salario', true);

      // Filtro por hierarquia
      if (isPAUser && paId) {
        query = query.eq('cooperados.pa_id', paId);
      } else if (isCooperativaUser && cooperativaId) {
        query = query.eq('cooperados.cooperativa_id', cooperativaId);
      }

      const { data, error } = await query;
      if (error) throw error;

      // Filtra registros onde o join retornou resultado (pa_id / cooperativa_id pode não bater)
      const filtered = (data || []).filter((d: any) => d.cooperados !== null);
      setColaboradores(filtered);
    } catch (error: any) {
      console.error("Erro ao buscar dados:", error.message);
    } finally {
      setLoading(false);
    }
  }

  const handleVerDetalhes = (colaborador: Colaborador) => {
    setSelectedColaborador(colaborador);
    setShowModal(true);
  };

  const getStatusColor = (status: string) => {
    if (status === "Ativo" || status === "Ativa" || status === "ativa" || status === "ativo")
      return "text-green-600 bg-green-50 border-green-200";
    if (status === "Bloqueado" || status === "Inativa" || status === "bloqueado" || status === "inativa")
      return "text-yellow-600 bg-yellow-50 border-yellow-200";
    return "text-red-600 bg-red-50 border-red-200";
  };

  const getStatusIcon = (status: string) => {
    const s = status?.toLowerCase();
    if (s === "ativo" || s === "ativa") return <CheckCircle className="w-3.5 h-3.5" />;
    if (s === "bloqueado" || s === "inativa") return <AlertCircle className="w-3.5 h-3.5" />;
    return <XCircle className="w-3.5 h-3.5" />;
  };

  const formatDate = (date: string) => {
    if (!date) return "—";
    return new Date(date).toLocaleDateString("pt-BR");
  };

  const formatCPF = (cpf: string) => {
    if (!cpf) return "—";
    return cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");
  };

  const formatCNPJ = (cnpj: string) => {
    if (!cnpj) return "—";
    return cnpj.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, "$1.$2.$3/$4-$5");
  };

  const filteredColaboradores = colaboradores.filter((colab) => {
    const searchLower = searchTerm.toLowerCase();
    return (
      colab.cooperados?.nome?.toLowerCase().includes(searchLower) ||
      colab.cooperados?.cpf?.includes(searchTerm) ||
      colab.empresa_nome?.toLowerCase().includes(searchLower)
    );
  });

  return (
    <div>
      <div className="space-y-6">
        {/* Filtro */}
        <div className="bg-white rounded-lg border border-[#E8EDF2] shadow-sm">
          <div className="p-6">
            <div className="relative max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Buscar colaborador, CPF ou Empresa..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#428177] focus:border-transparent"
              />
            </div>
          </div>
        </div>

        {/* Tabela */}
        <div className="bg-white rounded-lg border border-[#E8EDF2] overflow-hidden shadow-sm">
          {loading ? (
            <div className="p-12 flex flex-col items-center gap-3">
              <Loader2 className="w-8 h-8 animate-spin text-[#428177]" />
              <p className="text-gray-500">Carregando dados do banco...</p>
            </div>
          ) : filteredColaboradores.length === 0 ? (
            <div className="p-12 flex flex-col items-center gap-3 text-gray-400">
              <Landmark className="w-10 h-10" />
              <p className="text-sm">Nenhuma conta salário encontrada</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50 border-b border-[#E8EDF2]">
                    <th className="px-6 py-4 text-left text-xs text-gray-600 uppercase tracking-wider font-semibold">
                      Colaborador
                    </th>
                    <th className="px-6 py-4 text-left text-xs text-gray-600 uppercase tracking-wider font-semibold">
                      Endereço de Entrega
                    </th>
                    <th className="px-6 py-4 text-left text-xs text-gray-600 uppercase tracking-wider font-semibold">
                      Empresa (CNPJ)
                    </th>
                    <th className="px-6 py-4 text-left text-xs text-gray-600 uppercase tracking-wider font-semibold">
                      Status Cartão
                    </th>
                    <th className="px-6 py-4 text-center text-xs text-gray-600 uppercase tracking-wider font-semibold">
                      Detalhes
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 bg-white">
                  {filteredColaboradores.map((colab) => (
                    <tr key={colab.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4">
                        <p className="text-gray-900 font-medium text-sm">{colab.cooperados?.nome}</p>
                        <p className="text-gray-500 text-xs mt-0.5">CPF: {formatCPF(colab.cooperados?.cpf)}</p>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-gray-900 text-sm">{colab.endereco_entrega || "—"}</p>
                        <p className="text-gray-500 text-xs mt-0.5">
                          {colab.cidade_entrega || "—"}{colab.cep_entrega ? ` - ${colab.cep_entrega}` : ""}
                        </p>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-gray-900 text-sm">{colab.empresa_nome || "—"}</p>
                        <p className="text-gray-500 text-xs mt-0.5">{formatCNPJ(colab.empresa_cnpj)}</p>
                      </td>
                      <td className="px-6 py-4">
                        {colab.status ? (
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${getStatusColor(colab.status)}`}>
                            {getStatusIcon(colab.status)}
                            {colab.status}
                          </span>
                        ) : (
                          <span className="text-gray-400 text-xs">—</span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex justify-center">
                          <button
                            onClick={() => handleVerDetalhes(colab)}
                            className="p-2.5 text-gray-600 hover:text-[#428177] hover:bg-[#428177]/10 rounded-lg transition-all"
                            title="Ver detalhes"
                          >
                            <Eye className="w-5 h-5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Modal de Detalhes */}
      {showModal && selectedColaborador && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto shadow-xl">
            {/* Header do Modal */}
            <div className="flex items-center justify-between p-6 border-b border-gray-100 sticky top-0 bg-white z-10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-[#428177]/10 rounded-lg flex items-center justify-center">
                  <Landmark className="w-5 h-5 text-[#428177]" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-gray-900">Conta Salário</h2>
                  <p className="text-sm text-gray-500">{selectedColaborador.cooperados?.nome}</p>
                </div>
              </div>
              <button
                onClick={() => setShowModal(false)}
                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Seção 1 — Dados do Cooperado */}
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <User className="w-4 h-4 text-[#428177]" />
                  <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wider">
                    Dados do Colaborador
                  </h3>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <InfoItem label="Nome Completo" value={selectedColaborador.cooperados?.nome} />
                  <InfoItem label="CPF" value={formatCPF(selectedColaborador.cooperados?.cpf)} />
                  <InfoItem
                    label="Endereço de Entrega"
                    value={selectedColaborador.endereco_entrega}
                    icon={<MapPin className="w-3.5 h-3.5 text-gray-400" />}
                  />
                  <InfoItem
                    label="Cidade / CEP"
                    value={
                      selectedColaborador.cidade_entrega
                        ? `${selectedColaborador.cidade_entrega}${selectedColaborador.cep_entrega ? ` — ${selectedColaborador.cep_entrega}` : ""}`
                        : undefined
                    }
                  />
                </div>
              </div>

              <hr className="border-gray-100" />

              {/* Seção 2 — Dados da Empresa */}
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <Building2 className="w-4 h-4 text-[#428177]" />
                  <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wider">
                    Dados da Empresa
                  </h3>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <InfoItem label="Razão Social" value={selectedColaborador.empresa_nome} />
                  <InfoItem label="CNPJ" value={formatCNPJ(selectedColaborador.empresa_cnpj)} />
                  <InfoItem label="Responsável" value={selectedColaborador.empresa_responsavel} />
                </div>
              </div>

              <hr className="border-gray-100" />

              {/* Seção 3 — Dados da Conta */}
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <Landmark className="w-4 h-4 text-[#428177]" />
                  <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wider">
                    Dados da Conta
                  </h3>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <InfoItem
                    label="Número da Conta"
                    value={selectedColaborador.numero_conta}
                    icon={<Hash className="w-3.5 h-3.5 text-gray-400" />}
                  />
                  <InfoItem
                    label="Status da Conta"
                    value={selectedColaborador.status_conta}
                    badge
                    badgeClass={getStatusColor(selectedColaborador.status_conta)}
                    badgeIcon={getStatusIcon(selectedColaborador.status_conta)}
                  />
                  <InfoItem
                    label="Data de Abertura"
                    value={formatDate(selectedColaborador.data_abertura_conta)}
                    icon={<Calendar className="w-3.5 h-3.5 text-gray-400" />}
                  />
                </div>
              </div>

              <hr className="border-gray-100" />

              {/* Seção 4 — Dados do Cartão */}
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <CreditCard className="w-4 h-4 text-[#428177]" />
                  <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wider">
                    Dados do Cartão
                  </h3>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <InfoItem
                    label="Número do Cartão"
                    value={selectedColaborador.numero_mascarado || selectedColaborador.numero_conta_cartao}
                    icon={<CreditCard className="w-3.5 h-3.5 text-gray-400" />}
                  />
                  <InfoItem
                    label="Status do Cartão"
                    value={selectedColaborador.status_conta_cartao || selectedColaborador.status}
                    badge
                    badgeClass={getStatusColor(selectedColaborador.status_conta_cartao || selectedColaborador.status)}
                    badgeIcon={getStatusIcon(selectedColaborador.status_conta_cartao || selectedColaborador.status)}
                  />
                  <InfoItem
                    label="Data de Emissão"
                    value={formatDate(selectedColaborador.data_emissao)}
                    icon={<Calendar className="w-3.5 h-3.5 text-gray-400" />}
                  />
                  <InfoItem
                    label="Validade"
                    value={formatDate(selectedColaborador.data_validade)}
                    icon={<Calendar className="w-3.5 h-3.5 text-gray-400" />}
                  />
                </div>
              </div>
            </div>

            {/* Footer do Modal */}
            <div className="flex justify-end px-6 py-4 border-t border-gray-100 bg-gray-50 rounded-b-xl">
              <button
                onClick={() => setShowModal(false)}
                className="px-5 py-2.5 bg-[#428177] text-white text-sm font-medium rounded-lg hover:bg-[#376d64] transition-colors"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Componente auxiliar para exibir campo de informação
type InfoItemProps = {
  label: string;
  value?: string | null;
  icon?: React.ReactNode;
  badge?: boolean;
  badgeClass?: string;
  badgeIcon?: React.ReactNode;
};

function InfoItem({ label, value, icon, badge, badgeClass, badgeIcon }: InfoItemProps) {
  return (
    <div className="bg-gray-50 rounded-lg p-3.5">
      <p className="text-xs text-gray-500 mb-1">{label}</p>
      {badge && value ? (
        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${badgeClass}`}>
          {badgeIcon}
          {value}
        </span>
      ) : (
        <div className="flex items-center gap-1.5">
          {icon && <span className="shrink-0">{icon}</span>}
          <p className="text-sm font-medium text-gray-900 truncate">{value || "—"}</p>
        </div>
      )}
    </div>
  );
}
