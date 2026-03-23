import { LogOut } from "lucide-react";
import { UserData } from "./utils/userData";

type Tab = {
  id: string;
  label: string;
};

type HeaderProps = {
  currentPage: string;
  userType: "admin" | "master" | "cooperativa" | "pa";
  cooperativaNome?: string;
  paNome?: string;
  userData?: UserData | null;
  onLogout?: () => void;
  lastUpdate?: string;
  tabs?: Tab[];
  activeTab?: string;
  onTabChange?: (tabId: string) => void;
};

export function Header({
  currentPage,
  userType,
  cooperativaNome,
  paNome,
  userData,
  onLogout,
  lastUpdate = "11/12/2025 14:23:15",
  tabs,
  activeTab,
  onTabChange,
}: HeaderProps) {
  const getPageTitle = () => {
    const titles: Record<string, string> = {
      home: "Dashboard",
      "visao-estrategica": "Visão Estratégica",
      "risco-pagamento": "Risco de Pagamento",
      "inteligencia-comercial": "Inteligência Comercial",
      "visao-operacional": "Visão Operacional",
      "gestao-financeira": "Gestão Financeira",
      relatorios: "Relatórios",
      configuracoes: "Configurações",
      "gestao-cooperados": "Gestão de Cooperados",
      "gestao-cartoes": "Cartões",
      transacoes: "Transações",
      faturas: "Faturas",
      "fatura-detalhes": "Faturas",
      "user-detail": "Detalhes do Cooperado",
      "master-config": "Configurações Master",
      loyalty: "Programa de Pontos",
      "sala-vip": "Viagens",
      "gestao-limites": "Gestão de Limites",
      "carteiras-digitais": "Carteiras Digitais",
      "conta-salario": "Gestão de Conta Salário",
      "servicos-adicionais": "Serviços Adicionais",
      cooperativas: "Cooperativas",
      usuarios: "Usuários",
      lancamentos: "Lançamentos",
      irpf: "IRPF - Informe de Rendimentos",
    };
    return titles[currentPage] || "Dashboard";
  };

  const getPageDescription = () => {
    const descriptions: Record<string, string> = {
      home: "Visão geral e indicadores principais",
      "visao-estrategica":
        "Análise estratégica e métricas de negócio",
      "risco-pagamento":
        "Monitoramento de inadimplência e risco",
      "inteligencia-comercial":
        "Insights e oportunidades de negócio",
      "visao-operacional":
        "Indicadores operacionais e performance",
      "gestao-financeira": "Controle financeiro e receitas",
      relatorios:
        "Selecione um relatório para visualizar ou gerar sob demanda.",
      configuracoes:
        "Gerencie cooperativas, PAs, usuários e configurações do sistema",
      "gestao-cooperados": "Cadastro e gestão de cooperados",
      "gestao-cartoes":
        "Gestão completa de cartões, entregas, upgrades e anuidades",
      transacoes:
        "Histórico de transações e contestações de compras",
      faturas:
        "Controle de faturas, limites e gestão de ciclos de faturamento",
      "fatura-detalhes": "Detalhes da fatura selecionada",
      "user-detail": "Informações detalhadas do cooperado",
      "master-config":
        "Gerencie as centrais e administradores do sistema",
      loyalty:
        "Gerencie o catálogo de recompensas, autorizações e parametrização do programa",
      "sala-vip":
        "Acompanhe o uso de salas VIP e libere acessos para cooperados",
      "gestao-limites":
        "Defina limites, acompanhe autorizações e configure regras de crédito",
      "carteiras-digitais":
        "Autorização de provisionamento de tokens para Apple Pay, Google Pay e Samsung Pay",
      "conta-salario":
        "Colaboradores vinculados e detalhes de contas.",
      "servicos-adicionais":
        "Gerencie seguros PPR e notificações contratadas pelos cooperados",
      cooperativas:
        "Visualize e gerencie as cooperativas cadastradas no sistema",
      usuarios:
        "Gerencie usuários do sistema e acompanhe logs de auditoria",
      lancamentos:
        "Gestão de lançamentos a crédito, débito e antecipações",
      irpf: "Comprovantes de rendimentos para declaração de Imposto de Renda Pessoa Física.",
    };
    return descriptions[currentPage] || "";
  };

  const getUserOrganization = () => {
    if (userType === "master") {
      return "Master";
    } else if (userType === "pa" && paNome) {
      return `${paNome}${cooperativaNome ? ` - ${cooperativaNome}` : ""}`;
    } else if (userType === "cooperativa" && cooperativaNome) {
      return cooperativaNome;
    } else {
      return "Central";
    }
  };

  // Get user name from userData or use default
  const userName = userData?.nomeCompleto || "Usuário";
  const userInitials = userData?.iniciais || "US";

  // Format last update
  const formatLastUpdate = (dateStr: string) => {
    const parts = dateStr.split(" ");
    return {
      date: parts[0] || "",
      time: parts[1] || "",
    };
  };

  const { date, time } = formatLastUpdate(lastUpdate);

  return (
    <header className="fixed top-0 left-64 right-0 bg-[#F5F7FA] z-40">
      <div className="flex items-start justify-between gap-3 px-10 py-10 pb-6">
        {/* Left Side - Page Title and Description */}
        <div className="flex-1">
          <h1 className="text-[#364153] text-[32px] font-parkinsans leading-[36px] mb-1">
            {getPageTitle()}
          </h1>
          {getPageDescription() && (
            <p className="text-[#6a7282] text-base font-raleway font-medium leading-6">
              {getPageDescription()}
            </p>
          )}
        </div>

        {/* Right Side - User Info */}
        <div className="flex flex-col gap-2">
          {/* User Info and Logout */}
          <div className="flex items-center justify-between gap-4">
            {/* User Avatar and Name */}
            <div className="flex items-center gap-3 pt-[0px] pr-[24px] pb-[0px] pl-[0px]">
              <div className="w-10 h-10 rounded-full bg-[#D1D5DC] flex items-center justify-center">
                <span className="text-[#4A5565] text-sm font-raleway">
                  {userInitials}
                </span>
              </div>
              <div className="flex flex-col">
                <p className="text-[#364153] text-base font-raleway leading-6">
                  {userName}
                </p>
                <p className="text-[#6a7282] text-sm font-raleway leading-5">
                  {getUserOrganization()}
                </p>
              </div>
            </div>

            {/* Logout Button */}
            {onLogout && (
              <button
                onClick={onLogout}
                className="flex items-center gap-2 px-2 py-2 rounded-[10px] opacity-90 hover:opacity-100 hover:bg-white/50 transition-all"
              >
                <LogOut className="w-[18px] h-[18px] text-[#4B4B4B]" />
                <span className="text-[#4B4B4B] text-sm font-raleway font-medium">
                  Sair
                </span>
              </button>
            )}
          </div>

          {/* Last Update */}
          <div className="border-t border-[#E8EDF2] pt-2 pr-2">
            <div className="flex items-center justify-end gap-1 text-xs">
              <span className="text-[#101828] font-raleway font-semibold leading-5">
                Última atualização:
              </span>
              <span className="text-[#67696D] font-raleway leading-4">
                {date}
              </span>
              <span className="text-[#67696D] font-raleway leading-4">
                {time}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs Navigation - Only when tabs are provided */}
      {tabs && tabs.length > 0 && (
        <div className="px-10 pr-[40px] pl-[40px]">
          <div className="flex gap-6 border-b border-[#E8EDF2] pt-[8px] pb-[0px]">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => onTabChange?.(tab.id)}
                className={`pb-4 pt-4 px-2 relative transition-colors font-raleway font-bold text-sm ${
                  activeTab === tab.id
                    ? "text-[#428177]"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                {tab.label}
                {activeTab === tab.id && (
                  <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#428177]"></div>
                )}
              </button>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}