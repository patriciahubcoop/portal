import { CloseCircle, Logout } from 'iconsax-react';
import { useState } from 'react';

type Product = {
  tipo: string;
  numero: string;
  funcao: string;
  status: string;
};

type BlockProductsModalProps = {
  isOpen: boolean;
  onClose: () => void;
  userId: number;
  userName: string;
  produtos: Product[];
  onBlockConfirm: (selectedProducts: string[], reason: string) => void;
};

export function BlockProductsModal({ isOpen, onClose, userId, userName, produtos, onBlockConfirm }: BlockProductsModalProps) {
  const [selectedProducts, setSelectedProducts] = useState<string[]>([]);
  const [reason, setReason] = useState('');

  if (!isOpen) return null;

  const handleCheckboxChange = (productId: string) => {
    setSelectedProducts(prev => 
      prev.includes(productId) 
        ? prev.filter(id => id !== productId)
        : [...prev, productId]
    );
  };

  const handleConfirm = () => {
    onBlockConfirm(selectedProducts, reason);
    setSelectedProducts([]);
    setReason('');
  };

  const handleCancel = () => {
    setSelectedProducts([]);
    setReason('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl mx-4">
        {/* Modal Header */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <Logout className="w-6 h-6 text-red-600" />
                <h2 className="text-red-600">Bloqueio de Produtos</h2>
              </div>
              <p className="text-gray-600">
                Selecione os produtos que deseja bloquear para {userName}
              </p>
            </div>
            <button
              onClick={handleCancel}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <CloseCircle className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Content Area */}
        <div className="p-6 space-y-6">
          {/* Section 1: Selection List */}
          <div className="space-y-3">
            <h3 className="text-gray-900">Contas Cartão</h3>
            
            <div className="space-y-3">
              {produtos.map((product) => (
                <div
                  key={product.numero}
                  className="flex items-center gap-4 p-4 border border-gray-200 rounded-lg hover:border-gray-300 transition-colors"
                >
                  <input
                    type="checkbox"
                    checked={selectedProducts.includes(product.numero)}
                    onChange={() => handleCheckboxChange(product.numero)}
                    className="w-5 h-5 rounded border-gray-300 text-red-600 focus:ring-red-500 cursor-pointer"
                  />
                  
                  <div className="flex-1">
                    <p className="text-gray-900">
                      {product.numero} ({product.funcao})
                    </p>
                    <p className="text-sm text-gray-500">
                      Tipo: {product.tipo} | Nome: {userName}
                    </p>
                  </div>
                  
                  <div className="flex-shrink-0">
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-green-100 text-green-700">
                      Atual: {product.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Section 2: Reason Input */}
          <div className="space-y-2">
            <label className="block text-gray-900">
              Motivo do Bloqueio
            </label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Descreva o motivo da ação..."
              rows={4}
              className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent resize-none"
            />
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-6 border-t border-gray-200">
          <div className="flex items-center justify-end gap-3">
            <button
              onClick={handleCancel}
              className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
            >
              Cancelar
            </button>
            <button
              onClick={handleConfirm}
              disabled={selectedProducts.length === 0 || !reason.trim()}
              className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Confirmar Bloqueio
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}