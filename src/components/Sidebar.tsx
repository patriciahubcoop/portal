import {
  Home2,
  People,
  Card,
  ArrowSwapHorizontal,
  DocumentText,
  ChartSquare,
  Gift,
  Airplane,
  TrendUp,
  Wallet3,
  Money,
  Briefcase,
  Building,
  UserEdit,
  AddCircle,
} from "iconsax-react";
import svgPathsConfig from "../../imports/svg-vyuu599tfg";
import svgPathsLogout from "../../imports/svg-1tg9z89yv8";
import logoImage from "../assets/logo.png";

type SidebarProps = {
  currentPage: string;
  onNavigate: (page: string) => void;
  onLogout: () => void;
  lastUpdate?: string;
  isMasterUser?: boolean;
  isCooperativaUser?: boolean;
  isPAUser?: boolean;
  originPage?: string; // Page to highlight in menu (for sub-pages)
};

export function Sidebar({
  currentPage,
  onNavigate,
  onLogout,
  lastUpdate = "17/11/2025 16:30:00",
  isMasterUser = false,
  isCooperativaUser = false,
  isPAUser = false,
  originPage,
}: SidebarProps) {
  const menuItems = [
    { id: "home", label: "Home", icon: Home2 },
    {
      id: "gestao-cooperados",
      label: "Cooperados",
      icon: People,
    },
    { id: "gestao-cartoes", label: "Cartões", icon: Card },
    {
      id: "transacoes",
      label: "Transações",
      icon: ArrowSwapHorizontal,
    },
    { id: "faturas", label: "Faturas", icon: DocumentText },
    {
      id: "lancamentos",
      label: "Lançamentos",
      icon: AddCircle,
    },
    { id: "loyalty", label: "Pontos", icon: Gift },
    { id: "sala-vip", label: "Viagens", icon: Airplane },
    {
      id: "gestao-limites",
      label: "Gestão de Limites",
      icon: TrendUp,
    },
    {
      id: "carteiras-digitais",
      label: "Carteiras Digitais",
      icon: Wallet3,
    },
    {
      id: "conta-salario",
      label: "Conta Salário",
      icon: Money,
    },
    {
      id: "servicos-adicionais",
      label: "Serviços Adicionais",
      icon: Briefcase,
    },
    {
      id: "cooperativas",
      label: "Cooperativas",
      icon: Building,
    },

    {
      id: "relatorios",
      label: "Relatórios",
      icon: ChartSquare,
    },
  ];

  // Filter menu items based on user type
  const displayedMenuItems = isMasterUser
    ? [] // Master user sees no menu items, only Configurações and Sair in footer
    : isCooperativaUser || isPAUser
      ? menuItems.filter(
          (item) =>
            // Cooperativa and PA users see 13 modules (excludes Cooperativas and Usuários which are admin-only)
            item.id !== "cooperativas" &&
            item.id !== "usuarios",
        )
      : menuItems; // Admin sees all items

  return (
    <div className="w-64 bg-[#F5F7FA] flex flex-col pt-8 pb-6 px-4 fixed left-0 top-0 bottom-0 h-screen">
      {/* Logo */}
      <div className="mb-8 mx-auto w-auto h-12 flex items-center justify-center">
        <img
          src={logoImage}
          alt="Hubcoop Logo"
          className="h-full w-auto object-contain scale-[0.85]"
        />
      </div>

      {/* Menu Items */}
      <div className="flex flex-col gap-2 flex-1 overflow-y-auto pr-[16px] pt-[0px] pb-[0px] pl-[0px] custom-scrollbar">
        {displayedMenuItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentPage === item.id || originPage === item.id;

          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`rounded-lg flex items-center gap-3 px-3 py-2 transition-all ${
                isActive
                  ? "bg-[#428177] text-white"
                  : "text-gray-600 hover:bg-white hover:text-[#428177]"
              }`}
            >
              <Icon size={18} variant="Outline" />
              <span className="whitespace-nowrap">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Footer Section */}
      <div className="flex flex-col gap-2 mt-4 pt-4 border-t border-gray-200 flex-shrink-0">
        {/* Configurações */}
        <button
          onClick={() => onNavigate("configuracoes")}
          className={`rounded-lg flex items-center gap-3 px-3 py-3 transition-all opacity-90 ${
            currentPage === "configuracoes"
              ? "bg-[#428177] text-white"
              : "text-[#4B4B4B] hover:bg-white hover:text-[#428177]"
          }`}
        >
          <div className="relative shrink-0 w-[18px] h-[18px]">
            <svg
              className="block size-full"
              fill="none"
              preserveAspectRatio="none"
              viewBox="0 0 18 18"
            >
              <path
                d={svgPathsConfig.p2802f40}
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="1.5"
              />
              <path
                d={svgPathsConfig.p254f3200}
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="1.5"
              />
            </svg>
          </div>
          <span className="whitespace-nowrap">
            Configurações
          </span>
        </button>
      </div>
    </div>
  );
}