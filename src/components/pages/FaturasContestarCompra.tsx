import { useState } from 'react';
import { FileText, Search, Check, X, AlertTriangle } from 'lucide-react';
import { supabase } from '../../../lib/supabase';

type CooperadoEncontrado = {
  id: string;
  nome: string;
  cpf: string;
  conta: string;
  cooperativa: string;
  pa: string;
};

type Transacao = {
  id: string;
  data: string;
  estabelecimento: string;
  categoria: string;
  valor: string;
  valorNumerico: number;
  parcelas?: string;
  cartaoId: string;
};

const MOTIVOS: Record<string, string> = {
  nao_reconheco: 'Não reconheço a compra',
  valor_incorreto: 'Valor incorreto',
  duplicidade: 'Duplicidade de cobrança',
  cancelamento: 'Compra cancelada',
  produto_nao_recebido: 'Produto não recebido',
  fraude: 'Suspeita de fraude',
  outro: 'Outro',
};

type FaturasContestarCompraProps = {
  faturasBase?: any[]; // mantido para compatibilidade, não usado
};

export function FaturasContestarCompra({ faturasBase }: FaturasContestarCompraProps) {
  const [cpfSearch, setCpfSearch] = useState("");
  const [cooperado, setCooperado] = useState<CooperadoEncontrado | null>(null);
  const [transacoes, setTransacoes] = useState<Transacao[]>([]);
  const [transacaoSelecionada, setTransacaoSelecionada] = useState<Transacao | null>(null);
  const [motivoContestacao, setMotivoContestacao] = useState("");
  const [descricaoContestacao, setDescricaoContestacao] = useState("");
  const [buscando, setBuscando] = useState(false);

  const [showConfirmarModal, setShowConfirmarModal] = useState(false);
  const [showSucessoModal, setShowSucessoModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [protocolo, setProtocolo] = useState("");

  const handleBuscar = async (term: string) => {
    setCpfSearch(term);
    setTransacoes([]);
    setTransacaoSelecionada(null);
    setCooperado(null);

    if (term.length < 3) return;

    setBuscando(true);
    try {
      const cpfLimpo = term.replace(/\D/g, '');
      const isNumeric = cpfLimpo.length >= 3;

      let query = supabase
        .from('cooperados')
        .select(`
          id, nome, cpf, conta,
          cooperativas(nome),
          pas(nome)
        `)
        .limit(1);

      if (isNumeric && cpfLimpo.length >= 6) {
        query = query.ilike('cpf', `%${cpfLimpo}%`);
      } else {
        query = query.ilike('nome', `%${term}%`);
      }

      const { data, error } = await query.single();
      if (error || !data) { setBuscando(false); return; }

      const found: CooperadoEncontrado = {
        id: data.id,
        nome: data.nome,
        cpf: data.cpf,
        conta: data.conta ?? '—',
        cooperativa: (data as any).cooperativas?.nome ?? '—',
        pa: (data as any).pas?.nome ?? '—',
      };
      setCooperado(found);

      // Busca cartões do cooperado
      const { data: cartoes } = await supabase
        .from('cartoes')
        .select('id')
        .eq('cooperado_id', data.id);

      if (!cartoes?.length) { setBuscando(false); return; }

      const cartaoIds = cartoes.map(c => c.id);

      // Busca transações recentes aprovadas que ainda não foram contestadas
      const { data: trans } = await supabase
        .from('transacoes')
        .select('id, data_hora, estabelecimento, categoria, valor, tipo_pagamento, cartao_id, cartoes(bandeira)')
        .in('cartao_id', cartaoIds)
        .eq('status', 'aprovada')
        .order('data_hora', { ascending: false })
        .limit(20);

      setTransacoes((trans || []).map((t: any) => ({
        id: t.id,
        data: t.data_hora,
        estabelecimento: t.estabelecimento ?? t.categoria ?? '—',
        categoria: t.categoria ?? '—',
        valor: `R$ ${Number(t.valor).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`,
        valorNumerico: Number(t.valor),
        parcelas: t.tipo_pagamento ?? '1x',
        cartaoId: t.cartao_id,
      })));
    } catch (err: any) {
      console.error('Erro busca cooperado:', err.message);
    } finally {
      setBuscando(false);
    }
  };

  const handleConfirmar = () => {
    if (!transacaoSelecionada || !motivoContestacao || !descricaoContestacao) {
      alert('Preencha todos os campos');
      return;
    }
    setShowConfirmarModal(true);
  };

  const confirmarContestacao = async () => {
    if (!cooperado || !transacaoSelecionada) return;
    setSaving(true);
    try {
      const { data, error } = await supabase
        .from('contestações')
        .insert([{
          transacao_id: transacaoSelecionada.id,
          cooperado_id: cooperado.id,
          motivo: motivoContestacao,
          descricao: descricaoContestacao,
          status: 'Em análise',
          data_abertura: new Date().toISOString(),
        }])
        .select('id, protocolo')
        .single();

      if (error) throw error;

      // Protocolo = campo dedicado ou primeiros 8 chars do UUID
      const prot = (data as any)?.protocolo ?? data?.id?.replace(/-/g, '').substring(0, 8).toUpperCase() ?? '—';
      setProtocolo(prot);

      setShowConfirmarModal(false);
      setShowSucessoModal(true);
    } catch (err: any) {
      alert('Erro ao registrar contestação: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  const fecharSucesso = () => {
    setShowSucessoModal(false);
    setCpfSearch("");
    setCooperado(null);
    setTransacoes([]);
    setTransacaoSelecionada(null);
    setMotivoContestacao("");
    setDescricaoContestacao("");
    setProtocolo("");
  };

  const fmtCPF = (cpf: string) => cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');

  return (
    <>
      <div className="flex items-center justify-center py-12">
        <div className="bg-white rounded-2xl border border-[#E8EDF2] p-8 w-full max-w-3xl">
          <div className="flex items-center gap-3 mb-6">
            <div className="bg-gray-100 p-3 rounded-lg">
              <AlertTriangle className="w-6 h-6 text-[#428177]" />
            </div>
            <h2 className="text-gray-900">Contestar Compra</h2>
          </div>

          {/* Busca */}
          <div className="flex flex-col gap-1.5 mb-6">
            <label className="text-[#4A5565] text-sm font-parkinsans">CPF ou Nome do Cooperado</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Digite o CPF ou nome do cooperado..."
                value={cpfSearch}
                onChange={e => handleBuscar(e.target.value)}
                className="w-full min-h-[40px] pl-10 pr-4 py-2 rounded-[8px] outline outline-1 outline-[#D1D5DC] text-sm font-raleway focus:outline-2 focus:outline-[#428177]"
              />
              {buscando && (
                <div className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 border-2 border-[#428177] border-t-transparent rounded-full animate-spin" />
              )}
            </div>
          </div>

          {/* Dados do Cooperado */}
          <div className="bg-gray-50 rounded-xl p-6 mb-6">
            <h3 className="text-gray-900 mb-4 uppercase tracking-wide text-sm">Dados do Cooperado</h3>
            {cooperado ? (
              <div className="space-y-4">
                <div className="grid grid-cols-1 gap-3 pb-4 border-b border-gray-200">
                  <div>
                    <p className="text-gray-500 text-sm mb-1">Nome do Cooperado:</p>
                    <p className="text-gray-900 font-medium">{cooperado.nome}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-gray-500 text-sm mb-1">CPF:</p>
                      <p className="text-gray-900">{fmtCPF(cooperado.cpf)}</p>
                    </div>
                    <div>
                      <p className="text-gray-500 text-sm mb-1">Conta:</p>
                      <p className="text-gray-900">{cooperado.conta}</p>
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4 pt-2">
                  <div>
                    <p className="text-gray-500 text-sm mb-1">Cooperativa:</p>
                    <p className="text-gray-900 font-medium">{cooperado.cooperativa}</p>
                  </div>
                  <div>
                    <p className="text-gray-500 text-sm mb-1">PA:</p>
                    <p className="text-gray-900 font-medium">{cooperado.pa}</p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-4">
                <p className="text-gray-400 text-sm">Digite o CPF ou nome para visualizar os dados do cooperado</p>
              </div>
            )}
          </div>

          {/* Transações */}
          {transacoes.length > 0 && (
            <div className="bg-gray-50 rounded-xl p-6 mb-6">
              <h3 className="text-gray-900 mb-4 uppercase tracking-wide text-sm">Selecione a Transação para Contestar</h3>
              <div className="space-y-3 max-h-72 overflow-y-auto">
                {transacoes.map(t => (
                  <div key={t.id} onClick={() => setTransacaoSelecionada(t)}
                    className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                      transacaoSelecionada?.id === t.id
                        ? 'border-[#428177] bg-[#428177]/10'
                        : 'border-gray-200 bg-white hover:border-[#428177]/50'
                    }`}>
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <p className="text-gray-900 font-medium">{t.estabelecimento}</p>
                        <p className="text-xs text-gray-500">{t.categoria}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-gray-900 font-parkinsans">{t.valor}</p>
                        <p className="text-xs text-gray-500">{t.parcelas}</p>
                      </div>
                    </div>
                    <p className="text-xs text-gray-600">
                      Data: {new Date(t.data).toLocaleDateString('pt-BR')}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Motivo e Descrição */}
          {transacaoSelecionada && (
            <>
              <div className="mb-6">
                <label className="block text-gray-700 text-sm mb-3">Motivo da Contestação</label>
                <select value={motivoContestacao} onChange={e => setMotivoContestacao(e.target.value)}
                  className={`w-full appearance-none min-h-[40px] px-3 py-2 pr-10 rounded-[8px] text-sm font-raleway bg-white ${
                    motivoContestacao
                      ? 'outline outline-2 outline-[#428177] text-[#428177] font-medium'
                      : 'outline outline-1 outline-[#D1D5DC] focus:outline-2 focus:outline-[#428177]'
                  }`}>
                  <option value="">Selecione o motivo</option>
                  {Object.entries(MOTIVOS).map(([value, label]) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </select>
              </div>

              <div className="mb-6">
                <label className="block text-gray-700 text-sm mb-3">Descrição da Contestação</label>
                <textarea value={descricaoContestacao} onChange={e => setDescricaoContestacao(e.target.value)}
                  rows={4}
                  className="w-full min-h-[100px] px-3 py-2 rounded-[8px] outline outline-1 outline-[#D1D5DC] text-sm font-raleway focus:outline-2 focus:outline-[#428177]"
                  placeholder="Descreva o motivo da contestação com o máximo de detalhes possível..." />
              </div>

              <button onClick={handleConfirmar}
                className="w-full bg-[#428177] text-white py-3 rounded-xl hover:bg-[#356860] transition-colors">
                Confirmar Contestação
              </button>
            </>
          )}
        </div>
      </div>

      {/* Modal Confirmação */}
      {showConfirmarModal && cooperado && transacaoSelecionada && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-8 max-w-md w-full mx-4">
            <h3 className="text-gray-900 mb-6">Confirmar Contestação</h3>
            <div className="space-y-4 mb-6">
              <div className="bg-gray-50 rounded-xl p-4">
                <p className="text-gray-600 text-sm mb-2">Cooperado</p>
                <p className="text-gray-900 font-medium">{cooperado.nome}</p>
                <p className="text-gray-500 text-xs">CPF: {fmtCPF(cooperado.cpf)}</p>
                <p className="text-gray-500 text-xs">Conta: {cooperado.conta}</p>
              </div>
              <div className="bg-orange-50 rounded-xl p-4">
                <p className="text-orange-600 text-sm mb-2">Transação Contestada</p>
                <p className="text-gray-900 font-medium">{transacaoSelecionada.estabelecimento}</p>
                <p className="text-gray-600 text-sm">{transacaoSelecionada.valor} — {transacaoSelecionada.parcelas}</p>
                <p className="text-gray-500 text-xs">Data: {new Date(transacaoSelecionada.data).toLocaleDateString('pt-BR')}</p>
              </div>
              <div className="bg-red-50 rounded-xl p-4">
                <p className="text-red-600 text-sm mb-2">Motivo</p>
                <p className="text-gray-900">{MOTIVOS[motivoContestacao] ?? motivoContestacao}</p>
              </div>
            </div>
            <p className="text-gray-600 text-sm mb-6 text-center">Deseja confirmar a contestação desta compra?</p>
            <div className="flex gap-3">
              <button onClick={confirmarContestacao} disabled={saving}
                className="flex-1 bg-[#428177] text-white py-3 rounded-xl hover:bg-[#357063] transition-colors disabled:opacity-50">
                {saving ? 'Registrando…' : 'Confirmar'}
              </button>
              <button onClick={() => setShowConfirmarModal(false)} disabled={saving}
                className="flex-1 bg-gray-100 text-gray-700 py-3 rounded-xl hover:bg-gray-200 transition-colors disabled:opacity-50">
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Sucesso */}
      {showSucessoModal && cooperado && transacaoSelecionada && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-8 max-w-md w-full mx-4 flex flex-col items-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
              <Check className="w-8 h-8 text-green-600" />
            </div>
            <h3 className="text-gray-900 mb-2 text-center">Contestação Registrada com Sucesso!</h3>
            <p className="text-gray-600 text-sm text-center mb-6">
              Sua contestação foi registrada e será analisada em até 7 dias úteis.
            </p>
            <div className="w-full space-y-3 mb-6">
              <div className="bg-gray-50 rounded-xl p-3">
                <p className="text-gray-600 text-xs mb-1">Cooperado</p>
                <p className="text-gray-900 text-sm font-medium">{cooperado.nome}</p>
              </div>
              <div className="bg-gray-50 rounded-xl p-3">
                <p className="text-gray-600 text-xs mb-1">Transação Contestada</p>
                <p className="text-gray-900 text-sm font-medium">{transacaoSelecionada.estabelecimento}</p>
                <p className="text-gray-600 text-xs">{transacaoSelecionada.valor}</p>
              </div>
              <div className="bg-blue-50 rounded-xl p-3">
                <p className="text-blue-600 text-xs mb-1">Protocolo</p>
                <p className="text-gray-900 text-sm font-parkinsans font-mono">#{protocolo}</p>
              </div>
            </div>
            <button onClick={fecharSucesso}
              className="w-full bg-[#428177] text-white py-3 rounded-xl hover:bg-[#357063] transition-colors">
              Fechar
            </button>
          </div>
        </div>
      )}
    </>
  );
}
