import { useState, useEffect } from "react";
import { ArrowLeft, Download, Eye, CreditCard, Calendar, DollarSign, AlertCircle, Calculator, X, FileText } from "lucide-react";
import { supabase } from "../../../lib/supabase";
import { TransacoesParcelarModal } from './TransacoesParcelarModal';
import { AnteciparParcelasModal } from './AnteciparParcelasModal';

type Transaction = {
  id: string;
  data: string;
  hora: string;
  descricao: string;
  estabelecimento?: string;
  categoria: string;
  parcela?: string;
  valor: string;
  valorNumerico: number;
  bandeira?: string;
  ultimos4Digitos?: string;
  statusTransacao?: string;
  codigoAutorizacao?: string;
};

type FaturaDetalhesProps = {
  onVoltar: () => void;
  fatura?: {
    id?: string;        // UUID real da fatura — usado para buscar transações
    cartaoId?: string;  // UUID do cartão — fallback para buscar transações
    cooperado: string;
    conta: string;
    referencia: string;
    vencimento: string;
    valorTotal: string;
    status: "aberta" | "vencida" | "paga";
    valorOriginal?: string;
    multa?: string;
    mora?: string;
    jurosRotativo?: string;
  };
};

const fmtBRL = (v: number) => v.toLocaleString('pt-BR', { minimumFractionDigits: 2 });

