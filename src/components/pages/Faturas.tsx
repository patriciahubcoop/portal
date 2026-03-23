import { useState, useEffect } from "react";
import { FileText, Clock, AlertCircle, DollarSign, Search, Eye, Download, Check, Calendar } from "lucide-react";
import { supabase } from "../../../lib/supabase";
import { FaturasContestarCompra } from "./FaturasContestarCompra";
import { TransacoesAnteciparTab } from "./TransacoesAnteciparTab";

type Fatura = {
  id: string;
  cartaoId: string;
  cooperado: string;
  cpf: string;
  conta: string;
  cooperativa: string;
  cooperativaId: string;
  pa: string;
  referencia: string;
  vencimento: string;
  vencimentoRaw: string;
  limiteDisponivel: string;
  limiteTotal: string;
  valorAberto: string;
  valorTotal: string;
  status: "aberta" | "vencida" | "paga";
  statusColor: string;
  diasAtraso: number;
};

type FaturasProps = {
  onNavigateToDetails?: (fatura: any) => void;
  isCooperativaUser?: boolean;
  cooperativaNome?: string;
  cooperativaId?: number | null;
  isPAUser?: boolean;
  paNome?: string;
  paId?: number | null;
  initialStatusFilter?: 'todos' | 'aberta' | 'vencida' | 'paga';
  initialCpfFilter?: string;
  activeTab?: "listagem" | "alterar" | "contestar" | "antecipar";
  onTabChange?: (tab: "listagem" | "alterar" | "contestar" | "antecipar") => void;
};

const statusColor = (s: string) => {
  if (s === 'aberta') return 'bg-blue-100 text-blue-700';
  if (s === 'vencida') return 'bg-red-100 text-red-700';
  return 'bg-green-100 text-green-700';
};

