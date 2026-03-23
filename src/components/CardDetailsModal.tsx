import { CloseCircle, ArrowDown2 } from 'iconsax-react';
import { useState } from 'react';
import { X } from 'lucide-react';

type CardDetailsModalProps = {
  isOpen: boolean;
  onClose: () => void;
};

export function CardDetailsModal({ isOpen, onClose }: CardDetailsModalProps) {
  const [status, setStatus] = useState('Ativo');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-lg w-full max-w-4xl max-h-[90vh] overflow-auto">
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#E8EDF2] flex items-center justify-between">
          <h2 className="text-[#364153] font-parkinsans">Detalhes do Cartão</h2>
          <button
            onClick={onClose}
            className="text-[#6a7282] hover:text-[#364153] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Main Content - Two Columns */}
        <div className="px-6 py-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Left Column - Credit Card Visual */}
            <div className="flex items-center justify-center">
              <div className="w-full max-w-sm aspect-[1.586/1] bg-gradient-to-br from-[#364153] to-[#2C3744] rounded-lg p-6 flex flex-col justify-between shadow-lg">
                {/* Top Row */}
                <div className="flex items-start justify-between">
                  <div className="text-white font-parkinsans tracking-wider">VISA</div>
                  <div className="border border-white/40 px-3 py-1 rounded">
                    <span className="text-white text-xs font-parkinsans">CLASSIC</span>
                  </div>
                </div>

                {/* Center - Card Number */}
                <div className="text-white font-parkinsans tracking-wider text-center">
                  4984 **** **** 1001
                </div>

                {/* Bottom Row */}
                <div className="flex items-end justify-between">
                  <div>
                    <div className="text-white/70 text-[10px] mb-1 font-raleway">VALIDADE</div>
                    <div className="text-white text-sm font-parkinsans">12/11/2023</div>
                  </div>
                  <div className="text-right">
                    <div className="text-white text-sm font-parkinsans tracking-wide">
                      FERNANDA LIMA SANTOS
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column - Data List */}
            <div className="space-y-4">
              <div>
                <div className="text-sm text-[#6a7282] mb-1 font-raleway">ID Interno</div>
                <div className="text-[#364153] font-parkinsans">900101</div>
              </div>

              <div>
                <div className="text-sm text-[#6a7282] mb-1 font-raleway">Conta Corrente</div>
                <div className="text-[#364153] font-parkinsans">12345-6</div>
              </div>

              <div>
                <div className="text-sm text-[#6a7282] mb-1 font-raleway">Função</div>
                <div className="text-[#364153] font-parkinsans">Multiplo</div>
              </div>

              <div>
                <div className="text-sm text-[#6a7282] mb-1 font-raleway">Cooperativa</div>
                <div className="text-[#364153] font-parkinsans">Crediserv</div>
              </div>

              <div>
                <div className="text-sm text-[#6a7282] mb-1 font-raleway">Limite Total</div>
                <div className="text-[#364153] font-parkinsans">R$ 6.000,00</div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer - Status Management */}
        <div className="px-6 py-6 border-t border-[#E8EDF2] bg-[#F5F7FA]">
          <h3 className="text-[#364153] font-parkinsans mb-4">Gerenciar Status</h3>
          
          <div className="flex items-center gap-4">
            {/* Dropdown */}
            <div className="flex-1 relative">
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full px-4 py-3 pr-10 border border-gray-200 rounded-lg appearance-none bg-white text-[#364153] font-raleway focus:outline-none focus:ring-2 focus:ring-[#428177] focus:border-transparent cursor-pointer"
              >
                <option value="Ativo">Ativo</option>
                <option value="Bloqueado">Bloqueado</option>
                <option value="Cancelado">Cancelado</option>
                <option value="Suspenso">Suspenso</option>
              </select>
              <ArrowDown2 className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#6a7282] pointer-events-none" />
            </div>

            {/* Save Button */}
            <button className="px-6 py-3 bg-[#364153] text-white rounded-lg hover:bg-[#2C3744] transition-colors font-parkinsans">
              Salvar Alteração
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}