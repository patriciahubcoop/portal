import { useState, useEffect } from "react";
import { Calendar, Users, DollarSign, CreditCard, Download } from "lucide-react";
// CAMINHO MEMORIZADO: Conforme sua instrução direta
import { supabase } from "../../../lib/supabase";

// Helper function to get tabs for Viagens
export function getViagensTabs(isPAUser: boolean) {
  const allTabs = [
    { id: 'sala-vip', label: 'Sala VIP' },
    { id: 'liberar', label: 'Liberar Acesso' },
    { id: 'aviso-viagem', label: 'Aviso de Viagem' },
  ];

  // Filter out tabs that PA users shouldn't see
  if (isPAUser) {
    return allTabs.filter(tab => tab.id === 'sala-vip' || tab.id === 'aviso-viagem');
  }

  return allTabs;
}

type AcessoVIP = {
  id: string;
  data_acesso: string;
  sala_nome: string;
  acompanhantes: number;
  custo: number;
  isento: boolean;
  cooperados: {
    nome: string;
    cpf: string;
    cooperativa_id: string;
    pa_id: string;
  };
  cartao_id: string; // Usado para o produto
};

type SalaVIPProps = {
  isCooperativaUser?: boolean;
  cooperativaId?: number | null;
  cooperativaNome?: string;
  isPAUser?: boolean;
  paId?: number | null;
  paNome?: string;
  activeTab?: string;
  onTabChange?: (tab: string) => void;
};