export function Faturas({
  onNavigateToDetails,
  isCooperativaUser = false,
  cooperativaNome = "",
  cooperativaId = null,
  isPAUser = false,
  paNome = "",
  paId = null,
  initialStatusFilter = 'todos',
  initialCpfFilter = '',
  activeTab = "listagem",
  onTabChange
}: FaturasProps) {
  const [faturas, setFaturas] = useState<Fatura[]>([]);
  const [loading, setLoading] = useState(true);
  const [listaPas, setListaPas] = useState<string[]>([]);

  // Filtros
  const [filtros, setFiltros] = useState({
    nome: '',
    cpf: initialCpfFilter,
    pa: isPAUser ? paNome : 'todos',
    referencia: '',
    vencimento: '',
    status: initialStatusFilter as string,
  });

  // Alterar vencimento
  const [cpfSearch, setCpfSearch] = useState("");
  const [cooperadoEncontrado, setCooperadoEncontrado] = useState<Fatura | null>(null);
  const [vencimentoAtual, setVencimentoAtual] = useState("--");
  const [melhorDiaCompra, setMelhorDiaCompra] = useState("--");
  const [selectedDayVencimento, setSelectedDayVencimento] = useState("");
  const [showConfirmarVencimentoModal, setShowConfirmarVencimentoModal] = useState(false);
  const [showSucessoVencimentoModal, setShowSucessoVencimentoModal] = useState(false);
  const [savingVencimento, setSavingVencimento] = useState(false);

  useEffect(() => {
    fetchFaturas();
    fetchListaPas();
  }, [isCooperativaUser, cooperativaId, isPAUser, paId]);

  useEffect(() => {
    setFiltros(prev => ({ ...prev, status: initialStatusFilter, cpf: initialCpfFilter }));
  }, [initialStatusFilter, initialCpfFilter]);

  const fetchFaturas = async () => {
    setLoading(true);
    try {
      // faturas → cartoes → cooperados → cooperativas + pas
      let query = supabase
        .from('faturas')
        .select(`
          id, mes_referencia, cartao_id, data_vencimento, valor_total,
          valor_minimo, valor_pago, status, dias_atraso,
          cartoes(
            id, limite_total, limite_disponivel, conta,
            cooperado_id,
            cooperados(
              id, nome, cpf,
              cooperativa_id,
              pa_id,
              cooperativas(id, nome, cooperativa_id),
              pas(id, nome, pa_id)
            )
          )
        `)
        .order('data_vencimento', { ascending: false })
        .limit(500);

      const { data, error } = await query;
      if (error) throw error;

      let mapped: Fatura[] = (data || []).map((f: any) => {
        const cartao = f.cartoes;
        const coop = cartao?.cooperados;
        const cooperativa = coop?.cooperativas;
        const pa = coop?.pas;

        const limiteTotal = Number(cartao?.limite_total ?? 0);
        const limiteDisp = Number(cartao?.limite_disponivel ?? 0);
        const valorTotal = Number(f.valor_total ?? 0);
        const valorPago = Number(f.valor_pago ?? 0);
        const valorAberto = Math.max(0, valorTotal - valorPago);

        return {
          id: f.id,
          cartaoId: f.cartao_id,
          cooperado: coop?.nome ?? '—',
          cpf: coop?.cpf ?? '',
          conta: cartao?.conta ?? f.cartao_id ?? '',
          cooperativa: cooperativa?.nome ?? '—',
          cooperativaId: cooperativa?.id ?? '',
          pa: pa?.nome ?? '—',
          referencia: f.mes_referencia ?? '',
          vencimento: f.data_vencimento
            ? new Date(f.data_vencimento + 'T00:00:00').toLocaleDateString('pt-BR')
            : '—',
          vencimentoRaw: f.data_vencimento ?? '',
          limiteDisponivel: limiteDisp.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }),
          limiteTotal: limiteTotal.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }),
          valorAberto: valorAberto.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }),
          valorTotal: valorTotal.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }),
          status: (f.status as "aberta" | "vencida" | "paga") ?? 'aberta',
          statusColor: statusColor(f.status ?? 'aberta'),
          diasAtraso: f.dias_atraso ?? 0,
        };
      });

      // Filtro por hierarquia
      if (isPAUser && paId) {
        mapped = mapped.filter(f => {
          // compara pelo nome do PA (já que pa_id integer está em pas.pa_id)
          return f.pa === paNome;
        });
      } else if (isCooperativaUser && cooperativaId) {
        mapped = mapped.filter(f => f.cooperativa === cooperativaNome);
      }

      setFaturas(mapped);

      // Montar lista de PAs únicos para o filtro
      const pasUnicos = [...new Set(mapped.map(f => f.pa).filter(p => p !== '—'))].sort();
      setListaPas(pasUnicos);
    } catch (err: any) {
      console.error('Erro ao buscar faturas:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchListaPas = async () => {
    let q = supabase.from('pas').select('nome').order('nome');
    if (isCooperativaUser && cooperativaId) q = q.eq('cooperativa_id', cooperativaId);
    const { data } = await q;
    if (data) setListaPas(data.map(p => p.nome));
  };

  // Aplicar filtros locais
  const faturasExibidas = faturas.filter(f => {
    if (filtros.nome && !f.cooperado.toLowerCase().includes(filtros.nome.toLowerCase())) return false;
    if (filtros.cpf && !f.cpf.replace(/\D/g, '').includes(filtros.cpf.replace(/\D/g, ''))) return false;
    if (filtros.pa !== 'todos' && f.pa !== filtros.pa) return false;
    if (filtros.referencia && !f.referencia.includes(filtros.referencia)) return false;
    if (filtros.vencimento && f.vencimentoRaw !== filtros.vencimento) return false;
    if (filtros.status !== 'todos' && f.status !== filtros.status) return false;
    return true;
  });

  // KPIs
  const totalFaturas = faturasExibidas.length;
  const faturasAbertas = faturasExibidas.filter(f => f.status === 'aberta').length;
  const faturasVencidas = faturasExibidas.filter(f => f.status === 'vencida').length;
  const totalReceber = faturasExibidas.reduce((acc, f) => {
    return acc + parseFloat(f.valorAberto.replace('R$\u00a0', '').replace(/\./g, '').replace(',', '.')) || 0;
  }, 0);

  // Busca para alterar vencimento
  const handleBuscarCooperado = (term: string) => {
    setCpfSearch(term);
    if (term.length >= 3) {
      const cpfLimpo = term.replace(/\D/g, '');
      const found = faturas.find(f =>
        f.cpf.replace(/\D/g, '').includes(cpfLimpo) ||
        f.cooperado.toLowerCase().includes(term.toLowerCase())
      );
      if (found) {
        setCooperadoEncontrado(found);
        const dia = found.vencimento.split('/')[0];
        setVencimentoAtual(dia);
        setMelhorDiaCompra(((parseInt(dia) - 5 + 30) % 30).toString().padStart(2, '0'));
      } else {
        setCooperadoEncontrado(null);
        setVencimentoAtual("--"); setMelhorDiaCompra("--");
      }
    } else {
      setCooperadoEncontrado(null);
      setVencimentoAtual("--"); setMelhorDiaCompra("--");
    }
  };

  const handleConfirmarAlteracao = () => {
    if (!cooperadoEncontrado || !selectedDayVencimento) return alert('Preencha todos os campos');
    setShowConfirmarVencimentoModal(true);
  };

  const confirmarAlteracaoVencimento = async () => {
    if (!cooperadoEncontrado) return;
    setSavingVencimento(true);
    try {
      // Atualiza melhor_dia_compra no cartão
      const { error } = await supabase
        .from('cartoes')
        .update({ melhor_dia_compra: parseInt(selectedDayVencimento) })
        .eq('id', cooperadoEncontrado.cartaoId);
      if (error) throw error;
      setShowConfirmarVencimentoModal(false);
      setShowSucessoVencimentoModal(true);
    } catch (err: any) {
      alert('Erro ao alterar vencimento: ' + err.message);
    } finally {
      setSavingVencimento(false);
    }
  };

  const fecharModalSucesso = () => {
    setShowSucessoVencimentoModal(false);
    setCpfSearch(""); setSelectedDayVencimento("");
    setCooperadoEncontrado(null); setVencimentoAtual("--"); setMelhorDiaCompra("--");
  };

  return (
    <div className="mt-[40px]">

      {/* ── ABA LISTAGEM ─────────────────────────────────────────────── */}
      {activeTab === "listagem" && (
        <div className="space-y-6 pt-[24px]">
          {/* KPIs */}
          <div className="grid grid-cols-4 gap-6 mb-4">
            {[
              { icon: <FileText className="w-8 h-8 text-[#428177]" />, label: 'Total Faturas', value: loading ? '…' : totalFaturas },
              { icon: <Clock className="w-8 h-8 text-[#4A90E2]" />, label: 'Faturas Abertas', value: loading ? '…' : faturasAbertas },
              { icon: <AlertCircle className="w-8 h-8 text-[#EF5350]" />, label: 'Faturas Vencidas', value: loading ? '…' : faturasVencidas },
              { icon: <DollarSign className="w-8 h-8 text-[#009688]" />, label: 'Total a Receber',
                value: loading ? '…' : new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(totalReceber) },
            ].map((kpi, i) => (
              <div key={i} className="bg-white rounded-lg border border-[#E8EDF2] p-6 shadow-sm">
                <div className="flex items-center gap-3 mb-3">{kpi.icon}<div className="text-sm text-gray-600">{kpi.label}</div></div>
                <div className="text-3xl text-gray-900 font-parkinsans font-extrabold">{kpi.value}</div>
              </div>
            ))}
          </div>

          {/* Filtros */}
          <div className="bg-white rounded-2xl border border-[#E8EDF2] overflow-hidden">
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-3 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[#4A5565] text-sm font-parkinsans">Nome do Cooperado</label>
                  <input placeholder="Digite o nome" value={filtros.nome}
                    onChange={e => setFiltros({ ...filtros, nome: e.target.value })}
                    className="min-h-[40px] px-3 py-2 rounded-[8px] outline outline-1 outline-[#D1D5DC] text-sm font-raleway focus:outline-2 focus:outline-[#428177]" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[#4A5565] text-sm font-parkinsans">CPF / CNPJ</label>
                  <input placeholder="Digite CPF ou CNPJ" value={filtros.cpf}
                    onChange={e => setFiltros({ ...filtros, cpf: e.target.value })}
                    className="min-h-[40px] px-3 py-2 rounded-[8px] outline outline-1 outline-[#D1D5DC] text-sm font-raleway focus:outline-2 focus:outline-[#428177]" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[#4A5565] text-sm font-parkinsans">PA</label>
                  <select value={filtros.pa} onChange={e => setFiltros({ ...filtros, pa: e.target.value })}
                    disabled={isPAUser}
                    className="appearance-none min-h-[40px] px-3 py-2 pr-10 rounded-[8px] outline outline-1 outline-[#D1D5DC] text-sm font-raleway focus:outline-2 focus:outline-[#428177] bg-white disabled:opacity-50">
                    {isPAUser ? <option value={paNome}>{paNome}</option> : (
                      <>
                        <option value="todos">Todos os PAs</option>
                        {listaPas.map(p => <option key={p} value={p}>{p}</option>)}
                      </>
                    )}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[#4A5565] text-sm font-parkinsans">Mês de Referência</label>
                  <div className="relative">
                    <input type="text" placeholder="mm/aaaa" maxLength={7} value={filtros.referencia}
                      onChange={e => {
                        const v = e.target.value.replace(/\D/g, '');
                        setFiltros({ ...filtros, referencia: v.length >= 2 ? v.slice(0,2)+'/'+v.slice(2,6) : v });
                      }}
                      className="w-full min-h-[40px] px-3 py-2 pr-10 rounded-[8px] outline outline-1 outline-[#D1D5DC] text-sm font-raleway focus:outline-2 focus:outline-[#428177]" />
                    <Calendar className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                  </div>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[#4A5565] text-sm font-parkinsans">Vencimento</label>
                  <div className="relative">
                    <input type="date" value={filtros.vencimento}
                      onChange={e => setFiltros({ ...filtros, vencimento: e.target.value })}
                      className="w-full min-h-[40px] px-3 py-2 pr-10 rounded-[8px] outline outline-1 outline-[#D1D5DC] text-sm font-raleway focus:outline-2 focus:outline-[#428177]" />
                    <Calendar className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                  </div>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[#4A5565] text-sm font-parkinsans">Status</label>
                  <select value={filtros.status} onChange={e => setFiltros({ ...filtros, status: e.target.value })}
                    className={`appearance-none min-h-[40px] px-3 py-2 pr-10 rounded-[8px] text-sm font-raleway bg-white ${
                      filtros.status !== 'todos' ? 'outline outline-2 outline-[#428177] text-[#428177] font-medium' : 'outline outline-1 outline-[#D1D5DC]'
                    }`}>
                    <option value="todos">Todos os Status</option>
                    <option value="aberta">Aberta</option>
                    <option value="vencida">Vencida</option>
                    <option value="paga">Paga</option>
                  </select>
                </div>
              </div>
              <div className="flex items-center justify-end gap-3 pt-2">
                <button onClick={() => setFiltros({ nome:'', cpf:'', pa: isPAUser?paNome:'todos', referencia:'', vencimento:'', status:'todos' })}
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm">
                  Limpar Filtros
                </button>
                <button className="flex items-center gap-2 px-4 py-2 bg-[#428177] text-white rounded-lg hover:bg-[#356860] transition-colors text-sm">
                  <Download className="w-4 h-4" />Exportar Relatório
                </button>
              </div>
            </div>
          </div>

          {/* Tabela */}
          <div className="bg-white rounded-2xl border border-[#E8EDF2] overflow-hidden">
            {loading ? (
              <div className="p-12 flex justify-center">
                <div className="w-8 h-8 border-4 border-[#428177] border-t-transparent rounded-full animate-spin" />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gray-50 border-b border-[#E8EDF2]">
                      {['Cooperado / CPF','Coop / PA','Mês Ref.','Vencimento','Limites','Valores','Status',''].map(h => (
                        <th key={h} className="px-6 py-4 text-left text-xs text-gray-600 uppercase tracking-wider">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {faturasExibidas.map((f) => (
                      <tr key={f.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4">
                          <p className="text-[#364153] text-sm">{f.cooperado}</p>
                          <p className="text-[#6a7282] text-xs">CPF: {f.cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4')}</p>
                        </td>
                        <td className="px-6 py-4">
                          <p className="text-[#364153] text-sm">{(isPAUser || isCooperativaUser) ? cooperativaNome : f.cooperativa}</p>
                          <p className="text-[#6a7282] text-xs">{isPAUser ? paNome : f.pa}</p>
                        </td>
                        <td className="px-6 py-4"><p className="text-[#364153] text-sm">{f.referencia}</p></td>
                        <td className="px-6 py-4">
                          <p className="text-[#364153] text-sm">{f.vencimento}</p>
                          {f.diasAtraso > 0 && <p className="text-red-500 text-xs">{f.diasAtraso} dias atraso</p>}
                        </td>
                        <td className="px-6 py-4">
                          <p className="text-green-600 text-sm">{f.limiteDisponivel}</p>
                          <p className="text-[#6a7282] text-xs">de {f.limiteTotal}</p>
                        </td>
                        <td className="px-6 py-4">
                          <p className="text-red-600 text-sm">{f.valorAberto}</p>
                          <p className="text-[#6a7282] text-xs">Total: {f.valorTotal}</p>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`px-3 py-1 rounded-full text-xs uppercase ${f.statusColor}`}>{f.status}</span>
                        </td>
                        <td className="px-6 py-4">
                          <button className="text-[#428177] hover:text-[#356860] transition-colors"
                            onClick={() => onNavigateToDetails && onNavigateToDetails({
                              cooperado: f.cooperado, conta: f.conta, referencia: f.referencia,
                              vencimento: f.vencimento, valorAberto: f.valorAberto, valorTotal: f.valorTotal, status: f.status,
                            })}>
                            <Eye className="w-5 h-5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {faturasExibidas.length === 0 && (
                  <div className="p-12 text-center"><p className="text-gray-500">Nenhuma fatura encontrada.</p></div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── ABA ALTERAR VENCIMENTO ───────────────────────────────────── */}
      {activeTab === "alterar" && (
        <div className="flex items-center justify-center py-12">
          <div className="bg-white rounded-2xl border border-[#E8EDF2] p-8 w-full max-w-2xl">
            <div className="flex items-center gap-3 mb-6">
              <div className="bg-gray-100 p-3 rounded-lg"><FileText className="w-6 h-6 text-[#428177]" /></div>
              <h2 className="text-gray-900">Alteração de Ciclo de Faturamento</h2>
            </div>

            <div className="flex flex-col gap-1.5 mb-6">
              <label className="text-[#4A5565] text-sm font-parkinsans">CPF do Cooperado</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input type="text" placeholder="Digite o CPF do cooperado..." value={cpfSearch}
                  onChange={e => handleBuscarCooperado(e.target.value)}
                  className="w-full min-h-[40px] pl-10 pr-4 py-2 rounded-[8px] outline outline-1 outline-[#D1D5DC] text-sm font-raleway focus:outline-2 focus:outline-[#428177]" />
              </div>
            </div>

            <div className="bg-gray-50 rounded-xl p-6 mb-6">
              <h3 className="text-gray-900 mb-4 uppercase tracking-wide text-sm">Configuração Atual</h3>
              {cooperadoEncontrado ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 gap-3 pb-4 border-b border-gray-200">
                    <div><p className="text-gray-500 text-sm mb-1">Nome:</p><p className="text-gray-900 font-medium">{cooperadoEncontrado.cooperado}</p></div>
                    <div className="grid grid-cols-2 gap-4">
                      <div><p className="text-gray-500 text-sm mb-1">CPF:</p><p className="text-gray-900">{cooperadoEncontrado.cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4')}</p></div>
                      <div><p className="text-gray-500 text-sm mb-1">PA:</p><p className="text-gray-900">{cooperadoEncontrado.pa}</p></div>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4 pt-2">
                    <div><p className="text-gray-500 text-sm mb-1">Dia de Vencimento Atual:</p><p className="text-gray-900 font-medium">{vencimentoAtual}</p></div>
                    <div><p className="text-gray-500 text-sm mb-1">Melhor dia de compra:</p><p className="text-gray-900 font-medium">{melhorDiaCompra}</p></div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-4"><p className="text-gray-400 text-sm">Digite o CPF para visualizar os dados do cooperado</p></div>
              )}
            </div>

            <div className="mb-6">
              <label className="block text-gray-700 text-sm mb-3">Novo Dia de Vencimento</label>
              <div className="grid grid-cols-3 gap-3">
                {["05","10","15","20","25","30"].map(dia => (
                  <button key={dia} onClick={() => setSelectedDayVencimento(dia)}
                    className={`py-3 rounded-xl border transition-all ${selectedDayVencimento === dia ? 'border-[#428177] bg-[#428177] text-white' : 'border-gray-200 bg-white text-gray-900 hover:border-[#428177]'}`}>
                    Dia {dia}
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-blue-50 rounded-xl p-4 mb-6 grid grid-cols-2 gap-4">
              <div>
                <p className="text-blue-600 text-sm uppercase mb-1">Novo Ciclo</p>
                <p className="text-gray-900">Vencimento todo dia {selectedDayVencimento || "--"}</p>
              </div>
              <div>
                <p className="text-blue-600 text-sm uppercase mb-1">Melhor Data de Compra</p>
                <p className="text-gray-900">Dia {selectedDayVencimento ? ((parseInt(selectedDayVencimento)+20)%30).toString().padStart(2,'0') : "--"}</p>
              </div>
            </div>

            <button onClick={handleConfirmarAlteracao}
              className="w-full bg-[#428177] text-white py-3 rounded-xl hover:bg-[#357063] transition-colors">
              Confirmar Alteração
            </button>
          </div>
        </div>
      )}

      {/* Modal Confirmar Vencimento */}
      {showConfirmarVencimentoModal && cooperadoEncontrado && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-8 max-w-md w-full mx-4">
            <h3 className="text-gray-900 mb-6">Confirmar Alteração de Vencimento</h3>
            <div className="space-y-4 mb-6">
              <div className="bg-gray-50 rounded-xl p-4">
                <p className="text-gray-600 text-sm mb-2">Cooperado</p>
                <p className="text-gray-900 font-medium">{cooperadoEncontrado.cooperado}</p>
                <p className="text-gray-500 text-xs">CPF: {cooperadoEncontrado.cpf} | Conta: {cooperadoEncontrado.conta}</p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gray-50 rounded-xl p-4">
                  <p className="text-gray-600 text-sm mb-2">Vencimento Atual</p>
                  <p className="text-gray-900 font-medium">Dia {vencimentoAtual}</p>
                </div>
                <div className="bg-gray-50 rounded-xl p-4">
                  <p className="text-gray-600 text-sm mb-2">Novo Vencimento</p>
                  <p className="text-[#428177] font-medium">Dia {selectedDayVencimento}</p>
                </div>
              </div>
            </div>
            <p className="text-gray-600 text-sm mb-6 text-center">Deseja confirmar a alteração do ciclo de faturamento?</p>
            <div className="flex gap-3">
              <button onClick={confirmarAlteracaoVencimento} disabled={savingVencimento}
                className="flex-1 bg-[#428177] text-white py-3 rounded-xl hover:bg-[#357063] transition-colors disabled:opacity-50">
                {savingVencimento ? 'Salvando...' : 'Confirmar'}
              </button>
              <button onClick={() => setShowConfirmarVencimentoModal(false)}
                className="flex-1 bg-gray-100 text-gray-700 py-3 rounded-xl hover:bg-gray-200 transition-colors">
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Sucesso Vencimento */}
      {showSucessoVencimentoModal && cooperadoEncontrado && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-8 max-w-md w-full mx-4 flex flex-col items-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
              <Check className="w-8 h-8 text-green-600" />
            </div>
            <h3 className="text-gray-900 mb-2 text-center">Vencimento Alterado com Sucesso!</h3>
            <p className="text-gray-600 text-sm text-center mb-6">As novas datas entrarão em vigor a partir do próximo ciclo.</p>
            <div className="w-full space-y-3 mb-6">
              <div className="bg-gray-50 rounded-xl p-3">
                <p className="text-gray-600 text-xs mb-1">Cooperado</p>
                <p className="text-gray-900 text-sm font-medium">{cooperadoEncontrado.cooperado}</p>
              </div>
              <div className="bg-gray-50 rounded-xl p-3">
                <p className="text-gray-600 text-xs mb-1">Novo Dia de Vencimento</p>
                <p className="text-[#428177] font-medium">Todo dia {selectedDayVencimento}</p>
              </div>
            </div>
            <button onClick={fecharModalSucesso}
              className="w-full bg-[#428177] text-white py-3 rounded-xl hover:bg-[#357063] transition-colors">
              Fechar
            </button>
          </div>
        </div>
      )}

      {/* ── ABA CONTESTAR ────────────────────────────────────────────── */}
      {activeTab === "contestar" && (
        <FaturasContestarCompra faturasBase={faturas as any} />
      )}

      {/* ── ABA ANTECIPAR ────────────────────────────────────────────── */}
      {activeTab === "antecipar" && (
        <TransacoesAnteciparTab
          isCooperativaUser={isCooperativaUser}
          cooperativaNome={cooperativaNome}
          isPAUser={isPAUser}
          paNome={paNome}
        />
      )}
    </div>
  );
}