export function FaturaDetalhes({ onVoltar, fatura }: FaturaDetalhesProps) {
  const faturaData = fatura || {
    cooperado: "—",
    conta: "—",
    referencia: "—",
    vencimento: "—",
    valorTotal: "R$ 0,00",
    status: "aberta" as const,
  };

  const [transacoes, setTransacoes] = useState<Transaction[]>([]);
  const [loadingTrans, setLoadingTrans] = useState(true);
  const [pagamentoMinimo, setPagamentoMinimo] = useState("—");

  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isParcelarModalOpen, setIsParcelarModalOpen] = useState(false);
  const [isAnteciparModalOpen, setIsAnteciparModalOpen] = useState(false);

  useEffect(() => {
    fetchTransacoes();
  }, [fatura?.id, fatura?.cartaoId]);

  const fetchTransacoes = async () => {
    setLoadingTrans(true);
    try {
      // Precisa do cartao_id — tenta buscar pela fatura primeiro
      let cartaoId = faturaData.cartaoId;

      if (!cartaoId && faturaData.id) {
        const { data: fatRow } = await supabase
          .from('faturas')
          .select('cartao_id, valor_minimo')
          .eq('id', faturaData.id)
          .single();
        if (fatRow) {
          cartaoId = fatRow.cartao_id;
          if (fatRow.valor_minimo) {
            setPagamentoMinimo(`R$ ${fmtBRL(Number(fatRow.valor_minimo))}`);
          }
        }
      }

      if (!cartaoId) { setLoadingTrans(false); return; }

      // Busca transações do cartão no período da referência
      // referencia vem como "11/2025" ou "NOVEMBRO/2025" — tenta parsear
      let dataInicio: string | undefined;
      let dataFim: string | undefined;

      const refMatch = faturaData.referencia.match(/(\d{2})\/(\d{4})/);
      if (refMatch) {
        const [, mes, ano] = refMatch;
        dataInicio = `${ano}-${mes}-01`;
        const ultimoDia = new Date(Number(ano), Number(mes), 0).getDate();
        dataFim = `${ano}-${mes}-${ultimoDia}`;
      }

      let query = supabase
        .from('transacoes')
        .select('id, data_hora, estabelecimento, categoria, valor, tipo_pagamento, status, autorizacao, nsu, cartao_id, cartoes(numero_mascarado, bandeira)')
        .eq('cartao_id', cartaoId)
        .order('data_hora', { ascending: true });

      if (dataInicio) query = query.gte('data_hora', dataInicio);
      if (dataFim) query = query.lte('data_hora', dataFim + 'T23:59:59');

      const { data, error } = await query;
      if (error) throw error;

      setTransacoes((data || []).map((t: any) => {
        const dt = new Date(t.data_hora);
        return {
          id: t.id,
          data: dt.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }),
          hora: dt.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
          descricao: t.estabelecimento ?? t.categoria ?? '—',
          estabelecimento: t.estabelecimento ?? undefined,
          categoria: t.categoria ?? '—',
          parcela: undefined, // parcelas viriam de acordos_parcelamento se necessário
          valor: `R$ ${fmtBRL(Number(t.valor))}`,
          valorNumerico: Number(t.valor),
          bandeira: t.cartoes?.bandeira ?? undefined,
          ultimos4Digitos: t.cartoes?.numero_mascarado?.slice(-4) ?? undefined,
          statusTransacao: t.status === 'aprovada' ? 'Aprovada' : t.status ?? '—',
          codigoAutorizacao: t.autorizacao ?? t.nsu ?? undefined,
        };
      }));
    } catch (err: any) {
      console.error('Erro transações fatura:', err.message);
    } finally {
      setLoadingTrans(false);
    }
  };

  // Monta parcelas para o AnteciparParcelasModal a partir das transações parceladas
  const compraParaAntecipar = selectedTransaction?.parcela
    ? {
        descricao: selectedTransaction.descricao,
        estabelecimento: selectedTransaction.estabelecimento ?? '',
        totalParcelas: parseInt(selectedTransaction.parcela.split('/')[1] ?? '1'),
        valorParcela: selectedTransaction.valorNumerico,
        parcelas: Array.from(
          { length: parseInt(selectedTransaction.parcela.split('/')[1] ?? '1') },
          (_, i) => ({
            numero: i + 1,
            vencimento: '—',
            valor: selectedTransaction.valorNumerico,
            status: i + 1 < parseInt(selectedTransaction.parcela!.split('/')[0]) ? 'paga' as const : 'pendente' as const,
          })
        ),
      }
    : undefined;

  const statusBadge = faturaData.status === 'vencida'
    ? 'bg-red-100 text-red-700'
    : faturaData.status === 'paga'
    ? 'bg-green-100 text-green-700'
    : 'bg-blue-100 text-blue-700';

  return (
    <div>
      {/* Breadcrumb */}
      <button onClick={onVoltar}
        className="flex items-center gap-2 text-[#428177] hover:text-[#356860] transition-colors mb-6">
        <ArrowLeft className="w-4 h-4" />
        <span>Voltar para Listagem</span>
      </button>

      {/* Resumo da Fatura */}
      <div className="bg-white rounded-2xl border border-[#E8EDF2] p-6 mb-6">
        <div className="flex items-start justify-between">
          {/* Esquerda */}
          <div className="flex-1">
            <h1 className="text-gray-900 mb-2">Fatura: {faturaData.referencia}</h1>
            <p className="text-gray-500 text-sm mb-3">
              Cooperado: {faturaData.cooperado} | CC: {faturaData.conta}
            </p>
            <span className={`inline-block px-3 py-1 rounded-full text-xs uppercase ${statusBadge}`}>
              Status: {faturaData.status}
            </span>
          </div>

          {/* Direita */}
          <div className="flex items-start gap-8">
            <div className="space-y-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <Calendar className="w-4 h-4 text-gray-500" />
                  <p className="text-gray-500 text-sm">Vencimento</p>
                </div>
                <p className="text-gray-900">{faturaData.vencimento}</p>
              </div>

              {faturaData.status === 'vencida' && (
                <div className="pt-3 border-t border-[#E8EDF2]">
                  <p className="text-gray-500 text-sm mb-2">Encargos</p>
                  <div className="space-y-2">
                    {faturaData.valorOriginal && (
                      <div className="flex justify-between items-center">
                        <p className="text-xs text-gray-500">Valor Original:</p>
                        <p className="text-gray-900">{faturaData.valorOriginal}</p>
                      </div>
                    )}
                    {faturaData.multa && (
                      <div className="flex justify-between items-center">
                        <p className="text-xs text-gray-500">Multa (2%):</p>
                        <p className="text-red-600">{faturaData.multa}</p>
                      </div>
                    )}
                    {faturaData.mora && (
                      <div className="flex justify-between items-center">
                        <p className="text-xs text-gray-500">Mora:</p>
                        <p className="text-red-600">{faturaData.mora}</p>
                      </div>
                    )}
                    {faturaData.jurosRotativo && (
                      <div className="flex justify-between items-center">
                        <p className="text-xs text-gray-500">Juros Rotativo:</p>
                        <p className="text-red-600">{faturaData.jurosRotativo}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              <div>
                <p className="text-gray-500 text-sm mb-1">Pagamento Mínimo</p>
                <p className="text-gray-900">{pagamentoMinimo}</p>
              </div>
              <div>
                <p className="text-gray-500 text-sm mb-1">
                  {faturaData.status === 'vencida' ? 'Valor Total Atualizado' : 'Valor Total'}
                </p>
                <p className="text-red-600 text-2xl">{faturaData.valorTotal}</p>
              </div>
            </div>

            {/* Botões de ação */}
            <div className="flex flex-col gap-3">
              <button onClick={() => alert('Gerando boleto...')}
                className="px-6 py-2.5 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-colors whitespace-nowrap">
                Gerar Boleto
              </button>
              <button onClick={() => setIsAnteciparModalOpen(true)}
                className="px-6 py-2.5 bg-[#428177] text-white rounded-xl hover:bg-[#356860] transition-colors whitespace-nowrap">
                Antecipar Pagamento
              </button>
              <button onClick={() => setIsParcelarModalOpen(true)}
                className="px-6 py-2.5 bg-[#428177] text-white rounded-xl hover:bg-[#356860] transition-colors whitespace-nowrap">
                Parcelar Pagamento
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Composição da Fatura */}
      <div className="bg-white rounded-2xl border border-[#E8EDF2] overflow-hidden">
        <div className="p-6 border-b border-[#E8EDF2]">
          <div className="flex items-center gap-3">
            <div className="bg-gray-100 p-2.5 rounded-lg">
              <FileText className="w-5 h-5 text-[#428177]" />
            </div>
            <h2 className="text-gray-900">Composição da Fatura</h2>
          </div>
        </div>

        {loadingTrans ? (
          <div className="p-12 flex justify-center">
            <div className="w-8 h-8 border-4 border-[#428177] border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 border-b border-[#E8EDF2]">
                  <th className="px-6 py-4 text-left text-xs text-gray-600 uppercase tracking-wider">Data</th>
                  <th className="px-6 py-4 text-left text-xs text-gray-600 uppercase tracking-wider">Descrição / Estabelecimento</th>
                  <th className="px-6 py-4 text-left text-xs text-gray-600 uppercase tracking-wider">Categoria</th>
                  <th className="px-6 py-4 text-left text-xs text-gray-600 uppercase tracking-wider">Parcela</th>
                  <th className="px-6 py-4 text-right text-xs text-gray-600 uppercase tracking-wider">Valor (R$)</th>
                  <th className="px-6 py-4 text-center text-xs text-gray-600 uppercase tracking-wider">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {transacoes.map(t => (
                  <tr key={t.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-900">{t.data}</div>
                      <div className="text-xs text-gray-500">{t.hora}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-gray-900 text-sm">{t.descricao}</div>
                      {t.estabelecimento && t.estabelecimento !== t.descricao && (
                        <p className="text-gray-500 text-xs mt-1">{t.estabelecimento}</p>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-block px-2.5 py-1 rounded-full text-xs bg-gray-100 text-gray-700">{t.categoria}</span>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-gray-500 text-sm">{t.parcela || '—'}</p>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <p className="text-gray-900 text-sm">{t.valor}</p>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center">
                        <button onClick={() => { setSelectedTransaction(t); setIsModalOpen(true); }}
                          className="text-gray-400 hover:text-[#428177] transition-colors" title="Visualizar detalhes">
                          <Eye className="w-5 h-5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="bg-gray-50 border-t-2 border-[#E8EDF2]">
                <tr>
                  <td colSpan={5} className="px-6 py-4 text-right">
                    <p className="text-gray-900">Total da Fatura:</p>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <p className="text-red-600">{faturaData.valorTotal}</p>
                  </td>
                </tr>
              </tfoot>
            </table>
            {transacoes.length === 0 && (
              <div className="p-12 text-center">
                <p className="text-gray-500">Nenhuma transação encontrada para esta fatura.</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Modal Parcelar */}
      <TransacoesParcelarModal
        show={isParcelarModalOpen}
        onClose={() => setIsParcelarModalOpen(false)}
        onSuccess={() => setIsParcelarModalOpen(false)}
      />

      {/* Modal Antecipar */}
      <AnteciparParcelasModal
        show={isAnteciparModalOpen}
        faturaId={faturaData.id}
        onClose={() => setIsAnteciparModalOpen(false)}
        onSuccess={() => setIsAnteciparModalOpen(false)}
        compra={compraParaAntecipar}
      />

      {/* Modal Detalhes Transação */}
      {isModalOpen && selectedTransaction && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-[#E8EDF2] p-6 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="bg-gray-100 p-2.5 rounded-lg">
                  <CreditCard className="w-5 h-5 text-[#428177]" />
                </div>
                <h3 className="text-xl text-gray-900">Detalhes da Transação</h3>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Informações da Compra */}
              <div className="bg-gray-50 rounded-lg p-4 space-y-3">
                <h4 className="text-sm uppercase tracking-wider text-gray-600 mb-3">Informações da Compra</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Data e Hora</p>
                    <p className="text-gray-900">{selectedTransaction.data} às {selectedTransaction.hora}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Categoria</p>
                    <span className="inline-block px-2.5 py-1 rounded-full text-xs bg-gray-200 text-gray-700">
                      {selectedTransaction.categoria}
                    </span>
                  </div>
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1">Descrição</p>
                  <p className="text-gray-900">{selectedTransaction.descricao}</p>
                </div>
                {selectedTransaction.estabelecimento && selectedTransaction.estabelecimento !== selectedTransaction.descricao && (
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Estabelecimento</p>
                    <p className="text-gray-900">{selectedTransaction.estabelecimento}</p>
                  </div>
                )}
              </div>

              {/* Informações de Pagamento */}
              <div className="bg-gray-50 rounded-lg p-4 space-y-3">
                <h4 className="text-sm uppercase tracking-wider text-gray-600 mb-3">Informações de Pagamento</h4>
                <div className="grid grid-cols-2 gap-4">
                  {selectedTransaction.bandeira && (
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Bandeira</p>
                      <p className="text-gray-900">{selectedTransaction.bandeira}</p>
                    </div>
                  )}
                  {selectedTransaction.ultimos4Digitos && (
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Final do Cartão</p>
                      <p className="text-gray-900">**** {selectedTransaction.ultimos4Digitos}</p>
                    </div>
                  )}
                </div>
                <div className="pt-3 border-t border-gray-200">
                  <p className="text-xs text-gray-500 mb-1">Valor</p>
                  <p className="text-gray-900 text-2xl">{selectedTransaction.valor}</p>
                </div>
              </div>

              {/* Informações da Transação */}
              <div className="bg-gray-50 rounded-lg p-4 space-y-3">
                <h4 className="text-sm uppercase tracking-wider text-gray-600 mb-3">Informações da Transação</h4>
                <div className="grid grid-cols-2 gap-4">
                  {selectedTransaction.statusTransacao && (
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Status</p>
                      <span className="inline-block px-2.5 py-1 rounded-full text-xs bg-green-100 text-green-700">
                        {selectedTransaction.statusTransacao}
                      </span>
                    </div>
                  )}
                  {selectedTransaction.codigoAutorizacao && (
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Código de Autorização</p>
                      <p className="text-gray-900 font-mono">{selectedTransaction.codigoAutorizacao}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="sticky bottom-0 bg-white border-t border-[#E8EDF2] p-6 space-y-3">
              {selectedTransaction.parcela && (
                <button onClick={() => { setIsModalOpen(false); setIsAnteciparModalOpen(true); }}
                  className="w-full px-4 py-3 bg-[#428177] text-white rounded-lg hover:bg-[#356860] transition-colors flex items-center justify-center gap-2">
                  <Calculator className="w-5 h-5" />
                  <span>Antecipar Parcelas</span>
                </button>
              )}
              <button onClick={() => setIsModalOpen(false)}
                className="w-full px-4 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors">
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