export function SalaVIP({ 
  isCooperativaUser = false, 
  cooperativaId = null,
  cooperativaNome = "",
  isPAUser = false,
  paId = null,
  paNome = "",
  activeTab = "sala-vip",
  onTabChange
}: SalaVIPProps) {
  const [acessos, setAcessos] = useState<AcessoVIP[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Filtros da Listagem
  const [dateFilter, setDateFilter] = useState("");
  const [cooperativaFilter, setCooperativaFilter] = useState("todas");
  const [produtoFilter, setProdutoFilter] = useState("todos");
  const [cpfFilter, setCpfFilter] = useState("");

  // Liberar Acesso form
  const [cpfCooperado, setCpfCooperado] = useState("");
  const [nomeCooperadoLiberar, setNomeCooperadoLiberar] = useState("");
  const [idCooperadoLiberar, setIdCooperadoLiberar] = useState("");
  const [produtoCartao, setProdutoCartao] = useState("");
  const [salaAeroporto, setSalaAeroporto] = useState("");

  // Aviso de Viagem form
  const [cpfViagemCooperado, setCpfViagemCooperado] = useState("");
  const [nomeCooperadoViagem, setNomeCooperadoViagem] = useState("");
  const [idCooperadoViagem, setIdCooperadoViagem] = useState("");
  const [produtoViagemCartao, setProdutoViagemCartao] = useState("");
  const [paisDestino, setPaisDestino] = useState("");
  const [dataIda, setDataIda] = useState("");
  const [dataRetorno, setDataRetorno] = useState("");

  // Popup states
  const [showConfirmacaoModal, setShowConfirmacaoModal] = useState(false);
  const [showSucessoModal, setShowSucessoModal] = useState(false);

  // Sincronização com Supabase
  useEffect(() => {
    if (activeTab === "sala-vip") {
      fetchAcessos();
    }
  }, [activeTab, cooperativaId, paId]);

  async function fetchAcessos() {
    try {
      setLoading(true);
      let query = supabase
        .from('acessos_sala_vip')
        .select(`
          *,
          cooperados!inner (nome, cpf, cooperativa_id, pa_id)
        `)
        .order('data_acesso', { ascending: false });

      if (isPAUser && paId) {
        query = query.eq('cooperados.pa_id', paId);
      } else if (isCooperativaUser && cooperativaId) {
        query = query.eq('cooperados.cooperativa_id', cooperativaId);
      }

      const { data, error } = await query;
      if (error) throw error;
      setAcessos(data as any || []);
    } catch (error) {
      console.error("Erro ao carregar acessos:", error);
    } finally {
      setLoading(false);
    }
  }

  // Busca de Cooperado Real
  const buscarCooperadoPorCPF = async (cpf: string, tipo: 'liberar' | 'viagem') => {
    const cpfLimpo = cpf.replace(/\D/g, "");
    if (cpfLimpo.length >= 11) {
      const { data } = await supabase
        .from('cooperados')
        .select('id, nome')
        .eq('cpf', cpf) // Busca exata
        .single();
      
      if (data) {
        if (tipo === 'liberar') {
          setNomeCooperadoLiberar(data.nome);
          setIdCooperadoLiberar(data.id);
        } else {
          setNomeCooperadoViagem(data.nome);
          setIdCooperadoViagem(data.id);
        }
      } else {
        if (tipo === 'liberar') setNomeCooperadoLiberar("");
        else setNomeCooperadoViagem("");
      }
    }
  };

  const handleLiberarAcesso = async () => {
    if (!idCooperadoLiberar || !salaAeroporto) {
      alert("Preencha todos os campos e certifique-se de que o cooperado foi encontrado.");
      return;
    }
    
    try {
      setSaving(true);
      const { error } = await supabase
        .from('acessos_sala_vip')
        .insert([{
          cooperado_id: idCooperadoLiberar,
          sala_nome: salaAeroporto,
          acompanhantes: 0, // Padrão inicial
          custo: 0,
          isento: true,
          data_acesso: new Date().toISOString()
        }]);

      if (error) throw error;
      alert("Acesso liberado com sucesso! QR Code gerado.");
      setCpfCooperado("");
      setNomeCooperadoLiberar("");
      setProdutoCartao("");
      setSalaAeroporto("");
    } catch (err: any) {
      alert("Erro ao liberar acesso: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleRegistrarAvisoViagem = () => {
    if (!cpfViagemCooperado || !nomeCooperadoViagem || !paisDestino || !dataIda || !dataRetorno) {
      alert("Preencha todos os campos obrigatórios");
      return;
    }
    setShowConfirmacaoModal(true);
  };

  const handleConfirmarAviso = async () => {
    try {
      setSaving(true);
      const { error } = await supabase
        .from('avisos_viagem')
        .insert([{
          cooperado_id: idCooperadoViagem,
          pais_destino: paisDestino,
          data_inicio: dataIda,
          data_fim: dataRetorno,
          status: 'Ativo'
        }]);

      if (error) throw error;

      setShowConfirmacaoModal(false);
      setShowSucessoModal(true);
      
      setTimeout(() => {
        setShowSucessoModal(false);
        setCpfViagemCooperado("");
        setNomeCooperadoViagem("");
        setProdutoViagemCartao("");
        setPaisDestino("");
        setDataIda("");
        setDataRetorno("");
      }, 4000);
    } catch (err: any) {
      alert("Erro ao registrar aviso: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return "";
    const [year, month, day] = dateString.split("-");
    return `${day}/${month}/${year}`;
  };

  // Filtros em memória para a listagem carregada
  const filteredAcessos = acessos.filter(acesso => {
    const matchesCpf = acesso.cooperados.cpf.includes(cpfFilter);
    const matchesProduto = produtoFilter === "todos" || acesso.cartao_id === produtoFilter;
    const matchesData = !dateFilter || acesso.data_acesso.startsWith(dateFilter);
    return matchesCpf && matchesProduto && matchesData;
  });

  return (
    <div className="mt-[40px]">
      {/* Aba Sala VIP */}
      {activeTab === "sala-vip" && (
        <div className="space-y-6 pt-[24px] pr-[0px] pb-[0px] pl-[0px]">
          <div className="bg-white rounded-lg border border-[#E8EDF2] shadow-sm">
            <div className="p-6">
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="data" className="text-[#4A5565] text-sm font-parkinsans leading-4 font-bold">Data</label>
                    <div className="relative">
                      <input
                        type="date"
                        id="data"
                        value={dateFilter}
                        onChange={(e) => setDateFilter(e.target.value)}
                        className="w-full min-h-[40px] px-3 py-2 pr-10 rounded-[8px] outline outline-1 outline-[#D1D5DC] text-sm focus:outline-[#428177]"
                      />
                      <Calendar className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-[#9CA3BF]" />
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[#4A5565] text-sm font-parkinsans leading-4 font-bold">Cooperativa</label>
                    <select
                      value={isPAUser ? cooperativaNome : cooperativaFilter}
                      onChange={(e) => setCooperativaFilter(e.target.value)}
                      disabled={isPAUser}
                      className="min-h-[40px] px-3 py-2 border rounded-[8px] text-sm"
                    >
                      {isPAUser ? <option>{cooperativaNome}</option> : (
                        <>
                          <option value="todas">Todas</option>
                          <option value="crediserv">Crediserv</option>
                        </>
                      )}
                    </select>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[#4A5565] text-sm font-parkinsans leading-4 font-bold">Produto</label>
                    <select
                      value={produtoFilter}
                      onChange={(e) => setProdutoFilter(e.target.value)}
                      className="min-h-[40px] px-3 py-2 border rounded-[8px] text-sm"
                    >
                      <option value="todos">Todos Produtos</option>
                      <option value="visa-infinite">Visa Infinite</option>
                      <option value="mastercard-black">Mastercard Black</option>
                    </select>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[#4A5565] text-sm font-parkinsans leading-4 font-bold">CPF / CNPJ</label>
                    <input
                      type="text"
                      placeholder="Digite CPF ou CNPJ"
                      value={cpfFilter}
                      onChange={(e) => setCpfFilter(e.target.value)}
                      className="min-h-[40px] px-3 py-2 border rounded-[8px] text-sm"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 pt-2">
                  <button onClick={() => { setDateFilter(""); setCpfFilter(""); setProdutoFilter("todos"); }} className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors">Limpar Filtros</button>
                  <button className="flex items-center gap-2 px-4 py-2 bg-[#428177] text-white rounded-lg hover:bg-[#356860] transition-colors"><Download className="w-4 h-4" />Exportar</button>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg border border-[#E8EDF2] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50 border-b border-[#E8EDF2]">
                    <th className="px-6 py-4 text-left text-xs text-gray-600 uppercase font-bold">Data</th>
                    <th className="px-6 py-4 text-left text-xs text-gray-600 uppercase font-bold">Cooperado</th>
                    <th className="px-6 py-4 text-left text-xs text-gray-600 uppercase font-bold">Produto</th>
                    <th className="px-6 py-4 text-left text-xs text-gray-600 uppercase font-bold">Sala</th>
                    <th className="px-6 py-4 text-center text-xs text-gray-600 uppercase font-bold">Acomp.</th>
                    <th className="px-6 py-4 text-left text-xs text-gray-600 uppercase font-bold">Custo</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {loading ? (
                    <tr><td colSpan={6} className="text-center py-10">Carregando acessos...</td></tr>
                  ) : filteredAcessos.map((acesso, index) => (
                    <tr key={index} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4">
                        <p className="text-gray-900 text-sm">{new Date(acesso.data_acesso).toLocaleDateString()}</p>
                        <p className="text-gray-500 text-xs">{new Date(acesso.data_acesso).toLocaleTimeString()}</p>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-gray-900 text-sm font-bold">{acesso.cooperados.nome}</p>
                        <p className="text-gray-500 text-xs">{acesso.cooperados.cpf}</p>
                      </td>
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs bg-blue-100 text-blue-700 font-bold">
                          <CreditCard className="w-3 h-3" /> {acesso.cartao_id || 'Cartão'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900 font-medium">{acesso.sala_nome}</td>
                      <td className="px-6 py-4 text-center">
                        <div className="inline-flex items-center gap-1.5 text-gray-700">
                          <Users className="w-4 h-4" /> <span className="text-sm font-bold">{acesso.acompanhantes}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-green-600 font-bold">{acesso.isento ? "ISENTO" : `R$ ${acesso.custo}`}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {!loading && filteredAcessos.length === 0 && <div className="p-10 text-center text-gray-500">Nenhum acesso encontrado.</div>}
            </div>
          </div>
        </div>
      )}

      {/* Aba Liberar Acesso */}
      {activeTab === "liberar" && (
        <div className="space-y-6 pt-[24px]">
          <div className="flex items-center justify-center">
            <div className="bg-white rounded-2xl border border-[#E8EDF2] p-8 w-full max-w-2xl shadow-lg">
              <h2 className="text-gray-900 font-bold mb-6">Liberar Acesso Sala VIP</h2>
              <div className="mb-6">
                <label className="block text-gray-700 text-sm font-bold mb-2">CPF do Cooperado</label>
                <input
                  type="text"
                  placeholder="000.000.000-00"
                  value={cpfCooperado}
                  onChange={(e) => { setCpfCooperado(e.target.value); buscarCooperadoPorCPF(e.target.value, 'liberar'); }}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#428177]"
                />
                {nomeCooperadoLiberar && <p className="mt-2 text-sm text-[#428177] font-bold">✅ {nomeCooperadoLiberar}</p>}
              </div>
              <div className="mb-6">
                <label className="block text-gray-700 text-sm font-bold mb-2">Sala / Aeroporto</label>
                <input
                  type="text"
                  placeholder="Ex: Lounge Key GRU"
                  value={salaAeroporto}
                  onChange={(e) => setSalaAeroporto(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200"
                />
              </div>
              <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6">
                <p className="text-blue-700 text-sm"><span className="font-bold">Atenção:</span> A liberação gerará um QR Code válido por 4 horas.</p>
              </div>
              <button disabled={saving} onClick={handleLiberarAcesso} className="w-full bg-[#428177] text-white py-4 rounded-xl font-bold hover:bg-[#356860] transition-colors disabled:opacity-50">
                {saving ? 'Processando...' : 'Liberar Acesso'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Aba Aviso de Viagem */}
      {activeTab === "aviso-viagem" && (
        <div className="space-y-6 pt-[24px]">
          <div className="flex items-center justify-center">
            <div className="bg-white rounded-2xl border border-[#E8EDF2] p-8 w-full max-w-2xl shadow-lg">
              <h2 className="text-gray-900 font-bold mb-2">Aviso de Viagem</h2>
              <p className="text-sm text-gray-500 mb-6 font-medium">Informe sua viagem para evitar bloqueios preventivos.</p>
              <div className="mb-6">
                <label className="block text-gray-700 text-sm font-bold mb-2">CPF do Cooperado</label>
                <input
                  type="text"
                  placeholder="000.000.000-00"
                  value={cpfViagemCooperado}
                  onChange={(e) => { setCpfViagemCooperado(e.target.value); buscarCooperadoPorCPF(e.target.value, 'viagem'); }}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200"
                />
              </div>
              <div className="mb-6">
                <label className="block text-gray-700 text-sm font-bold mb-2">Nome do Cooperado</label>
                <input type="text" value={nomeCooperadoViagem} readOnly className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 font-bold" />
              </div>
              <div className="mb-6">
                <label className="block text-gray-700 text-sm font-bold mb-2">País de Destino</label>
                <input type="text" value={paisDestino} onChange={(e) => setPaisDestino(e.target.value)} className="w-full px-4 py-3 rounded-xl border border-gray-200" />
              </div>
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div>
                  <label className="block text-gray-700 text-sm font-bold mb-2">Data de Ida</label>
                  <input type="date" value={dataIda} onChange={(e) => setDataIda(e.target.value)} className="w-full px-4 py-3 border rounded-xl" />
                </div>
                <div>
                  <label className="block text-gray-700 text-sm font-bold mb-2">Data de Retorno</label>
                  <input type="date" value={dataRetorno} onChange={(e) => setDataRetorno(e.target.value)} className="w-full px-4 py-3 border rounded-xl" />
                </div>
              </div>
              <button onClick={handleRegistrarAvisoViagem} className="w-full bg-[#428177] text-white py-4 rounded-xl font-bold hover:bg-[#356860] transition-colors">
                Registrar Aviso de Viagem
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modals */}
      {showConfirmacaoModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-xl p-8 w-full max-w-md shadow-2xl">
            <h3 className="text-gray-900 font-bold mb-4">Confirmar Registro?</h3>
            <div className="bg-gray-50 p-4 rounded-lg space-y-2 mb-6 text-sm font-medium text-gray-700 border border-gray-100">
              <p><strong>Cooperado:</strong> {nomeCooperadoViagem}</p>
              <p><strong>Destino:</strong> {paisDestino}</p>
              <p><strong>Período:</strong> {formatDate(dataIda)} a {formatDate(dataRetorno)}</p>
            </div>
            <div className="flex gap-3">
              <button onClick={() => setShowConfirmacaoModal(false)} className="flex-1 px-4 py-2 border rounded-lg font-bold">Cancelar</button>
              <button disabled={saving} onClick={handleConfirmarAviso} className="flex-1 px-4 py-2 bg-[#428177] text-white rounded-lg font-bold">Confirmar</button>
            </div>
          </div>
        </div>
      )}

      {showSucessoModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-xl p-8 w-full max-w-md text-center shadow-2xl">
            <div className="w-20 h-20 bg-green-50 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4 border border-green-100">
              <TickCircle className="w-12 h-12" />
            </div>
            <h3 className="text-gray-900 font-bold mb-2 text-xl">Sucesso!</h3>
            <p className="text-gray-500 font-medium">O aviso de viagem foi registrado.</p>
          </div>
        </div>
      )}
    </div>
  );
}