import { X, ShoppingBag } from "lucide-react";

type TransactionDetailsModalProps = {
  isOpen: boolean;
  onClose: () => void;
  transaction: {
    data: string;
    descricao: string;
    categoria: string;
    parcela?: string;
    valor: string;
    dataHora?: string;
    cartao?: string;
    nsu?: string;
    metodo?: string;
    status?: string;
  } | null;
};

export function TransactionDetailsModal({
  isOpen,
  onClose,
  transaction,
}: TransactionDetailsModalProps) {
  if (!isOpen || !transaction) return null;

  // Default values if not provided
  const transactionData = {
    dataHora: transaction.dataHora || `${transaction.data}/2025 - 16:45`,
    cartao: transaction.cartao || "Visa Infinite **** 9988",
    nsu: transaction.nsu || "000123456",
    metodo: transaction.metodo || "Presencial (Chip)",
    status: transaction.status || "Aprovada",
    parcela: transaction.parcela || "1x (À vista)",
  };

  const handleReportarProblema = () => {
    alert("Funcionalidade de contestação em desenvolvimento");
  };

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <h2 className="text-[#364153]">Detalhes da Transação</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Main Content */}
        <div className="p-6 space-y-6">
          {/* Hero Section */}
          <div className="text-center space-y-3">
            <div className="flex justify-center">
              <div className="bg-gray-100 p-4 rounded-full">
                <ShoppingBag className="w-8 h-8 text-[#428177]" />
              </div>
            </div>
            <h3 className="text-[#364153] text-2xl">{transaction.descricao}</h3>
            <p className="text-[#364153] text-4xl">{transaction.valor}</p>
            <span className="inline-block px-4 py-1.5 rounded-full text-sm bg-green-100 text-green-700">
              {transactionData.status}
            </span>
          </div>

          {/* Details Grid */}
          <div className="bg-gray-50 rounded-lg p-6 space-y-4">
            {/* Row 1 */}
            <div className="grid grid-cols-2 gap-6">
              <div>
                <p className="text-[#6a7282] text-sm mb-1">Data/Hora</p>
                <p className="text-[#364153]">{transactionData.dataHora}</p>
              </div>
              <div>
                <p className="text-[#6a7282] text-sm mb-1">Cartão Utilizado</p>
                <p className="text-[#364153]">{transactionData.cartao}</p>
              </div>
            </div>

            {/* Row 2 */}
            <div className="grid grid-cols-2 gap-6">
              <div>
                <p className="text-[#6a7282] text-sm mb-1">Categoria</p>
                <p className="text-[#364153]">{transaction.categoria}</p>
              </div>
              <div>
                <p className="text-[#6a7282] text-sm mb-1">Parcelas</p>
                <p className="text-[#364153]">{transactionData.parcela}</p>
              </div>
            </div>

            {/* Row 3 */}
            <div className="grid grid-cols-2 gap-6">
              <div>
                <p className="text-[#6a7282] text-sm mb-1">Código NSU</p>
                <p className="text-[#364153]">{transactionData.nsu}</p>
              </div>
              <div>
                <p className="text-[#6a7282] text-sm mb-1">Método</p>
                <p className="text-[#364153]">{transactionData.metodo}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-end gap-3">
          <button
            onClick={handleReportarProblema}
            className="px-5 py-2.5 border border-red-500 text-red-600 rounded-lg hover:bg-red-50 transition-colors"
          >
            Reportar Problema / Contestar
          </button>
          <button
            onClick={onClose}
            className="px-5 py-2.5 bg-[#364153] text-white rounded-lg hover:bg-[#2a3240] transition-colors"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
}
