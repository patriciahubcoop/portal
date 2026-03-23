import { useState } from 'react';
import {
  FileText,
  DollarSign,
  Shield,
  Smartphone,
  Percent,
  TrendingUp,
  TrendingDown,
  CheckSquare,
  RefreshCw,
  Download,
  BarChart3,
  Calendar,
  CreditCard,
  Wallet,
  AlertCircle,
  CircleDollarSign,
  Target,
  ClipboardList,
  Users,
  PieChart,
  Building2,
  Receipt,
  Archive,
  FileCheck,
  Loader2,
} from "lucide-react";
// CAMINHO MEMORIZADO: Três níveis conforme sua regra
import { supabase } from '../../../lib/supabase';

type Relatorio = {
  id: string;
  titulo: string;
  descricao: string;
  icon: React.ReactNode;
  categoria: string;
  tabela: string; // Tabela principal do Supabase para este relatório
};

type RelatoriosProps = {
  isCooperativaUser?: boolean;
  cooperativaId?: number | null;
  cooperativaNome?: string;
  isPAUser?: boolean;
  paId?: number | null;
  paNome?: string;
  onNavigate?: (page: string) => void;
  onNavigateToFaturas?: (statusFilter: 'aberta' | 'vencida' | 'paga') => void;
  onNavigateToTransacoes?: (filters: {tipoCompra?: string}) => void;
  initialSelectedReport?: string;
  activeTab?: string;
  onTabChange?: (tab: string) => void;
};

