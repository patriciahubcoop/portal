import { useState, useEffect } from "react";
import { Login } from "./components/pages/Login";
import { RecuperarSenha } from "./components/pages/RecuperarSenha";
import { Sidebar } from "./components/Sidebar";
import { Header } from "./components/Header";
import { Home } from "./components/pages/Home";
import { VisaoEstrategica } from "./components/pages/VisaoEstrategica";
import { RiscoPagamento } from "./components/pages/RiscoPagamento";
import { InteligenciaComercial } from "./components/pages/InteligenciaComercial";
import { VisaoOperacional } from "./components/pages/VisaoOperacional";
import { GestaoFinanceira } from "./components/pages/GestaoFinanceira";
import { Relatorios } from "./components/pages/Relatorios";
import { Configuracoes } from "./components/pages/Configuracoes";
import { GestaoCooperados, getGestaoCooperadosTabs } from "./components/pages/GestaoCooperados";
import { DetalhesCooperado } from "./components/pages/DetalhesCooperado";
import { GestaoCartoes, getGestaoCartoesTabs } from "./components/pages/GestaoCartoes";
import { Transacoes } from "./components/pages/Transacoes";
import { Faturas } from "./components/pages/Faturas";
import { FaturaDetalhes } from "./components/pages/FaturaDetalhes";
import { UserDetail } from "./components/pages/UserDetail";
import { MasterConfig } from "./components/pages/MasterConfig";
import { Loyalty } from "./components/pages/Loyalty";
import { SalaVIP } from "./components/pages/SalaVIP";
import { GestaoLimites } from "./components/pages/GestaoLimites";
import { CarteirasDigitais } from "./components/pages/CarteirasDigitais";
import { ContaSalario } from "./components/pages/ContaSalario";
import { ServicosAdicionais } from "./components/pages/ServicosAdicionais";
import { Cooperativas } from "./components/pages/Cooperativas";
import { Lancamentos } from "./components/pages/Lancamentos";
import { IRPF } from "./components/pages/IRPF";
import { DrillDownPage } from "./components/DrillDownPage";
import { UserData } from "./components/utils/userData";
import { FilterState, FaturaData } from "./types";
import { supabase } from "../lib/supabase"; 

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loadingAuth, setLoadingAuth] = useState(true); // aguarda verificação antes de renderizar
  const [currentPage, setCurrentPage] = useState("home");
  const [showRecuperarSenha, setShowRecuperarSenha] = useState(false);
  const [isMasterUser, setIsMasterUser] = useState(false); // Track if user is master
  const [isCooperativaUser, setIsCooperativaUser] = useState(false); // Track if user is cooperativa
  const [isPAUser, setIsPAUser] = useState(false); // Track if user is PA
  const [cooperativaNome, setCooperativaNome] = useState(""); // Track cooperativa name
  const [cooperativaIdLogada, setCooperativaIdLogada] = useState<number | null>(null);
  const [paNome, setPaNome] = useState(""); // Track PA name
  const [currentUser, setCurrentUser] = useState<UserData | null>(null); // Track current user data
  const [selectedUserId, setSelectedUserId] = useState<
    number | null
  >(null);
  // Busca os dados reais do perfil no Supabase assim que o App carrega
  useEffect(() => {
    const verificarUsuarioLogado = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();

        if (user) {
          const { data: perfil } = await supabase
            .from('perfis')
            .select('*')
            .eq('id', user.id)
            .single();

          if (perfil) {
            // Resolve todas as queries antes de setar qualquer estado
            let resolvedCoopNome = "";
            let resolvedPaNome = "";
            let resolvedIsMaster = false;
            let resolvedIsCooperativa = false;
            let resolvedIsPA = false;
            let resolvedPage = "home";
            let resolvedCoopId: number | null = null;

            if (perfil.tipo === 'master') {
              resolvedIsMaster = true;
              resolvedPage = "master-config";

            } else if (perfil.tipo === 'admin') {
              resolvedPage = "home";

            } else if (perfil.tipo === 'cooperativa') {
              resolvedIsCooperativa = true;
              resolvedCoopId = perfil.cooperativa_id ?? null;
              if (perfil.cooperativa_id) {
                const { data: coop } = await supabase
                  .from('cooperativas').select('nome')
                  .eq('cooperativa_id', perfil.cooperativa_id).single();
                resolvedCoopNome = coop?.nome ?? "";
              }

            } else if (perfil.tipo === 'pa') {
              resolvedIsPA = true;
              resolvedCoopId = perfil.cooperativa_id ?? null;
              if (perfil.cooperativa_id) {
                const { data: coop } = await supabase
                  .from('cooperativas').select('nome')
                  .eq('cooperativa_id', perfil.cooperativa_id).single();
                resolvedCoopNome = coop?.nome ?? "";
              }
              if (perfil.pa_id) {
                const { data: pa } = await supabase
                  .from('pas').select('nome')
                  .eq('pa_id', perfil.pa_id).single();
                resolvedPaNome = pa?.nome ?? "";
              }
            }

            // Seta todos os estados de uma vez após todas as queries resolverem
            setIsMasterUser(resolvedIsMaster);
            setIsCooperativaUser(resolvedIsCooperativa);
            setIsPAUser(resolvedIsPA);
            setCooperativaIdLogada(resolvedCoopId);
            setCooperativaNome(resolvedCoopNome);
            setPaNome(resolvedPaNome);
            setCurrentPage(resolvedPage);
            setCurrentUser({
              nomeCompleto: perfil.nome_completo,
              iniciais: perfil.iniciais || "US",
              email: perfil.email,
            });
            setIsAuthenticated(true);
          }
        }
      } finally {
        // Sempre libera o loading, com ou sem usuário logado
        setLoadingAuth(false);
      }
    };
    verificarUsuarioLogado();
  }, []);
  const [selectedFatura, setSelectedFatura] = useState<FaturaData | null>(null);
  const [drillDown, setDrillDown] = useState<{
    title: string;
    type: string;
  } | null>(null);
  const [filters, setFilters] = useState<FilterState>({
    cooperativa: "todas",
    pa: "todos",
    dataInicio: "2025-11-01",
    dataFim: "2025-11-30",
    tipoProduto: "todos",
  });
  const [faturaStatusFilter, setFaturaStatusFilter] = useState<'todos' | 'aberta' | 'vencida' | 'paga'>('todos');
  const [faturaCpfFilter, setFaturaCpfFilter] = useState<string>('');
  const [selectedReport, setSelectedReport] = useState<string | undefined>(undefined);
  const [gestaoCartoesActiveTab, setGestaoCartoesActiveTab] = useState("gestao");
  const [gestaoCooperadosActiveTab, setGestaoCooperadosActiveTab] = useState<'listagem' | 'cadastro'>('listagem');
  const [transacoesInitialFilters, setTransacoesInitialFilters] = useState<{tipoCompra?: string} | undefined>(undefined);
  
  // Tab states for pages with tabs - mantendo as configurações existentes
  const [faturasActiveTab, setFaturasActiveTab] = useState<"listagem" | "alterar" | "antecipar">("listagem");
  const [transacoesActiveTab, setTransacoesActiveTab] = useState<'historico' | 'contestar'>('historico');
  const [loyaltyActiveTab, setLoyaltyActiveTab] = useState<'pontos' | 'catalogo' | 'autorizacoes' | 'validade'>('pontos');
  const [salaVIPActiveTab, setSalaVIPActiveTab] = useState<"sala-vip" | "liberar" | "aviso-viagem">("sala-vip");
  const [servicosAdicionaisActiveTab, setServicosAdicionaisActiveTab] = useState<'seguro' | 'notificacoes'>('seguro');
  const [relatoriosActiveTab, setRelatoriosActiveTab] = useState<'transacoes' | 'servicos' | 'cooperativas' | 'faturas' | 'financeiro' | 'cooperados' | 'regulatorio' | 'cartoes'>('transacoes');
  
  // Configurações tem aba inicial dinâmica baseada no tipo de usuário
  const getInitialConfiguracoesTab = () => {
    if (isPAUser) return 'usuarios';
    if (isCooperativaUser) return 'pas';
    return 'cooperativas';
  };
  const [configuracoesActiveTab, setConfiguracoesActiveTab] = useState<'cooperativas' | 'pas' | 'usuarios' | 'sistema'>('cooperativas');

  // Update configuracoes tab when user type changes
  useEffect(() => {
    if (isPAUser) {
      setConfiguracoesActiveTab('usuarios');
    } else if (isCooperativaUser) {
      setConfiguracoesActiveTab('pas');
    } else {
      setConfiguracoesActiveTab('cooperativas');
    }
  }, [isPAUser, isCooperativaUser]);

  // Gestão de Limites tem aba inicial dinâmica baseada no tipo de usuário
  const getInitialGestaoLimitesTab = () => isPAUser ? "solicitar" : "utilizacao";
  const [gestaoLimitesActiveTab, setGestaoLimitesActiveTab] = useState<"definir" | "utilizacao" | "autorizacoes" | "configuracao" | "solicitar">(getInitialGestaoLimitesTab());
  
  // Mock last update - in production, this would come from database
  const lastUpdate = "11/12/2025 14:23:15";

  // Load Hotjar/ContentSquare tracking script
  useEffect(() => {
    const script = document.createElement('script');
    script.src = 'https://t.contentsquare.net/uxa/67d28eba8a96e.js';
    script.async = true;
    document.head.appendChild(script);

    return () => {
      // Cleanup: remove script when component unmounts
      if (script.parentNode) {
        script.parentNode.removeChild(script);
      }
    };
  }, []);

  const handleLogin = async () => {
    // Força o useEffect a rodar novamente e buscar os dados do banco
    window.location.reload(); 
  };

  const handleMasterLogin = () => {
    setIsMasterUser(true);
    handleLogin();
  };

  const handleCooperativaLogin = (cooperativaNome: string, userData: UserData) => {
    setIsAuthenticated(true);
    setIsCooperativaUser(true);
    setCurrentPage("home");
    setCooperativaNome(cooperativaNome);
    setCurrentUser(userData);
    // Set filters to the specific cooperativa
    setFilters({
      cooperativa: cooperativaNome,
      pa: "todos",
      dataInicio: "2025-11-01",
      dataFim: "2025-11-30",
      tipoProduto: "todos",
    });
  };

  const handlePALogin = (paNome: string, cooperativaNome: string, userData: UserData) => {
    setIsAuthenticated(true);
    setIsPAUser(true);
    setCurrentPage("home");
    setPaNome(paNome);
    setCooperativaNome(cooperativaNome);
    setCurrentUser(userData);
    // Set filters to the specific PA and cooperativa
    setFilters({
      cooperativa: cooperativaNome,
      pa: paNome,
      dataInicio: "2025-11-01",
      dataFim: "2025-11-30",
      tipoProduto: "todos",
    });
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setIsMasterUser(false);
    setIsCooperativaUser(false);
    setIsPAUser(false);
    setCooperativaNome("");
    setPaNome("");
    setCurrentPage("home");
    setDrillDown(null);
    // Reset filters to default
    setFilters({
      cooperativa: "todas",
      pa: "todos",
      dataInicio: "2025-11-01",
      dataFim: "2025-11-30",
      tipoProduto: "todos",
    });
  };

  const handleDrillDown = (title: string, type: string) => {
    setDrillDown({ title, type });
  };

  const handleBackToDashboard = () => {
    setDrillDown(null);
  };

  const handleViewUser = (userId: number) => {
    setSelectedUserId(userId);
    setCurrentPage("detalhes-cooperado");
  };

  const handleBackToCooperados = () => {
    setSelectedUserId(null);
    setCurrentPage("gestao-cooperados");
  };

  const handleViewFatura = (fatura: any) => {
    setSelectedFatura({
      cooperado: fatura.cooperado,
      conta: fatura.conta,
      referencia: fatura.referencia,
      vencimento: fatura.vencimento,
      valorTotal: fatura.valorAberto,
      status: fatura.status,
      // Adiciona encargos se a fatura estiver vencida
      ...(fatura.status === 'vencida' && {
        valorOriginal: fatura.valorOriginal || "R$ 1.150,00",
        multa: fatura.multa || "R$ 23,00",
        mora: fatura.mora || "R$ 15,50",
        jurosRotativo: fatura.jurosRotativo || "R$ 45,20",
      }),
    });
    setCurrentPage("fatura-detalhes");
  };

  const handleBackToFaturas = () => {
    setSelectedFatura(null);
    setCurrentPage("faturas");
  };

  const handleNavigateToFaturas = (status: 'aberta' | 'vencida' | 'paga') => {
    setFaturaStatusFilter(status);
    setCurrentPage("faturas");
  };

  const handleNavigateToRelatorios = (reportId?: string) => {
    setSelectedReport(reportId);
    setCurrentPage("relatorios");
  };

  const handleNavigateToTransacoesWithFilters = (filters: {tipoCompra?: string}) => {
    setTransacoesInitialFilters(filters);
    setTransacoesActiveTab('historico');
    setCurrentPage("transacoes");
  };

  const handleNavigateWithTab = (page: string, tab?: string) => {
    // Reset filtro de status quando navegar para faturas pelo menu/sidebar
    if (page === 'faturas') {
      setFaturaStatusFilter('todos');
      setFaturaCpfFilter(''); // Reset do filtro de CPF também
    }
    // Reset aba quando navegar para gestao-cartoes
    if (page === 'gestao-cartoes') {
      setGestaoCartoesActiveTab('gestao');
    }
    setCurrentPage(page);
    if (tab && page === 'configuracoes') {
      // Store the tab in a state variable that Configuracoes can read
      setConfigTab(tab);
    }
  };

  const [configTab, setConfigTab] = useState<string | undefined>(undefined);

  // Functions to get tabs for each page - mantendo configurações existentes
  const getFaturasTabs = () => [
    { id: "listagem", label: "Listagem de Faturas" },
    { id: "alterar", label: "Alterar Vencimento" },
    { id: "antecipar", label: "Antecipar Parcelas" },
  ];

  const getTransacoesTabs = () => [
    { id: "historico", label: "Histórico" },
    { id: "contestar", label: "Contestar Compra" },
  ];

  const getLoyaltyTabs = () => [
    { id: "pontos", label: "Pontos" },
    { id: "catalogo", label: "Catálogo" },
    { id: "autorizacoes", label: "Autorizações" },
    { id: "validade", label: "Validade de Pontos" },
  ];

  const getSalaVIPTabs = () => [
    { id: "sala-vip", label: "Sala VIP" },
    { id: "liberar", label: "Liberar Acesso" },
    { id: "aviso-viagem", label: "Aviso de Viagem" },
  ];

  const getGestaoLimitesTabs = (isPA: boolean) => {
    if (isPA) {
      return [
        { id: "solicitar", label: "Solicitar Alteração" },
        { id: "utilizacao", label: "Utilização de Limite" },
      ];
    }
    return [
      { id: "utilizacao", label: "Utilização de Limite" },
      { id: "autorizacoes", label: "Autorizações" },
      { id: "configuracao", label: "Configuração de Limites" },
      { id: "definir", label: "Definir Limite" },
    ];
  };

  const getServicosAdicionaisTabs = () => [
    { id: "seguro", label: "Seguro PPR" },
    { id: "notificacoes", label: "Notificações" },
  ];

  const getConfiguracoesTabs = (isCooperativa: boolean, isPA: boolean) => {
    const tabs = [];
    
    // Admin/Central vê todas as tabs
    if (!isCooperativa && !isPA) {
      tabs.push({ id: "cooperativas", label: "Cooperativas" });
    }
    
    // Admin/Central e Cooperativa veem a tab de PAs
    if (!isPA) {
      tabs.push({ id: "pas", label: "Cadastrar novo PA" });
    }
    
    // Todos veem a tab de usuários
    tabs.push({ id: "usuarios", label: "Usuários" });
    
    // Admin/Central vê configurações do sistema
    if (!isCooperativa && !isPA) {
      tabs.push({ id: "sistema", label: "Configurações do Sistema" });
    }
    
    return tabs;
  };

  const getUsuariosTabs = () => [
    { id: "usuarios", label: "Usuários" },
    { id: "logs", label: "Logs" },
  ];

  // Function to get tabs based on current page
  const getCurrentPageTabs = () => {
    switch (currentPage) {
      case 'faturas':
        return getFaturasTabs();
      case 'transacoes':
        return getTransacoesTabs();
      case 'loyalty':
        return getLoyaltyTabs();
      case 'sala-vip':
        return getSalaVIPTabs();
      case 'gestao-limites':
        return getGestaoLimitesTabs(isPAUser);
      case 'servicos-adicionais':
        return getServicosAdicionaisTabs();
      case 'gestao-cartoes':
        return getGestaoCartoesTabs(isPAUser);
      case 'gestao-cooperados':
        return getGestaoCooperadosTabs();
      case 'configuracoes':
        return getConfiguracoesTabs(isCooperativaUser, isPAUser);
      case 'relatorios':
        return [
          { id: "transacoes", label: "Transações" },
          { id: "servicos", label: "Serviços" },
          { id: "cooperativas", label: "Cooperativas" },
          { id: "faturas", label: "Faturas" },
          { id: "financeiro", label: "Financeiro" },
          { id: "cooperados", label: "Cooperados" },
          { id: "regulatorio", label: "Regulatório" },
          { id: "cartoes", label: "Cartões" },
        ];
      default:
        return undefined;
    }
  };

  // Function to get active tab based on current page
  const getCurrentActiveTab = () => {
    switch (currentPage) {
      case 'faturas':
        return faturasActiveTab;
      case 'transacoes':
        return transacoesActiveTab;
      case 'loyalty':
        return loyaltyActiveTab;
      case 'sala-vip':
        return salaVIPActiveTab;
      case 'gestao-limites':
        return gestaoLimitesActiveTab;
      case 'servicos-adicionais':
        return servicosAdicionaisActiveTab;
      case 'gestao-cartoes':
        return gestaoCartoesActiveTab;
      case 'gestao-cooperados':
        return gestaoCooperadosActiveTab;
      case 'usuarios':
        return usuariosActiveTab;
      case 'configuracoes':
        return configuracoesActiveTab;
      case 'relatorios':
        return relatoriosActiveTab;
      default:
        return undefined;
    }
  };

  // Function to handle tab change based on current page
  const handleCurrentPageTabChange = (tabId: string) => {
    switch (currentPage) {
      case 'faturas':
        setFaturasActiveTab(tabId as "listagem" | "alterar" | "antecipar");
        break;
      case 'transacoes':
        setTransacoesActiveTab(tabId as 'historico' | 'contestar');
        break;
      case 'loyalty':
        setLoyaltyActiveTab(tabId as 'pontos' | 'catalogo' | 'autorizacoes' | 'validade');
        break;
      case 'sala-vip':
        setSalaVIPActiveTab(tabId as "sala-vip" | "liberar" | "aviso-viagem");
        break;
      case 'gestao-limites':
        setGestaoLimitesActiveTab(tabId as "definir" | "utilizacao" | "autorizacoes" | "configuracao" | "solicitar");
        break;
      case 'servicos-adicionais':
        setServicosAdicionaisActiveTab(tabId as 'seguro' | 'notificacoes');
        break;
      case 'gestao-cartoes':
        setGestaoCartoesActiveTab(tabId);
        break;
      case 'gestao-cooperados':
        setGestaoCooperadosActiveTab(tabId as 'listagem' | 'cadastro');
        break;
      case 'configuracoes':
        setConfiguracoesActiveTab(tabId as 'cooperativas' | 'pas' | 'usuarios' | 'sistema' | 'logs');
        break;
      case 'relatorios':
        setRelatoriosActiveTab(tabId as 'transacoes' | 'servicos' | 'cooperativas' | 'faturas' | 'financeiro' | 'cooperados' | 'regulatorio' | 'cartoes');
        break;
    }
  };

  // Get the origin page to highlight in sidebar for sub-pages
  const getOriginPage = () => {
    if (currentPage === "user-detail" || currentPage === "detalhes-cooperado") {
      return "gestao-cooperados";
    } else if (currentPage === "fatura-detalhes") {
      return "faturas";
    } else if (drillDown) {
      // For drill-down pages, return the current page which is the origin
      return currentPage;
    }
    return undefined;
  };

  // Aguarda verificação de sessão antes de qualquer renderização
  // Isso evita o flash de "Central" antes de carregar o tipo real do usuário
  if (loadingAuth) {
    return (
      <div className="min-h-screen bg-[#F5F7FA] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-[#428177] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // Show login page if not authenticated
  if (!isAuthenticated) {
    if (showRecuperarSenha) {
      return <RecuperarSenha onBack={() => setShowRecuperarSenha(false)} />;
    }
    return (
      <Login
        onLogin={handleLogin}
        onMasterLogin={handleMasterLogin}
        onCooperativaLogin={handleCooperativaLogin}
        onPALogin={handlePALogin}
        onRecuperarSenha={() => setShowRecuperarSenha(true)}
      />
    );
  }

  // Show drill down page if active (with Sidebar and Header)
  if (drillDown) {
    return (
      <div className="flex min-h-screen bg-[#F5F7FA]">
        <Sidebar
          currentPage={currentPage}
          onNavigate={handleNavigateWithTab}
          onLogout={handleLogout}
          lastUpdate={lastUpdate}
          isMasterUser={isMasterUser}
          isCooperativaUser={isCooperativaUser}
          isPAUser={isPAUser}
          originPage={getOriginPage()}
        />
        <div className="flex-1 flex flex-col ml-64">
          <Header 
            currentPage={currentPage}
            userType={isMasterUser ? 'master' : isPAUser ? 'pa' : isCooperativaUser ? 'cooperativa' : 'admin'}
            cooperativaNome={cooperativaNome}
            paNome={paNome}
            userData={currentUser}
            onLogout={handleLogout}
            lastUpdate={lastUpdate}
            tabs={drillDown.title === 'gestao-cartoes' ? getGestaoCartoesTabs(isPAUser) : undefined}
            activeTab={drillDown.title === 'gestao-cartoes' ? gestaoCartoesActiveTab : undefined}
            onTabChange={drillDown.title === 'gestao-cartoes' ? setGestaoCartoesActiveTab : undefined}
          />
          <main className="flex-1 overflow-auto p-8 pt-40 custom-scrollbar">
            <DrillDownPage
              title={drillDown.title}
              type={drillDown.type}
              onBack={handleBackToDashboard}
              filters={filters}
              isCooperativaUser={isCooperativaUser}
              cooperativaNome={cooperativaNome}
              isPAUser={isPAUser}
              paNome={paNome}
              userData={currentUser}
            />
          </main>
        </div>
      </div>
    );
  }

  // Show Master Config page for master users
  if (isMasterUser) {
    return (
      <div className="flex min-h-screen bg-[#F5F7FA]">
        <Sidebar
          currentPage={currentPage}
          onNavigate={handleNavigateWithTab}
          onLogout={handleLogout}
          lastUpdate={lastUpdate}
          isMasterUser={true}
          isCooperativaUser={false}
          isPAUser={false}
        />
        <div className="flex-1 flex flex-col ml-64">
          <Header 
            currentPage={currentPage}
            userType="master"
            cooperativaNome={cooperativaNome}
            paNome={paNome}
            userData={currentUser}
            onLogout={handleLogout}
            lastUpdate={lastUpdate}
          />
          <main className="flex-1 overflow-auto p-8 pt-40">
            <MasterConfig />
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#F5F7FA]">
      <Sidebar
        currentPage={currentPage}
        onNavigate={handleNavigateWithTab}
        onLogout={handleLogout}
        lastUpdate={lastUpdate}
        isMasterUser={isMasterUser}
        isCooperativaUser={isCooperativaUser}
        isPAUser={isPAUser}
        originPage={getOriginPage()}
      />
      <div className="flex-1 flex flex-col ml-64">
        <Header 
          currentPage={currentPage}
          userType={isPAUser ? 'pa' : isCooperativaUser ? 'cooperativa' : 'admin'}
          cooperativaNome={cooperativaNome}
          paNome={paNome}
          userData={currentUser}
          onLogout={handleLogout}
          lastUpdate={lastUpdate}
          tabs={getCurrentPageTabs()}
          activeTab={getCurrentActiveTab()}
          onTabChange={handleCurrentPageTabChange}
        />
        <main className="flex-1 overflow-auto p-8 pt-40 custom-scrollbar">
          {currentPage === "home" && (
            <Home 
              onNavigate={setCurrentPage}
              isCooperativaUser={isCooperativaUser}
              cooperativaNome={cooperativaNome}
              isPAUser={isPAUser}
              paNome={paNome}
            />
          )}
          {currentPage === "visao-estrategica" && (
            <VisaoEstrategica
              onDrillDown={handleDrillDown}
              onNavigate={setCurrentPage}
              filters={filters}
              onFiltersChange={setFilters}
              isCooperativaUser={isCooperativaUser}
              isPAUser={isPAUser}
              paNome={paNome}
            />
          )}
          {currentPage === "risco-pagamento" && (
            <RiscoPagamento
              onDrillDown={handleDrillDown}
              filters={filters}
              onFiltersChange={setFilters}
              isCooperativaUser={isCooperativaUser}
              isPAUser={isPAUser}
              paNome={paNome}
              onNavigateToFaturas={handleNavigateToFaturas}
              onNavigateToRelatorios={handleNavigateToRelatorios}
            />
          )}
          {currentPage === "inteligencia-comercial" && (
            <InteligenciaComercial
              onDrillDown={handleDrillDown}
              filters={filters}
              onFiltersChange={setFilters}
              isCooperativaUser={isCooperativaUser}
              isPAUser={isPAUser}
              paNome={paNome}
            />
          )}
          {currentPage === "visao-operacional" && (
            <VisaoOperacional
              onDrillDown={handleDrillDown}
              filters={filters}
              onFiltersChange={setFilters}
              isCooperativaUser={isCooperativaUser}
              isPAUser={isPAUser}
              paNome={paNome}
            />
          )}
          {currentPage === "gestao-financeira" && (
            <GestaoFinanceira
              onDrillDown={handleDrillDown}
              filters={filters}
              onFiltersChange={setFilters}
              isCooperativaUser={isCooperativaUser}
              isPAUser={isPAUser}
              paNome={paNome}
            />
          )}
          {currentPage === "relatorios" && (
            <Relatorios 
              isCooperativaUser={isCooperativaUser}
              cooperativaNome={cooperativaNome}
              onNavigate={setCurrentPage}
              onNavigateToFaturas={handleNavigateToFaturas}
              onNavigateToTransacoes={handleNavigateToTransacoesWithFilters}
              initialSelectedReport={selectedReport}
              activeTab={relatoriosActiveTab}
              onTabChange={(tab: any) => setRelatoriosActiveTab(tab)}
            />
          )}
          {currentPage === "configuracoes" && (
            <Configuracoes 
              isCooperativaUser={isCooperativaUser}
              cooperativaNome={cooperativaNome}
              isPAUser={isPAUser}
              paNome={paNome}
              activeTab={configuracoesActiveTab}
              onTabChange={(tab: any) => setConfiguracoesActiveTab(tab)}
            />
          )}
          {currentPage === "gestao-cooperados" && (
            <GestaoCooperados 
              onViewUser={handleViewUser}
              onViewFaturas={(userId) => {
                // Navega para a página de faturas
                setCurrentPage("faturas");
              }}
              isCooperativaUser={isCooperativaUser}
              cooperativaNome={cooperativaNome}
              isPAUser={isPAUser}
              paNome={paNome}
              activeTab={gestaoCooperadosActiveTab}
              onTabChange={(tab: any) => setGestaoCooperadosActiveTab(tab)}
            />
          )}
          {currentPage === "detalhes-cooperado" && selectedUserId && (
            <DetalhesCooperado 
              cooperadoId={selectedUserId}
              onBack={handleBackToCooperados}
              onViewFaturas={(userId, cpf) => {
                if (cpf) {
                  setFaturaCpfFilter(cpf);
                }
                setCurrentPage("faturas");
              }}
            />
          )}
          {currentPage === "gestao-cartoes" && (
            <GestaoCartoes 
              isCooperativaUser={isCooperativaUser}
              cooperativaNome={cooperativaNome}
              isPAUser={isPAUser}
              paNome={paNome}
              activeTab={gestaoCartoesActiveTab}
              onTabChange={(tab: any) => setGestaoCartoesActiveTab(tab)}
            />
          )}
          {currentPage === "transacoes" && (
            <Transacoes 
              isCooperativaUser={isCooperativaUser}
              cooperativaNome={cooperativaNome}
              isPAUser={isPAUser}
              paNome={paNome}
              activeTab={transacoesActiveTab}
              onTabChange={(tab: any) => setTransacoesActiveTab(tab)}
              initialFilters={transacoesInitialFilters}
            />
          )}
          {currentPage === "faturas" && (
            <Faturas 
              key={`faturas-${faturaStatusFilter}-${faturaCpfFilter}`}
              onNavigateToDetails={handleViewFatura}
              isCooperativaUser={isCooperativaUser}
              cooperativaNome={cooperativaNome}
              isPAUser={isPAUser}
              paNome={paNome}
              initialStatusFilter={faturaStatusFilter}
              initialCpfFilter={faturaCpfFilter}
              activeTab={faturasActiveTab}
              onTabChange={(tab: any) => setFaturasActiveTab(tab)}
            />
          )}
          {currentPage === "lancamentos" && (
            <Lancamentos 
              isCooperativaUser={isCooperativaUser}
              cooperativaNome={cooperativaNome}
              isPAUser={isPAUser}
              paNome={paNome}
            />
          )}
          {currentPage === "irpf" && (
            <IRPF 
              isCooperativaUser={isCooperativaUser}
              cooperativaNome={cooperativaNome}
              isPAUser={isPAUser}
              paNome={paNome}
            />
          )}
          {currentPage === "fatura-detalhes" && (
            <FaturaDetalhes 
              onVoltar={handleBackToFaturas}
              fatura={selectedFatura || undefined}
            />
          )}
          {currentPage === "user-detail" && selectedUserId && (
            <UserDetail
              userId={selectedUserId}
              onBack={handleBackToCooperados}
            />
          )}
          {currentPage === "loyalty" && (
            <Loyalty 
              isCooperativaUser={isCooperativaUser}
              cooperativaNome={cooperativaNome}
              isPAUser={isPAUser}
              paNome={paNome}
              activeTab={loyaltyActiveTab}
              onTabChange={(tab: any) => setLoyaltyActiveTab(tab)}
            />
          )}
          {currentPage === "sala-vip" && (
            <SalaVIP 
              isCooperativaUser={isCooperativaUser}
              cooperativaNome={cooperativaNome}
              isPAUser={isPAUser}
              paNome={paNome}
              activeTab={salaVIPActiveTab}
              onTabChange={(tab: any) => setSalaVIPActiveTab(tab)}
            />
          )}
          {currentPage === "gestao-limites" && (
            <GestaoLimites 
              isCooperativaUser={isCooperativaUser}
              cooperativaNome={cooperativaNome}
              isPAUser={isPAUser}
              paNome={paNome}
              activeTab={gestaoLimitesActiveTab}
              onTabChange={(tab: any) => setGestaoLimitesActiveTab(tab)}
            />
          )}
          {currentPage === "carteiras-digitais" && (
            <CarteirasDigitais 
              isCooperativaUser={isCooperativaUser}
              cooperativaNome={cooperativaNome}
              isPAUser={isPAUser}
              paNome={paNome}
            />
          )}
          {currentPage === "conta-salario" && (
            <ContaSalario 
              isCooperativaUser={isCooperativaUser}
              cooperativaNome={cooperativaNome}
              isPAUser={isPAUser}
              paNome={paNome}
            />
          )}
          {currentPage === "servicos-adicionais" && (
            <ServicosAdicionais 
              isCooperativaUser={isCooperativaUser}
              cooperativaNome={cooperativaNome}
              isPAUser={isPAUser}
              paNome={paNome}
              activeTab={servicosAdicionaisActiveTab}
              onTabChange={(tab: any) => setServicosAdicionaisActiveTab(tab)}
            />
          )}
          {currentPage === "cooperativas" && (
            <Cooperativas 
              isCooperativaUser={isCooperativaUser}
              cooperativaNome={cooperativaNome}
              onNavigate={handleNavigateWithTab}
            />
          )}
        </main>
      </div>
    </div>
  );
}