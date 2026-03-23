import { useState, useEffect } from 'react';
import { Calculator, TickCircle } from 'iconsax-react';
// CAMINHO MEMORIZADO: Três níveis conforme solicitado
import { supabase } from '../../../lib/supabase';

type ParcelarModalProps = {
  show?: boolean;
  isOpen?: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  // Recebe a transação real do Supabase
  transacao?: {
    id: string;
    valor: number;
    estabelecimento: string;
    status: string;
  } | null;
};

export function TransacoesParcelarModal({ show, isOpen, onClose, onSuccess, transacao }: ParcelarModalProps) {
  const isVisible = show || isOpen;
  
  // Estados de controle
  const [valorTotal, setValorTotal] = useState(0);
  const [numeroParcelas, setNumeroParcelas] = useState<string>('');
  const [valorParcela, setValorParcela] = useState<string>('');
  const [showConfirmacaoModal, setShowConfirmacaoModal] = useState(false);
  const [showSucessoModal, setShowSucessoModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [protocoloGerado, setProtocoloGerado] = useState('');

  // Atualiza o valor total quando a transação é recebida
  useEffect(() => {
    if (transacao) {
      setValorTotal(transacao.valor);
    }
  }, [transacao]);

  // Atualizar valor da parcela quando número de parcelas mudar
  const handleNumeroParcelasChange = (value: string) => {
    setNumeroParcelas(value);
    if (value && Number(value) > 0) {
      const calculado = valorTotal / Number(value);
      setValorParcela(calculado.toFixed(2));
    } else {
      setValorParcela('');
    }
  };

  // Atualizar número de parcelas quando valor da parcela mudar
  const handleValorParcelaChange = (value: string) => {
    setValorParcela(value);
    if (value && Number(value) > 0) {
      const calculado = Math.ceil(valorTotal / Number(value));
      setNumeroParcelas(calculado.toString());
    } else {
      setNumeroParcelas('');
    }
  };

  const handleSubmit = () => {
    if (!numeroParcelas || !valorParcela) {
      alert('Preencha o número de parcelas ou valor da parcela');
      return;
    }
    setShowConfirmacaoModal(true);
  };

  const confirmarParcelamento = async () => {
    if (!transacao) return;

    try {
      setSaving(true);

      // 1. Atualizar a transação original para refletir o parcelamento
      // Alteramos o tipo_pagamento para indicar que foi parcelado manualmente
      const { error } = await supabase
        .from('transacoes')
        .update({
          tipo_pagamento: `Parcelado ${numeroParcelas}x (Acordo)`,
          status: 'Parcelado' // Mudamos o status para não ficar mais "aberto" na fatura
        })
        .eq('id', transacao.id);

      if (error) throw error;

      // 2. Gerar protocolo e exibir sucesso
      setProtocoloGerado(Math.floor(Math.random() * 1000000).toString().padStart(6, '0'));
      setShowConfirmacaoModal(false);
      setShowSucessoModal(true);
    } catch (error: any) {
      alert('Erro ao realizar parcelamento: ' + error.message);
    } finally {
      setSaving(false);
    }
  };

  const fecharSucesso = () => {
    setShowSucessoModal(false);
    onClose();
    setNumeroParcelas('');
    setValorParcela('');
    onSuccess && onSuccess();
  };

  if (!isVisible) return null;

  return (
    <>
      {/* Modal Principal - Parcelar Fatura */}
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
        <div className="bg-white rounded-2xl p-8 max-w-lg w-full mx-4 shadow-xl">
          {/* Header */}
          <div className="flex items-center gap-3 mb-6">
            <div className="bg-[#428177]/10 p-3 rounded-lg">
              <Calculator className="w-6 h-6 text-[#428177]" />
            </div>
            <div>
              <h2 className="text-gray-900 font-bold">Parcelar Transação</h2>
              <p className="text-sm text-gray-600">
                {transacao?.estabelecimento || 'Defina as condições de pagamento'}
              </p>
            </div>
          </div>

          {/* Valor Total da Transação (Vindo do Supabase) */}
          <div className="bg-gray-50 rounded-xl p-4 mb-6">
            <p className="text-gray-600 text-sm mb-1">Valor em Aberto:</p>
            <p className="text-gray-900 font-parkinsans font-bold text-2xl">
              {valorTotal.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
            </p>
          </div>

          {/* Formulário */}
          <div className="space-y-6">
            {/* Número de Parcelas */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="numeroParcelas" className="text-[#4A5565] text-sm font-parkinsans leading-4 font-bold">
                Número de Parcelas
              </label>
              <input
                type="number"
                id="numeroParcelas"
                placeholder="Ex: 12"
                min="1"
                max="24"
                value={numeroParcelas}
                onChange={(e) => handleNumeroParcelasChange(e.target.value)}
                className="min-h-[40px] px-3 py-2 rounded-[8px] outline outline-1 outline-[#D1D5DC] -outline-offset-1 text-sm font-raleway focus:outline-2 focus:outline-[#428177]"
              />
              <p className="text-xs text-gray-500 font-medium">Mínimo 1, máximo 24 parcelas</p>
            </div>

            {/* Divisor Visual */}
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-200"></div>
              </div>
              <div className="relative flex justify-center text-sm font-bold">
                <span className="px-4 bg-white text-gray-500">OU</span>
              </div>
            </div>

            {/* Valor da Parcela */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="valorParcela" className="text-[#4A5565] text-sm font-parkinsans leading-4 font-bold">
                Valor de Cada Parcela (R$)
              </label>
              <input
                type="number"
                id="valorParcela"
                placeholder="Ex: 416.67"
                min="1"
                step="0.01"
                value={valorParcela}
                onChange={(e) => handleValorParcelaChange(e.target.value)}
                className="min-h-[40px] px-3 py-2 rounded-[8px] outline outline-1 outline-[#D1D5DC] -outline-offset-1 text-sm font-raleway focus:outline-2 focus:outline-[#428177]"
              />
            </div>

            {/* Resumo do Parcelamento */}
            {numeroParcelas && valorParcela && (
              <div className="bg-[#428177]/10 border border-[#428177]/20 rounded-xl p-4">
                <p className="text-[#428177] text-sm font-bold mb-2 uppercase tracking-wider text-[10px]">Resumo do Acordo:</p>
                <div className="space-y-1">
                  <p className="text-gray-700 text-sm font-medium">
                    <span className="font-parkinsans font-bold text-gray-900">{numeroParcelas}x</span> de{' '}
                    <span className="font-parkinsans font-bold text-[#428177]">
                      R$ {Number(valorParcela).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                    </span>
                  </p>
                  <p className="text-gray-600 text-[10px] font-bold">
                    TOTALIZADOR: R$ {(Number(numeroParcelas) * Number(valorParcela)).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Botões */}
          <div className="flex gap-3 mt-6">
            <button
              onClick={onClose}
              className="flex-1 px-4 py-3 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-colors font-bold"
            >
              Cancelar
            </button>
            <button
              onClick={handleSubmit}
              className="flex-1 px-4 py-3 bg-[#428177] text-white rounded-xl hover:bg-[#357063] transition-colors font-bold shadow-sm"
            >
              Confirmar Parcelamento
            </button>
          </div>
        </div>
      </div>

      {/* Modal de Confirmação */}
      {showConfirmacaoModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[60]">
          <div className="bg-white rounded-2xl p-8 max-w-md w-full mx-4 shadow-xl">
            <h3 className="text-gray-900 font-bold mb-4 text-xl">Confirmar Parcelamento</h3>
            
            <div className="space-y-3 mb-6">
              <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
                <p className="text-gray-600 text-xs font-bold uppercase mb-1">Valor Original:</p>
                <p className="text-gray-900 font-parkinsans font-bold">
                  R$ {valorTotal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </p>
              </div>

              <div className="bg-[#428177]/10 rounded-xl p-4 border border-[#428177]/20">
                <p className="text-[#428177] text-xs font-bold uppercase mb-1">Novas Condições:</p>
                <p className="text-gray-900 font-parkinsans font-bold">
                  {numeroParcelas}x de R$ {Number(valorParcela).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </p>
              </div>
            </div>

            <p className="text-gray-500 text-sm mb-6 text-center font-medium">
              Esta ação irá reestruturar o lançamento na fatura do cooperado. Deseja continuar?
            </p>

            <div className="flex gap-3">
              <button
                onClick={() => setShowConfirmacaoModal(false)}
                className="flex-1 px-4 py-3 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 font-bold transition-colors"
              >
                Voltar
              </button>
              <button
                onClick={confirmarParcelamento}
                disabled={saving}
                className="flex-1 px-4 py-3 bg-[#428177] text-white rounded-xl hover:bg-[#357063] font-bold shadow-md transition-all"
              >
                {saving ? 'Processando...' : 'Confirmar'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Sucesso */}
      {showSucessoModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[60]">
          <div className="bg-white rounded-2xl p-8 max-w-md w-full mx-4 shadow-xl">
            <div className="flex flex-col items-center">
              <div className="w-16 h-16 bg-green-50 text-green-600 rounded-full flex items-center justify-center mb-4 border-2 border-green-100">
                <TickCircle className="w-8 h-8 text-green-600" variant="Bold" />
              </div>
              
              <h3 className="text-gray-900 font-bold mb-2 text-center text-xl">
                Parcelamento Concluído!
              </h3>
              
              <p className="text-gray-500 text-sm text-center mb-6 font-medium">
                O parcelamento da transação foi efetivado na base de dados com sucesso.
              </p>

              <div className="w-full space-y-3 mb-6">
                <div className="bg-gray-50 rounded-xl p-3 border border-gray-100">
                  <p className="text-gray-500 text-[10px] font-bold uppercase mb-1">Transação</p>
                  <p className="text-gray-900 text-sm font-bold">
                    {transacao?.estabelecimento}
                  </p>
                </div>

                <div className="bg-[#428177]/10 rounded-xl p-3 border border-[#428177]/20">
                  <p className="text-[#428177] text-[10px] font-bold uppercase mb-1">Plano Escolhido</p>
                  <p className="text-gray-900 text-sm font-parkinsans font-bold">
                    {numeroParcelas}x de R$ {Number(valorParcela).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </p>
                </div>

                <div className="bg-blue-50 rounded-xl p-3 border border-blue-100">
                  <p className="text-blue-600 text-[10px] font-bold uppercase mb-1">Protocolo do Acordo</p>
                  <p className="text-gray-900 text-sm font-parkinsans font-bold">
                    #{protocoloGerado}
                  </p>
                </div>
              </div>

              <button
                onClick={fecharSucesso}
                className="w-full px-4 py-3 bg-gray-900 text-white rounded-xl hover:bg-black font-bold transition-all shadow-md"
              >
                Concluir e Fechar
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}