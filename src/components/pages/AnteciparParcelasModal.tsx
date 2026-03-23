import { useState } from 'react';
import { Calendar, TickCircle, InfoCircle } from 'iconsax-react';
import { supabase } from '../../../lib/supabase';

type Parcela = {
  numero: number;
  vencimento: string;
  valor: number;
  status: 'pendente' | 'paga';
};

type AnteciparParcelasModalProps = {
  show?: boolean;
  isOpen?: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  faturaId?: string; // ID real da fatura no Supabase
  compra?: {
    descricao: string;
    estabelecimento: string;
    totalParcelas: number;
    valorParcela: number;
    parcelas: Parcela[];
  };
};

const DESCONTO_POR_PARCELA = 2;  // 2% por parcela antecipada
const DESCONTO_MAXIMO = 15;       // máximo 15%

export function AnteciparParcelasModal({
  show, isOpen, onClose, onSuccess, faturaId, compra
}: AnteciparParcelasModalProps) {
  const isVisible = show || isOpen;
  const [parcelasSelecionadas, setParcelasSelecionadas] = useState<number[]>([]);
  const [showConfirmacaoModal, setShowConfirmacaoModal] = useState(false);
  const [showSucessoModal, setShowSucessoModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [protocolo, setProtocolo] = useState("");

  const toggleParcela = (num: number) => {
    setParcelasSelecionadas(prev =>
      prev.includes(num) ? prev.filter(n => n !== num) : [...prev, num].sort((a, b) => a - b)
    );
  };

  const toggleTodasParcelas = () => {
    if (!compra) return;
    const pendentes = compra.parcelas.filter(p => p.status === 'pendente').map(p => p.numero);
    setParcelasSelecionadas(parcelasSelecionadas.length === pendentes.length ? [] : pendentes);
  };

  const valorTotal = parcelasSelecionadas.reduce((sum, num) => {
    const parcela = compra?.parcelas.find(p => p.numero === num);
    return sum + (parcela?.valor || 0);
  }, 0);

  const percentualDesconto = Math.min(parcelasSelecionadas.length * DESCONTO_POR_PARCELA, DESCONTO_MAXIMO);
  const valorDesconto = (valorTotal * percentualDesconto) / 100;
  const valorFinal = valorTotal - valorDesconto;

  const handleSubmit = () => {
    if (parcelasSelecionadas.length === 0) {
      alert('Selecione pelo menos uma parcela para antecipar');
      return;
    }
    setShowConfirmacaoModal(true);
  };

  const confirmarAntecipacao = async () => {
    setSaving(true);
    try {
      // Salva o acordo de antecipação no banco
      const { data, error } = await supabase
        .from('acordos_parcelamento')
        .insert([{
          fatura_id: faturaId ?? null,
          valor_total_financiado: valorTotal,
          numero_parcelas: parcelasSelecionadas.length,
          valor_parcela: valorFinal / parcelasSelecionadas.length,
          taxa_juros_aplicada: -percentualDesconto, // negativo = desconto
          status: 'ativo',
          data_acordo: new Date().toISOString(),
        }])
        .select('id')
        .single();

      if (error) throw error;

      // Protocolo = primeiros 8 chars do UUID gerado
      const prot = data?.id ? data.id.replace(/-/g, '').substring(0, 8).toUpperCase() : Math.random().toString(36).substring(2, 10).toUpperCase();
      setProtocolo(prot);

      setShowConfirmacaoModal(false);
      setShowSucessoModal(true);
    } catch (err: any) {
      console.error('Erro ao salvar antecipação:', err.message);
      alert('Erro ao processar antecipação: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  const fecharSucesso = () => {
    setShowSucessoModal(false);
    onClose();
    setParcelasSelecionadas([]);
    setProtocolo("");
    onSuccess?.();
  };

  if (!isVisible || !compra) return null;

  const parcelasPendentes = compra.parcelas.filter(p => p.status === 'pendente');
  const todasSelecionadas = parcelasSelecionadas.length === parcelasPendentes.length && parcelasPendentes.length > 0;

  const fmtBRL = (v: number) => v.toLocaleString('pt-BR', { minimumFractionDigits: 2 });

  return (
    <>
      {/* Modal Principal */}
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
        <div className="bg-white rounded-2xl p-8 max-w-3xl w-full mx-4 shadow-xl max-h-[90vh] overflow-y-auto">
          {/* Header */}
          <div className="flex items-center gap-3 mb-6">
            <div className="bg-[#428177]/10 p-3 rounded-lg">
              <Calendar className="w-6 h-6 text-[#428177]" />
            </div>
            <div className="flex-1">
              <h2 className="text-gray-900">Antecipar Parcelas</h2>
              <p className="text-sm text-gray-600">{compra.descricao} — {compra.estabelecimento}</p>
            </div>
          </div>

          {/* Info da Compra */}
          <div className="bg-gray-50 rounded-xl p-4 mb-6">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-gray-600 text-sm mb-1">Total de Parcelas:</p>
                <p className="text-gray-900 font-parkinsans font-bold">
                  {compra.totalParcelas}x de R$ {fmtBRL(compra.valorParcela)}
                </p>
              </div>
              <div>
                <p className="text-gray-600 text-sm mb-1">Parcelas Pendentes:</p>
                <p className="text-gray-900 font-parkinsans font-bold">{parcelasPendentes.length}</p>
              </div>
            </div>
          </div>

          {/* Banner desconto */}
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6 flex items-start gap-3">
            <InfoCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-blue-900 text-sm font-medium mb-1">Ganhe desconto ao antecipar parcelas!</p>
              <p className="text-blue-700 text-xs">
                {DESCONTO_POR_PARCELA}% de desconto por parcela antecipada, até o máximo de {DESCONTO_MAXIMO}%
              </p>
            </div>
          </div>

          {/* Lista de Parcelas */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-gray-900 text-sm font-parkinsans">Selecione as Parcelas:</h3>
              <button onClick={toggleTodasParcelas} className="text-[#428177] text-sm hover:text-[#357063] transition-colors">
                {todasSelecionadas ? 'Desmarcar Todas' : 'Selecionar Todas'}
              </button>
            </div>
            <div className="space-y-2 max-h-[300px] overflow-y-auto border border-gray-200 rounded-xl p-3">
              {compra.parcelas.map((parcela) => (
                <label key={parcela.numero}
                  className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-all ${
                    parcela.status === 'paga'
                      ? 'bg-gray-100 opacity-60 cursor-not-allowed'
                      : parcelasSelecionadas.includes(parcela.numero)
                      ? 'bg-[#428177]/10 border border-[#428177]'
                      : 'bg-white border border-gray-200 hover:bg-gray-50'
                  }`}>
                  <input type="checkbox"
                    checked={parcelasSelecionadas.includes(parcela.numero)}
                    onChange={() => toggleParcela(parcela.numero)}
                    disabled={parcela.status === 'paga'}
                    className="w-4 h-4 text-[#428177] border-gray-300 rounded focus:ring-[#428177] disabled:opacity-50" />
                  <div className="flex-1 flex items-center justify-between">
                    <div>
                      <p className="text-gray-900 text-sm font-medium">
                        Parcela {parcela.numero}/{compra.totalParcelas}
                      </p>
                      <p className="text-gray-500 text-xs">Vencimento: {parcela.vencimento}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-gray-900 font-parkinsans font-bold">R$ {fmtBRL(parcela.valor)}</p>
                      {parcela.status === 'paga' && (
                        <span className="text-xs text-green-600 font-medium">Paga</span>
                      )}
                    </div>
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* Resumo */}
          {parcelasSelecionadas.length > 0 && (
            <div className="bg-gradient-to-r from-[#428177]/10 to-[#428177]/5 border border-[#428177]/20 rounded-xl p-5 mb-6">
              <p className="text-[#428177] text-sm font-medium mb-4">Resumo da Antecipação:</p>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600 text-sm">
                    {parcelasSelecionadas.length} {parcelasSelecionadas.length === 1 ? 'parcela selecionada' : 'parcelas selecionadas'}
                  </span>
                  <span className="text-gray-900 font-parkinsans">R$ {fmtBRL(valorTotal)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-green-600 text-sm font-medium">Desconto ({percentualDesconto}%)</span>
                  <span className="text-green-600 font-parkinsans font-bold">- R$ {fmtBRL(valorDesconto)}</span>
                </div>
                <div className="pt-3 border-t border-[#428177]/20">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-900 font-medium">Valor Final</span>
                    <span className="text-[#428177] font-parkinsans font-bold text-xl">R$ {fmtBRL(valorFinal)}</span>
                  </div>
                  <p className="text-gray-500 text-xs mt-1 text-right">Você economiza R$ {fmtBRL(valorDesconto)}</p>
                </div>
              </div>
            </div>
          )}

          {/* Botões */}
          <div className="flex gap-3">
            <button onClick={onClose}
              className="flex-1 px-4 py-3 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-colors">
              Cancelar
            </button>
            <button onClick={handleSubmit} disabled={parcelasSelecionadas.length === 0}
              className="flex-1 px-4 py-3 bg-[#428177] text-white rounded-xl hover:bg-[#357063] transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
              Confirmar Antecipação
            </button>
          </div>
        </div>
      </div>

      {/* Modal Confirmação */}
      {showConfirmacaoModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[60]">
          <div className="bg-white rounded-2xl p-8 max-w-md w-full mx-4 shadow-xl">
            <h3 className="text-gray-900 mb-4">Confirmar Antecipação</h3>
            <div className="space-y-3 mb-6">
              <div className="bg-gray-50 rounded-xl p-4">
                <p className="text-gray-600 text-sm mb-1">Compra:</p>
                <p className="text-gray-900 font-medium text-sm">{compra.descricao}</p>
                <p className="text-gray-600 text-xs">{compra.estabelecimento}</p>
              </div>
              <div className="bg-blue-50 rounded-xl p-4">
                <p className="text-blue-600 text-sm mb-1">Parcelas a Antecipar:</p>
                <p className="text-gray-900 font-parkinsans font-bold">
                  {parcelasSelecionadas.length} {parcelasSelecionadas.length === 1 ? 'parcela' : 'parcelas'}
                </p>
                <p className="text-gray-600 text-xs mt-1">Números: {parcelasSelecionadas.join(', ')}</p>
              </div>
              <div className="bg-[#428177]/10 rounded-xl p-4">
                <div className="flex justify-between items-center mb-2">
                  <p className="text-gray-600 text-sm">Valor Original:</p>
                  <p className="text-gray-900 font-medium">R$ {fmtBRL(valorTotal)}</p>
                </div>
                <div className="flex justify-between items-center mb-2">
                  <p className="text-green-600 text-sm">Desconto ({percentualDesconto}%):</p>
                  <p className="text-green-600 font-medium">- R$ {fmtBRL(valorDesconto)}</p>
                </div>
                <div className="flex justify-between items-center pt-2 border-t border-[#428177]/20">
                  <p className="text-[#428177] font-medium">Valor a Pagar:</p>
                  <p className="text-[#428177] font-parkinsans font-bold text-lg">R$ {fmtBRL(valorFinal)}</p>
                </div>
              </div>
            </div>
            <p className="text-gray-600 text-sm mb-6 text-center">Deseja confirmar a antecipação destas parcelas?</p>
            <div className="flex gap-3">
              <button onClick={() => setShowConfirmacaoModal(false)} disabled={saving}
                className="flex-1 px-4 py-3 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-colors disabled:opacity-50">
                Voltar
              </button>
              <button onClick={confirmarAntecipacao} disabled={saving}
                className="flex-1 px-4 py-3 bg-[#428177] text-white rounded-xl hover:bg-[#357063] transition-colors disabled:opacity-50">
                {saving ? 'Processando…' : 'Confirmar'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Sucesso */}
      {showSucessoModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[60]">
          <div className="bg-white rounded-2xl p-8 max-w-md w-full mx-4 shadow-xl">
            <div className="flex flex-col items-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
                <TickCircle className="w-8 h-8 text-green-600" variant="Bold" />
              </div>
              <h3 className="text-gray-900 mb-2 text-center">Antecipação Realizada com Sucesso!</h3>
              <p className="text-gray-600 text-sm text-center mb-6">
                As parcelas foram antecipadas e o desconto já foi aplicado.
              </p>
              <div className="w-full space-y-3 mb-6">
                <div className="bg-gray-50 rounded-xl p-3">
                  <p className="text-gray-600 text-xs mb-1">Parcelas Antecipadas</p>
                  <p className="text-gray-900 text-sm font-parkinsans font-bold">
                    {parcelasSelecionadas.length} {parcelasSelecionadas.length === 1 ? 'parcela' : 'parcelas'}
                  </p>
                </div>
                <div className="bg-green-50 rounded-xl p-3">
                  <p className="text-green-600 text-xs mb-1">Desconto Obtido</p>
                  <p className="text-gray-900 text-sm font-parkinsans font-bold">
                    R$ {fmtBRL(valorDesconto)} ({percentualDesconto}%)
                  </p>
                </div>
                <div className="bg-[#428177]/10 rounded-xl p-3">
                  <p className="text-[#428177] text-xs mb-1">Valor Pago</p>
                  <p className="text-gray-900 text-sm font-parkinsans font-bold">R$ {fmtBRL(valorFinal)}</p>
                </div>
                <div className="bg-blue-50 rounded-xl p-3">
                  <p className="text-blue-600 text-xs mb-1">Protocolo</p>
                  <p className="text-gray-900 text-sm font-parkinsans font-mono">#{protocolo}</p>
                </div>
              </div>
              <button onClick={fecharSucesso}
                className="w-full px-4 py-3 bg-[#428177] text-white rounded-xl hover:bg-[#357063] transition-colors">
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