export function Relatorios({ 
  isCooperativaUser = false, 
  cooperativaId = null,
  cooperativaNome = "",
  isPAUser = false,
  paId = null,
  onNavigateToTransacoes,
  activeTab = 'transacoes',
  onTabChange
}: RelatoriosProps) {
  const [generatingReport, setGeneratingReport] = useState<string | null>(null);

  // Definição completa dos relatórios mapeada para as tabelas do Supabase
  const relatorios: Relatorio[] = [
    // ========== TRANSAÇÕES ==========
    {
      id: "total-sistema-transacoes",
      titulo: "Total de Transações",
      descricao: "Visão geral de todas as transações débito ou crédito",
      icon: <FileText className="w-5 h-5" />,
      categoria: "transacoes",
      tabela: "transacoes"
    },
    {
      id: "volume-transacionado",
      titulo: "Volume Transacionado",
      descricao: "Média de transações por cooperado e categoria",
      icon: <BarChart3 className="w-5 h-5" />,
      categoria: "transacoes",
      tabela: "transacoes"
    },
    {
      id: "parcelamentos",
      titulo: "Parcelamentos",
      descricao: "Listagem de todos os parcelamentos de transações",
      icon: <ClipboardList className="w-5 h-5" />,
      categoria: "transacoes",
      tabela: "acordos_parcelamento"
    },
    {
      id: "contestacoes",
      titulo: "Contestações",
      descricao: "Listagem de Disputas, Chargebacks e fraudes em análise",
      icon: <AlertCircle className="w-5 h-5" />,
      categoria: "transacoes",
      tabela: "contestações"
    },

    // ========== SERVIÇOS ==========
    {
      id: "resgates-pontos",
      titulo: "Resgates Pontos",
      descricao: "Listagem dos resgates de pontos",
      icon: <Target className="w-5 h-5" />,
      categoria: "servicos",
      tabela: "resgates_pontos"
    },
    {
      id: "sala-vip",
      titulo: "Sala Vip",
      descricao: "Uso de Sala VIP, custos e isenções",
      icon: <Users className="w-5 h-5" />,
      categoria: "servicos",
      tabela: "acessos_sala_vip"
    },
    {
      id: "servicos-adicionais",
      titulo: "Serviços Adicionais",
      descricao: "Adesão de Seguros e outros serviços",
      icon: <ClipboardList className="w-5 h-5" />,
      categoria: "servicos",
      tabela: "contratos_servicos"
    },

    // ========== COOPERATIVAS E PAs ==========
    {
      id: "utilizacao-limite-coop",
      titulo: "Utilização de Limite",
      descricao: "Taxa de uso do limite por cooperativa/PA",
      icon: <PieChart className="w-5 h-5" />,
      categoria: "cooperativas",
      tabela: "cooperativas"
    },
    {
      id: "limite-credito-coop",
      titulo: "Limite de Crédito",
      descricao: "Gestão de limites concedidos",
      icon: <CreditCard className="w-5 h-5" />,
      categoria: "cooperativas",
      tabela: "solicitacoes_limite"
    },

    // ========== FATURAS ==========
    {
      id: "faturas-abertas",
      titulo: "Faturas Abertas",
      descricao: "Pendentes de pagamento na base",
      icon: <FileText className="w-5 h-5" />,
      categoria: "faturas",
      tabela: "faturas"
    },
    {
      id: "faturas-vencidas",
      titulo: "Faturas Vencidas",
      descricao: "Faturas em atraso por unidade",
      icon: <AlertCircle className="w-5 h-5" />,
      categoria: "faturas",
      tabela: "faturas"
    },

    // ========== FINANCEIRO ==========
    {
      id: "roi-cobranca",
      titulo: "ROI Cobrança",
      descricao: "Projeção de recuperação de crédito",
      icon: <TrendingUp className="w-5 h-5" />,
      categoria: "financeiro",
      tabela: "analise_risco"
    },
    {
      id: "ajustes-centrais",
      titulo: "Ajustes Centrais",
      descricao: "Listagem com valor, tipo e data",
      icon: <FileCheck className="w-5 h-5" />,
      categoria: "financeiro",
      tabela: "lancamentos_manuais"
    },

    // ========== COOPERADOS ==========
    {
      id: "status-base",
      titulo: "Status da Base",
      descricao: "Situação atual da base de cooperados",
      icon: <Users className="w-5 h-5" />,
      categoria: "cooperados",
      tabela: "cooperados"
    },
    {
      id: "informe-rendimentos",
      titulo: "Informe de Rendimentos",
      descricao: "Extrato para declaração de imposto de renda",
      icon: <FileText className="w-5 h-5" />,
      categoria: "cooperados",
      tabela: "comprovantes_irpf"
    },

    // ========== REGULATÓRIO ==========
    {
      id: "logs-auditoria-reg",
      titulo: "Logs de Auditoria",
      descricao: "Rastreabilidade de ações administrativas",
      icon: <Archive className="w-5 h-5" />,
      categoria: "regulatorio",
      tabela: "logs_auditoria"
    },

    // ========== CARTÕES ==========
    {
      id: "base-cartoes",
      titulo: "Base de Cartões",
      descricao: "Base cadastral de todos os cartões",
      icon: <CreditCard className="w-5 h-5" />,
      categoria: "cartoes",
      tabela: "cartoes"
    },
    {
      id: "upgrade-historico",
      titulo: "Histórico de Upgrades",
      descricao: "Alterações de categoria de produtos",
      icon: <TrendingUp className="w-5 h-5" />,
      categoria: "cartoes",
      tabela: "historico_upgrades"
    },
  ];

  const relatoriosFiltrados = relatorios.filter(r => r.categoria === activeTab);

  // Função para exportar dados para CSV
  const downloadCSV = (data: any[], filename: string) => {
    if (data.length === 0) {
      alert("Nenhum dado encontrado para os filtros aplicados.");
      return;
    }
    const headers = Object.keys(data[0]).join(",");
    const rows = data.map(obj => Object.values(obj).map(val => `"${val}"`).join(",")).join("\n");
    const csvContent = "data:text/csv;charset=utf-8," + headers + "\n" + rows;
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `${filename}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDownloadRelatorio = async (relatorio: Relatorio) => {
    try {
      setGeneratingReport(relatorio.id);
      
      // Construção da query dinâmica baseada na hierarquia
      let query = supabase.from(relatorio.tabela).select('*');

      // Se for transações, faturas ou contratos, precisamos filtrar por cooperativa/PA através de JOINs ou IDs diretos
      if (isPAUser && paId) {
        // Lógica simplificada: Assume-se que as tabelas têm pa_id ou cooperado_id vinculado
        if (relatorio.tabela === 'cooperados') query = query.eq('pa_id', paId);
        else if (relatorio.tabela === 'pas') query = query.eq('pa_id', paId);
      } else if (isCooperativaUser && cooperativaId) {
        if (relatorio.tabela === 'cooperados') query = query.eq('cooperativa_id', cooperativaId);
        else if (relatorio.tabela === 'pas') query = query.eq('cooperativa_id', cooperativaId);
      }

      const { data, error } = await query.limit(500); // Limite para evitar estouro de memória no front

      if (error) throw error;

      downloadCSV(data || [], relatorio.id);

    } catch (err: any) {
      console.error("Erro ao gerar relatório:", err.message);
      alert("Erro ao conectar com o banco de dados.");
    } finally {
      setGeneratingReport(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Grid de Relatórios */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-[80px]">
        {relatoriosFiltrados.map((relatorio) => (
          <div
            key={relatorio.id}
            className="bg-white rounded-lg border border-[#E8EDF2] shadow-sm hover:shadow-md transition-shadow p-6 flex flex-col justify-between"
          >
            <div>
              {/* Header do Card */}
              <div className="flex items-start gap-4 mb-4">
                <div className="flex-shrink-0 w-12 h-12 rounded-lg bg-[#428177]/10 flex items-center justify-center text-[#428177]">
                  {relatorio.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-gray-900 font-parkinsans font-bold text-base leading-tight mb-1">
                    {relatorio.titulo}
                  </h3>
                  <p className="text-sm text-gray-600 font-raleway line-clamp-2">
                    {relatorio.descricao}
                  </p>
                </div>
              </div>
            </div>

            {/* Footer do Card */}
            <div className="flex items-center justify-between pt-4 border-t border-gray-100 mt-4">
              <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">
                Fonte: Supabase Database
              </span>
              <button
                onClick={() => handleDownloadRelatorio(relatorio)}
                disabled={generatingReport !== null}
                className="flex items-center gap-2 px-5 py-2 bg-[#364153] text-white rounded-lg hover:bg-[#2a3240] transition-colors text-sm font-parkinsans font-bold disabled:opacity-50"
              >
                {generatingReport === relatorio.id ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Buscando...
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4" />
                    Gerar CSV
                  </>
                )}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Empty State */}
      {relatoriosFiltrados.length === 0 && (
        <div className="bg-white rounded-lg border border-[#E8EDF2] shadow-sm p-12 text-center mt-[80px]">
          <FileText className="w-16 h-16 text-gray-200 mx-auto mb-4" />
          <h3 className="text-gray-900 font-parkinsans font-bold text-lg mb-2 text-center">
            Módulo em Manutenção
          </h3>
          <p className="text-gray-500 font-raleway font-medium text-center">
            A categoria <span className="font-bold text-[#428177] uppercase">{activeTab}</span> está sendo vinculada a novas tabelas do banco de dados.
          </p>
        </div>
      )}
    </div>
  );
}