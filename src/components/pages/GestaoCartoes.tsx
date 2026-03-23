import { useState, useEffect } from "react";
import {
  CreditCard, Shield, AlertCircle, Eye, Search,
  Package, Truck, CheckCircle, ArrowUpDown,
  Pencil, Plus, Save,
} from "lucide-react";
import { supabase } from "../../../lib/supabase";
import { CardDetailsModal } from "../CardDetailsModal";

export function getGestaoCartoesTabs(isPAUser: boolean) {
  const allTabs = [
    { id: "gestao", label: "Gestão de Cartões" },
    { id: "entrega", label: "Acompanhar Entrega" },
    { id: "upgrade", label: "Upgrade/Downgrade" },
    { id: "anuidade", label: "Anuidade Cooperado" },
    { id: "anuidade_produto", label: "Anuidade Produto" },
    { id: "configuracoes", label: "Configurações" },
  ];
  if (isPAUser) return allTabs.filter(t => t.id !== "anuidade_produto" && t.id !== "configuracoes");
  return allTabs;
}

type Card = {
  id: string;
  cardNumber: string;
  cooperado: string;
  cooperativa: string;
  pa: string;
  conta: string;
  limiteTotal: string;
  disponivel: string;
  status: string;
  statusColor: string;
  tipo: string;
  bandeira: string;
  validade: string;
};

type Delivery = {
  id: string;
  cooperado: string;
  cpf: string;
  cooperativa: string;
  pa: string;
  produto: string;
  dataSolicitacao: string;
  dataEstimadaEntrega: string;
  endereco: string;
  status: string;
  rastreio: string;
};

type Upgrade = {
  id: string;
  cooperado: string;
  cartaoAnterior: string;
  cartaoNovo: string;
  motivo: string;
  data: string;
};

type ConfigProduto = {
  produto_nome: string;
  valor_anuidade_titular: number;
  valor_anuidade_adicional: number;
  multa_atraso_perc: number;
  juros_mora_mensal: number;
  juros_rotativo_perc: number;
  taxa_saque_perc: number;
};

type GestaoCartoesProps = {
  isCooperativaUser?: boolean;
  cooperativaNome?: string;
  cooperativaId?: number | null;
  isPAUser?: boolean;
  paNome?: string;
  paId?: number | null;
  activeTab?: string;
  onTabChange?: (tab: string) => void;
};

const SELECT_CLS = "appearance-none min-h-[40px] px-3 py-2 pr-10 rounded-[8px] outline outline-1 outline-[#D1D5DC] text-sm font-raleway focus:outline-2 focus:outline-[#428177] bg-white";

const cardStatusColor = (s: string) => {
  if (s === 'ativo') return 'bg-green-100 text-green-700';
  if (s === 'bloqueado') return 'bg-orange-100 text-orange-700';
  return 'bg-red-100 text-red-700';
};

const deliveryStatusColor = (s: string) => {
  if (s === 'entregue') return 'bg-green-100 text-green-800';
  if (s === 'em_transito') return 'bg-blue-100 text-blue-800';
  return 'bg-orange-100 text-orange-800';
};

export function GestaoCartoes({
  isCooperativaUser = false,
  cooperativaNome = "",
  cooperativaId = null,
  isPAUser = false,
  paNome = "",
  paId = null,
  activeTab: externalActiveTab,
  onTabChange,
}: GestaoCartoesProps) {
  const [internalActiveTab, setInternalActiveTab] = useState("gestao");
  const activeTab = externalActiveTab || internalActiveTab;
  const handleTabChange = (tab: string) => {
    onTabChange ? onTabChange(tab) : setInternalActiveTab(tab);
  };

  // ── GESTÃO DE CARTÕES ──────────────────────────────────────────────────────
  const [cards, setCards] = useState<Card[]>([]);
  const [loadingCards, setLoadingCards] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCooperativa, setSelectedCooperativa] = useState(isPAUser || isCooperativaUser ? cooperativaNome : "todas");
  const [selectedStatus, setSelectedStatus] = useState("todos");
  const [showCardDetails, setShowCardDetails] = useState(false);
  const [selectedCard, setSelectedCard] = useState<Card | null>(null);
  const [listaCooperativas, setListaCooperativas] = useState<string[]>([]);

  // ── ACOMPANHAR ENTREGA ─────────────────────────────────────────────────────
  const [deliveries, setDeliveries] = useState<Delivery[]>([]);
  const [loadingDeliveries, setLoadingDeliveries] = useState(true);
  const [filtroCooperado, setFiltroCooperado] = useState("");
  const [filtroCPF, setFiltroCPF] = useState("");
  const [filtroCooperativaEntrega, setFiltroCooperativaEntrega] = useState(isPAUser || isCooperativaUser ? cooperativaNome : "todas");
  const [filtroPAEntrega, setFiltroPAEntrega] = useState(isPAUser ? paNome : "todos");
  const [filtroProduto, setFiltroProduto] = useState("todos");
  const [filtroDataSolicitacao, setFiltroDataSolicitacao] = useState("");
  const [filtroDataEstimada, setFiltroDataEstimada] = useState("");
  const [filtroStatusEntrega, setFiltroStatusEntrega] = useState("todos");
  const [listaPasEntrega, setListaPasEntrega] = useState<string[]>([]);

  // ── UPGRADE ────────────────────────────────────────────────────────────────
  const [upgrades, setUpgrades] = useState<Upgrade[]>([]);
  const [cpfUpgrade, setCpfUpgrade] = useState("");
  const [loadingUpgrade, setLoadingUpgrade] = useState(false);

  // ── CONFIGURAÇÕES ──────────────────────────────────────────────────────────
  const [configProdutos, setConfigProdutos] = useState<ConfigProduto[]>([]);
  const [configEditando, setConfigEditando] = useState<ConfigProduto | null>(null);
  const [savingConfig, setSavingConfig] = useState(false);

  useEffect(() => {
    fetchCards();
    fetchDeliveries();
    fetchListaCooperativas();
    fetchListaPas();
    if (activeTab === 'configuracoes') fetchConfigProdutos();
  }, [isCooperativaUser, cooperativaId, isPAUser, paId]);

  useEffect(() => {
    if (activeTab === 'configuracoes') fetchConfigProdutos();
  }, [activeTab]);

  const fetchCards = async () => {
    setLoadingCards(true);
    try {
      let query = supabase
        .from('cartoes')
        .select(`
          id, numero_mascarado, tipo, bandeira, categoria,
          limite_total, limite_disponivel, status, bloqueado,
          data_validade, conta,
          cooperado_id,
          cooperados(
            nome, cpf,
            cooperativas(nome),
            pas(nome)
          )
        `)
        .order('created_at', { ascending: false })
        .limit(300);

      const { data, error } = await query;
      if (error) throw error;

      let mapped: Card[] = (data || []).map((c: any) => {
        const coop = c.cooperados;
        const cooperativa = coop?.cooperativas;
        const pa = coop?.pas;
        return {
          id: c.id,
          cardNumber: c.numero_mascarado,
          cooperado: coop?.nome ?? '—',
          cooperativa: cooperativa?.nome ?? '—',
          pa: pa?.nome ?? '—',
          conta: c.conta ?? c.id,
          limiteTotal: Number(c.limite_total ?? 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }),
          disponivel: Number(c.limite_disponivel ?? 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }),
          status: c.bloqueado ? 'bloqueado' : (c.status ?? 'ativo'),
          statusColor: cardStatusColor(c.bloqueado ? 'bloqueado' : (c.status ?? 'ativo')),
          tipo: c.tipo ?? '',
          bandeira: c.bandeira ?? '',
          validade: c.data_validade ?? '',
        };
      });

      // Filtro por hierarquia
      if (isPAUser && paNome) mapped = mapped.filter(c => c.pa === paNome);
      else if (isCooperativaUser && cooperativaNome) mapped = mapped.filter(c => c.cooperativa === cooperativaNome);

      setCards(mapped);
    } catch (err: any) {
      console.error('Erro cartões:', err.message);
    } finally {
      setLoadingCards(false);
    }
  };

  const fetchDeliveries = async () => {
    setLoadingDeliveries(true);
    try {
      let query = supabase
        .from('logistica_entregas')
        .select(`
          id, status_atual, codigo_rastreio, transportadora,
          data_postagem, data_entrega_efetiva,
          cartao_id,
          cartoes(
            id, tipo, bandeira,
            cooperados(
              nome, cpf,
              cooperativas(nome),
              pas(nome)
            )
          )
        `)
        .order('data_postagem', { ascending: false })
        .limit(200);

      const { data, error } = await query;
      if (error) throw error;

      let mapped: Delivery[] = (data || []).map((d: any) => {
        const cartao = d.cartoes;
        const coop = cartao?.cooperados;
        return {
          id: d.id,
          cooperado: coop?.nome ?? '—',
          cpf: coop?.cpf ?? '',
          cooperativa: coop?.cooperativas?.nome ?? '—',
          pa: coop?.pas?.nome ?? '—',
          produto: `${cartao?.bandeira ?? ''} ${cartao?.tipo ?? ''}`.trim() || '—',
          dataSolicitacao: d.data_postagem ? new Date(d.data_postagem).toLocaleDateString('pt-BR') : '—',
          dataEstimadaEntrega: '—',
          endereco: '—',
          status: d.status_atual ?? 'em_transito',
          rastreio: d.codigo_rastreio ?? '-',
        };
      });

      // Filtro por hierarquia
      if (isPAUser && paNome) mapped = mapped.filter(d => d.pa === paNome);
      else if (isCooperativaUser && cooperativaNome) mapped = mapped.filter(d => d.cooperativa === cooperativaNome);

      setDeliveries(mapped);
    } catch (err: any) {
      console.error('Erro entregas:', err.message);
    } finally {
      setLoadingDeliveries(false);
    }
  };

  const fetchListaCooperativas = async () => {
    const { data } = await supabase.from('cooperativas').select('nome').order('nome');
    if (data) setListaCooperativas(data.map(c => c.nome));
  };

  const fetchListaPas = async () => {
    let q = supabase.from('pas').select('nome').order('nome');
    if (isCooperativaUser && cooperativaId) q = q.eq('cooperativa_id', cooperativaId);
    const { data } = await q;
    if (data) setListaPasEntrega(data.map(p => p.nome));
  };

  const fetchUpgradesCooperado = async (cpf: string) => {
    if (cpf.length < 3) return;
    setLoadingUpgrade(true);
    try {
      const cpfLimpo = cpf.replace(/\D/g, '');
      const { data: coopData } = await supabase
        .from('cooperados').select('id').ilike('cpf', `%${cpfLimpo}%`).single();
      if (!coopData) { setUpgrades([]); setLoadingUpgrade(false); return; }

      const { data } = await supabase
        .from('historico_upgrades')
        .select(`
          id, motivo, data_alteracao,
          cartao_anterior_id, cartao_novo_id,
          cooperado_id,
          cooperados(nome)
        `)
        .eq('cooperado_id', coopData.id)
        .order('data_alteracao', { ascending: false });

      setUpgrades((data || []).map((u: any) => ({
        id: u.id,
        cooperado: u.cooperados?.nome ?? '—',
        cartaoAnterior: u.cartao_anterior_id ?? '—',
        cartaoNovo: u.cartao_novo_id ?? '—',
        motivo: u.motivo ?? '—',
        data: u.data_alteracao ? new Date(u.data_alteracao).toLocaleDateString('pt-BR') : '—',
      })));
    } catch (err: any) {
      console.error('Erro upgrades:', err.message);
    } finally {
      setLoadingUpgrade(false);
    }
  };

  const fetchConfigProdutos = async () => {
    const { data } = await supabase.from('configuracoes_produtos').select('*').order('produto_nome');
    if (data) setConfigProdutos(data);
  };

  const saveConfigProduto = async (config: ConfigProduto) => {
    setSavingConfig(true);
    try {
      const { error } = await supabase
        .from('configuracoes_produtos')
        .upsert([config], { onConflict: 'produto_nome' });
      if (error) throw error;
      alert('Configurações salvas!');
      setConfigEditando(null);
      fetchConfigProdutos();
    } catch (err: any) {
      alert('Erro ao salvar: ' + err.message);
    } finally {
      setSavingConfig(false);
    }
  };

  // ── FILTROS LOCAIS ─────────────────────────────────────────────────────────
  const filteredCards = cards.filter(c => {
    if (searchQuery && !c.cooperado.toLowerCase().includes(searchQuery.toLowerCase()) &&
      !c.id.toLowerCase().includes(searchQuery.toLowerCase()) &&
      !c.cardNumber.includes(searchQuery)) return false;
    if (selectedCooperativa !== 'todas' && c.cooperativa !== selectedCooperativa) return false;
    if (selectedStatus !== 'todos' && c.status !== selectedStatus) return false;
    return true;
  });

  const filteredDeliveries = deliveries.filter(d => {
    if (filtroCooperado && !d.cooperado.toLowerCase().includes(filtroCooperado.toLowerCase())) return false;
    if (filtroCPF && !d.cpf.replace(/\D/g,'').includes(filtroCPF.replace(/\D/g,''))) return false;
    if (!isCooperativaUser && !isPAUser && filtroCooperativaEntrega !== 'todas' && d.cooperativa !== filtroCooperativaEntrega) return false;
    if (filtroPAEntrega !== 'todos' && d.pa !== filtroPAEntrega) return false;
    if (filtroProduto !== 'todos' && d.produto !== filtroProduto) return false;
    if (filtroStatusEntrega !== 'todos' && d.status !== filtroStatusEntrega) return false;
    return true;
  });

  const activeCards = filteredCards.filter(c => c.status === 'ativo').length;
  const blockedCards = filteredCards.filter(c => c.status === 'bloqueado').length;
  const expiredCards = filteredCards.filter(c => c.status === 'vencido' || c.status === 'expirado').length;

  return (
    <div className="mt-[40px]">

      {/* ── ABA GESTÃO DE CARTÕES ──────────────────────────────────────────── */}
      {activeTab === "gestao" && (
        <div className="space-y-6 pt-[24px]">
          {isPAUser && (
            <div className="bg-[#428177]/10 border border-[#428177]/20 rounded-lg px-4 py-3">
              <p className="text-sm text-[#364153]">
                Exibindo <span className="font-semibold text-[#428177]">{filteredCards.length}</span> cartão(ões) da{' '}
                <span className="font-semibold text-[#428177]">{cooperativaNome}</span> -{' '}
                <span className="font-semibold text-[#428177]">{paNome}</span>
              </p>
            </div>
          )}

          {/* KPIs */}
          <div className="grid grid-cols-3 gap-6 mb-4">
            {[
              { icon: <CreditCard className="w-8 h-8 text-green-600" />, label: 'Cartões Ativos', value: loadingCards ? '…' : activeCards },
              { icon: <Shield className="w-8 h-8 text-orange-600" />, label: 'Cartões Bloqueados', value: loadingCards ? '…' : blockedCards },
              { icon: <AlertCircle className="w-8 h-8 text-red-600" />, label: 'Cartões Vencidos', value: loadingCards ? '…' : expiredCards },
            ].map((kpi, i) => (
              <div key={i} className="bg-white rounded-lg p-6 border border-[#E8EDF2] shadow-sm">
                <div className="flex items-center gap-3 mb-3">{kpi.icon}<div className="text-sm text-gray-600">{kpi.label}</div></div>
                <div className="text-3xl text-gray-900 font-parkinsans font-extrabold">{kpi.value}</div>
              </div>
            ))}
          </div>

          {/* Filtros */}
          <div className="bg-white rounded-lg border border-gray-200 p-4 mb-6">
            <div className="flex items-center gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input type="text" placeholder="Buscar por nome, ID ou cartão..." value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="w-full min-h-[40px] pl-10 pr-4 py-2 rounded-[8px] outline outline-1 outline-[#D1D5DC] text-sm font-raleway focus:outline-2 focus:outline-[#428177]" />
              </div>
              {!isCooperativaUser && !isPAUser && (
                <select value={selectedCooperativa} onChange={e => setSelectedCooperativa(e.target.value)}
                  className={`${SELECT_CLS} min-w-[180px]`}>
                  <option value="todas">Todas</option>
                  {listaCooperativas.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              )}
              <select value={selectedStatus} onChange={e => setSelectedStatus(e.target.value)}
                className={`${SELECT_CLS} min-w-[180px]`}>
                <option value="todos">Todos</option>
                <option value="ativo">Ativo</option>
                <option value="bloqueado">Bloqueado</option>
                <option value="vencido">Vencido</option>
              </select>
            </div>
          </div>

          {/* Tabela */}
          <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
            {loadingCards ? (
              <div className="p-12 flex justify-center">
                <div className="w-8 h-8 border-4 border-[#428177] border-t-transparent rounded-full animate-spin" />
              </div>
            ) : (
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200 bg-gray-50">
                    {['ID / Cartão','Cooperado','Limite / Disp.','Status','Ações'].map(h => (
                      <th key={h} className={`px-6 py-4 text-xs text-gray-600 uppercase tracking-wide ${h === 'Ações' ? 'text-right' : 'text-left'}`}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filteredCards.map((card, i) => (
                    <tr key={card.id} className={`border-b border-gray-100 hover:bg-gray-50 transition-colors ${i === filteredCards.length-1 ? 'border-b-0' : ''}`}>
                      <td className="px-6 py-4">
                        <div className="flex flex-col">
                          <span className="text-gray-900 font-mono text-sm">{card.id.slice(0,8)}…</span>
                          <span className="text-sm text-gray-500">{card.cardNumber}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-col">
                          <span className="text-gray-900">{card.cooperado}</span>
                          <span className="text-sm text-gray-500">
                            {isCooperativaUser ? cooperativaNome : card.cooperativa} | {card.conta}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-col">
                          <span className="text-gray-900">{card.limiteTotal}</span>
                          <span className="text-sm text-green-600">{card.disponivel}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm ${card.statusColor}`}>{card.status}</span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button onClick={() => { setSelectedCard(card); setShowCardDetails(true); }}
                          className="inline-flex items-center justify-center w-8 h-8 rounded-lg hover:bg-gray-100 transition-colors">
                          <Eye className="w-5 h-5 text-gray-600" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            {!loadingCards && filteredCards.length === 0 && (
              <div className="p-12 text-center"><p className="text-gray-500">Nenhum cartão encontrado.</p></div>
            )}
          </div>

          <CardDetailsModal isOpen={showCardDetails} onClose={() => setShowCardDetails(false)} />
        </div>
      )}

      {/* ── ABA ACOMPANHAR ENTREGA ─────────────────────────────────────────── */}
      {activeTab === "entrega" && (
        <div className="space-y-6 pt-[24px]">
          {isPAUser && (
            <div className="bg-[#428177]/10 border border-[#428177]/20 rounded-lg px-4 py-3">
              <p className="text-sm text-[#364153]">
                Exibindo <span className="font-semibold text-[#428177]">{filteredDeliveries.length}</span> entrega(s) da{' '}
                <span className="font-semibold text-[#428177]">{cooperativaNome}</span> - <span className="font-semibold text-[#428177]">{paNome}</span>
              </p>
            </div>
          )}

          {/* Filtros */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="grid grid-cols-4 gap-4 mb-4">
              <div>
                <label className="text-[#4A5565] text-sm font-parkinsans mb-2 block">Cooperado</label>
                <input type="text" placeholder="Nome do cooperado" value={filtroCooperado}
                  onChange={e => setFiltroCooperado(e.target.value)}
                  className="w-full min-h-[40px] px-3 py-2 rounded-[8px] outline outline-1 outline-[#D1D5DC] text-sm font-raleway focus:outline-2 focus:outline-[#428177]" />
              </div>
              <div>
                <label className="text-[#4A5565] text-sm font-parkinsans mb-2 block">CPF</label>
                <input type="text" placeholder="Digite o CPF" value={filtroCPF}
                  onChange={e => setFiltroCPF(e.target.value)}
                  className="w-full min-h-[40px] px-3 py-2 rounded-[8px] outline outline-1 outline-[#D1D5DC] text-sm font-raleway focus:outline-2 focus:outline-[#428177]" />
              </div>
              {!isCooperativaUser && !isPAUser && (
                <div>
                  <label className="text-[#4A5565] text-sm font-parkinsans mb-2 block">Cooperativa</label>
                  <select value={filtroCooperativaEntrega} onChange={e => setFiltroCooperativaEntrega(e.target.value)} className={SELECT_CLS}>
                    <option value="todas">Todas as Cooperativas</option>
                    {listaCooperativas.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              )}
              {!isPAUser && (
                <div>
                  <label className="text-[#4A5565] text-sm font-parkinsans mb-2 block">PA</label>
                  <select value={filtroPAEntrega} onChange={e => setFiltroPAEntrega(e.target.value)} className={SELECT_CLS}>
                    <option value="todos">Todos os PAs</option>
                    {listaPasEntrega.map(p => <option key={p} value={p}>{p}</option>)}
                  </select>
                </div>
              )}
            </div>
            <div className="grid grid-cols-4 gap-4 mb-4">
              <div>
                <label className="text-[#4A5565] text-sm font-parkinsans mb-2 block">Produto</label>
                <select value={filtroProduto} onChange={e => setFiltroProduto(e.target.value)} className={SELECT_CLS}>
                  <option value="todos">Todos os Produtos</option>
                  {[...new Set(deliveries.map(d => d.produto))].map(p => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>
              <div>
                <label className="text-[#4A5565] text-sm font-parkinsans mb-2 block">Data Postagem</label>
                <input type="date" value={filtroDataSolicitacao} onChange={e => setFiltroDataSolicitacao(e.target.value)}
                  className="w-full min-h-[40px] px-3 py-2 rounded-[8px] outline outline-1 outline-[#D1D5DC] text-sm font-raleway focus:outline-2 focus:outline-[#428177]" />
              </div>
              <div>
                <label className="text-[#4A5565] text-sm font-parkinsans mb-2 block">Status</label>
                <select value={filtroStatusEntrega} onChange={e => setFiltroStatusEntrega(e.target.value)} className={SELECT_CLS}>
                  <option value="todos">Todos os Status</option>
                  <option value="em_producao">Em produção</option>
                  <option value="em_transito">Em entrega</option>
                  <option value="entregue">Entregue</option>
                </select>
              </div>
              <div className="flex items-end gap-3">
                <button onClick={() => { setFiltroCooperado(""); setFiltroCPF(""); setFiltroCooperativaEntrega(isPAUser||isCooperativaUser?cooperativaNome:"todas"); setFiltroPAEntrega(isPAUser?paNome:"todos"); setFiltroProduto("todos"); setFiltroDataSolicitacao(""); setFiltroStatusEntrega("todos"); }}
                  className="flex-1 px-4 py-2.5 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm">
                  Limpar
                </button>
                <button className="flex items-center gap-2 px-4 py-2.5 bg-[#364153] text-white rounded-lg hover:bg-[#2a3342] transition-colors text-sm">
                  <Package className="w-4 h-4" />Exportar
                </button>
              </div>
            </div>
          </div>

          {/* Tabela Entregas */}
          <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
            {loadingDeliveries ? (
              <div className="p-12 flex justify-center">
                <div className="w-8 h-8 border-4 border-[#428177] border-t-transparent rounded-full animate-spin" />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200 bg-gray-50">
                      {['Cooperado / CPF','Origem (Coop/PA)','Produto','Data Postagem','Endereço','Status / Rastreio'].map(h => (
                        <th key={h} className="px-6 py-4 text-left text-xs text-gray-600 uppercase tracking-wide">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filteredDeliveries.map(d => (
                      <tr key={d.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4">
                          <p className="text-[#2C3E50]">{d.cooperado}</p>
                          <p className="text-sm text-gray-500">CPF: {d.cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4')}</p>
                        </td>
                        <td className="px-6 py-4">
                          <p className="text-[#2C3E50]">{d.cooperativa}</p>
                          <p className="text-sm text-gray-500">{d.pa}</p>
                        </td>
                        <td className="px-6 py-4"><span className="text-[#2C3E50] font-semibold">{d.produto}</span></td>
                        <td className="px-6 py-4"><span className="text-[#2C3E50]">{d.dataSolicitacao}</span></td>
                        <td className="px-6 py-4"><span className="text-[#2C3E50]">{d.endereco}</span></td>
                        <td className="px-6 py-4">
                          <div className="flex flex-col gap-1">
                            <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm w-fit ${deliveryStatusColor(d.status)}`}>
                              {d.status.replace('_', ' ')}
                            </span>
                            <span className="text-sm text-gray-600">{d.rastreio}</span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {filteredDeliveries.length === 0 && (
                  <div className="p-12 text-center"><p className="text-gray-500">Nenhuma entrega encontrada.</p></div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── ABA UPGRADE/DOWNGRADE ─────────────────────────────────────────── */}
      {activeTab === "upgrade" && (
        <div className="space-y-6 pt-[24px]">
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h3 className="text-[#333333] font-semibold mb-4">Solicitar Upgrade ou Downgrade</h3>
            <div className="flex items-center gap-3">
              <input type="text" placeholder="Digite o CPF do cooperado" value={cpfUpgrade}
                onChange={e => setCpfUpgrade(e.target.value)}
                className="flex-1 px-4 py-2.5 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-400 text-gray-900" />
              <button onClick={() => fetchUpgradesCooperado(cpfUpgrade)}
                className="px-6 py-2.5 bg-[#364153] text-white rounded-lg hover:bg-[#2a3342] transition-colors font-medium">
                Buscar
              </button>
            </div>
          </div>

          {upgrades.length > 0 && (
            <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
              <div className="px-6 py-5 border-b border-gray-200 flex items-center justify-between">
                <h2 className="text-[#2C3E50] font-bold text-lg">Histórico de Upgrades — {upgrades[0]?.cooperado}</h2>
                <button className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#364153] text-white rounded-lg hover:bg-[#2a3342] transition-colors font-medium">
                  <ArrowUpDown className="w-4 h-4" />Nova Solicitação
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200 bg-gray-50">
                      {['Cartão Anterior','Cartão Novo','Motivo','Data'].map(h => (
                        <th key={h} className="px-6 py-4 text-left text-xs text-gray-600 uppercase tracking-wide">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {upgrades.map(u => (
                      <tr key={u.id} className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="px-6 py-4 text-gray-700 font-mono text-sm">{u.cartaoAnterior.slice(0,8)}…</td>
                        <td className="px-6 py-4 text-gray-700 font-mono text-sm">{u.cartaoNovo.slice(0,8)}…</td>
                        <td className="px-6 py-4 text-gray-700">{u.motivo}</td>
                        <td className="px-6 py-4 text-gray-700">{u.data}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
          {loadingUpgrade && (
            <div className="flex justify-center py-8">
              <div className="w-8 h-8 border-4 border-[#428177] border-t-transparent rounded-full animate-spin" />
            </div>
          )}
        </div>
      )}

      {/* ── ABA ANUIDADE COOPERADO ─────────────────────────────────────────── */}
      {activeTab === "anuidade" && (
        <div className="space-y-6 pt-[24px]">
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h3 className="text-[#333333] font-semibold mb-4">Consultar Anuidade do Cooperado</h3>
            <div className="flex items-center gap-3">
              <input type="text" placeholder="Digite o CPF do cooperado"
                className="flex-1 px-4 py-2.5 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-400 text-gray-900" />
              <button className="px-6 py-2.5 bg-[#364153] text-white rounded-lg hover:bg-[#2a3342] transition-colors font-medium">
                Buscar
              </button>
            </div>
          </div>
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <p className="text-gray-500 text-center py-8">Digite o CPF para consultar os dados de anuidade do cooperado.</p>
          </div>
        </div>
      )}

      {/* ── ABA ANUIDADE PRODUTO ───────────────────────────────────────────── */}
      {activeTab === "anuidade_produto" && (
        <div className="space-y-6 pt-[24px]">
          <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
            <div className="px-6 py-5 border-b border-gray-200">
              <h2 className="text-[#2C3E50] font-bold text-lg">Anuidade por Produto</h2>
              <p className="text-gray-500 text-sm mt-1">Valores de anuidade titular e adicional por produto.</p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200 bg-gray-50">
                    {['Produto','Anuidade Titular','Anuidade Adicional'].map(h => (
                      <th key={h} className="px-6 py-4 text-left text-xs text-gray-600 uppercase tracking-wide">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {configProdutos.map(p => (
                    <tr key={p.produto_nome} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="px-6 py-4 font-semibold text-[#2C3E50]">{p.produto_nome}</td>
                      <td className="px-6 py-4 text-gray-700">
                        {Number(p.valor_anuidade_titular ?? 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                      </td>
                      <td className="px-6 py-4 text-gray-700">
                        {Number(p.valor_anuidade_adicional ?? 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {configProdutos.length === 0 && (
                <div className="p-12 text-center"><p className="text-gray-500">Nenhuma configuração cadastrada.</p></div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── ABA CONFIGURAÇÕES ─────────────────────────────────────────────── */}
      {activeTab === "configuracoes" && (
        <div className="space-y-6 pt-[24px]">
          <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
            <div className="px-6 py-5 border-b border-gray-200 flex items-center justify-between">
              <div>
                <h2 className="text-[#2C3E50] font-bold text-lg">Configurações Financeiras por Produto</h2>
                <p className="text-gray-500 text-sm mt-1">Defina as taxas e custos por produto.</p>
              </div>
            </div>
            <div className="px-6 py-6 space-y-6">
              {configProdutos.map(p => (
                <div key={p.produto_nome} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <CreditCard className="w-6 h-6 text-[#2C3E50]" />
                      <h3 className="text-lg font-bold text-[#2C3E50]">{p.produto_nome.toUpperCase()}</h3>
                    </div>
                    <button onClick={() => setConfigEditando(configEditando?.produto_nome === p.produto_nome ? null : p)}
                      className="flex items-center gap-2 px-4 py-2 bg-[#364153] text-white rounded-lg text-sm hover:bg-[#2a3342] transition-colors">
                      <Pencil className="w-4 h-4" />{configEditando?.produto_nome === p.produto_nome ? 'Cancelar' : 'Editar'}
                    </button>
                  </div>
                  {configEditando?.produto_nome === p.produto_nome ? (
                    <div className="space-y-4">
                      <div className="grid grid-cols-3 gap-4">
                        {[
                          { label: 'Multa Atraso (%)', key: 'multa_atraso_perc' },
                          { label: 'Juros Mora Mensal (%)', key: 'juros_mora_mensal' },
                          { label: 'Juros Rotativo (%)', key: 'juros_rotativo_perc' },
                          { label: 'Taxa Saque (%)', key: 'taxa_saque_perc' },
                          { label: 'Anuidade Titular (R$)', key: 'valor_anuidade_titular' },
                          { label: 'Anuidade Adicional (R$)', key: 'valor_anuidade_adicional' },
                        ].map(field => (
                          <div key={field.key}>
                            <label className="block text-xs text-gray-600 mb-2">{field.label}</label>
                            <input type="number" step="0.01"
                              value={(configEditando as any)[field.key] ?? ''}
                              onChange={e => setConfigEditando({ ...configEditando, [field.key]: parseFloat(e.target.value) })}
                              className="w-full px-3 py-2 bg-white border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-gray-400 text-gray-900" />
                          </div>
                        ))}
                      </div>
                      <button onClick={() => saveConfigProduto(configEditando)} disabled={savingConfig}
                        className="flex items-center gap-2 px-6 py-2.5 bg-[#428177] text-white rounded-lg hover:bg-[#356860] transition-colors font-medium disabled:opacity-50">
                        <Save className="w-4 h-4" />{savingConfig ? 'Salvando...' : 'Salvar Configurações'}
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-3 gap-3 text-sm">
                      <div className="bg-gray-50 rounded p-3"><p className="text-gray-500 text-xs mb-1">Multa Atraso</p><p className="font-medium">{p.multa_atraso_perc ?? 0}%</p></div>
                      <div className="bg-gray-50 rounded p-3"><p className="text-gray-500 text-xs mb-1">Juros Mora</p><p className="font-medium">{p.juros_mora_mensal ?? 0}%</p></div>
                      <div className="bg-gray-50 rounded p-3"><p className="text-gray-500 text-xs mb-1">Juros Rotativo</p><p className="font-medium">{p.juros_rotativo_perc ?? 0}%</p></div>
                      <div className="bg-gray-50 rounded p-3"><p className="text-gray-500 text-xs mb-1">Taxa Saque</p><p className="font-medium">{p.taxa_saque_perc ?? 0}%</p></div>
                      <div className="bg-gray-50 rounded p-3"><p className="text-gray-500 text-xs mb-1">Anuidade Titular</p><p className="font-medium">{Number(p.valor_anuidade_titular ?? 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</p></div>
                      <div className="bg-gray-50 rounded p-3"><p className="text-gray-500 text-xs mb-1">Anuidade Adicional</p><p className="font-medium">{Number(p.valor_anuidade_adicional ?? 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</p></div>
                    </div>
                  )}
                </div>
              ))}
              {configProdutos.length === 0 && (
                <div className="text-center py-8"><p className="text-gray-500">Nenhuma configuração de produto encontrada.</p></div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
