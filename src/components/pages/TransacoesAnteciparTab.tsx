import { useState, useEffect } from 'react';
import { SearchNormal1, Calendar as CalendarIcon } from 'iconsax-react';
import { AnteciparParcelasModal } from './AnteciparParcelasModal';
// CAMINHO MEMORIZADO: Conforme sua instrução direta
import { supabase } from '../../../lib/supabase';

type TransacoesAnteciparTabProps = {
  isCooperativaUser?: boolean;
  cooperativaId?: number | null;
  cooperativaNome?: string;
  isPAUser?: boolean;
  paId?: number | null;
  paNome?: string;
};

// Tipagem baseada no schema real e necessária para o Modal
type CompraParcelada = {
  id: string;
  cooperado: string;
  cpf: string;
  descricao: string;
  estabelecimento: string;
  dataCompra: string;
  totalParcelas: number;
  valorParcela: number;
  parcelas: Array<{
    numero: number;
    vencimento: string;
    valor: number;
    status: 'paga' | 'pendente';
  }>;
};

export function TransacoesAnteciparTab({
  isCooperativaUser = false,
  cooperativaId = null,
  cooperativaNome = "",
  isPAUser = false,
  paId = null,
  paNome = ""
}: TransacoesAnteciparTabProps) {
  const [cpfFiltro, setCpfFiltro] = useState('');
  const [loading, setLoading] = useState(false);
  const [comprasFiltradas, setComprasFiltradas] = useState<CompraParcelada[]>([]);
  const [showAnteciparModal, setShowAnteciparModal] = useState(false);
  const [compraSelecionada, setCompraSelecionada] = useState<CompraParcelada | null>(null);

  // Efeito para buscar compras quando o CPF for digitado (mínimo 11 caracteres para busca precisa)
  useEffect(() => {
    const cpfLimpo = cpfFiltro.replace(/\D/g, '');
    if (cpfLimpo.length >= 11) {
      fetchComprasParceladas(cpfLimpo);
    } else {
      setComprasFiltradas([]);
    }
  }, [cpfFiltro, cooperativaId, paId]);

  async function fetchComprasParceladas(cpf: string) {
    try {
      setLoading(true);

      // 1. Buscar o cooperado pelo CPF e validar hierarquia
      let cooperadoQuery = supabase
        .from('cooperados')
        .select('id, nome, cpf, cooperativa_id, pa_id')
        .eq('cpf', cpf)
        .single();

      const { data: cooperado, error: coopError } = await cooperadoQuery;

      if (coopError || !cooperado) {
        setComprasFiltradas([]);
        return;
      }

      // Validação de Hierarquia (Segurança)
      if (isPAUser && paId && cooperado.pa_id !== paId) {
        setComprasFiltradas([]);
        return;
      }
      if (isCooperativaUser && cooperativaId && cooperado.cooperativa_id !== cooperativaId) {
        setComprasFiltradas([]);
        return;
      }

      // 2. Buscar cartões do cooperado
      const { data: cartoes } = await supabase
        .from('cartoes')
        .select('id')
        .eq('cooperado_id', cooperado.id);

      if (!cartoes || cartoes.length === 0) {
        setComprasFiltradas([]);
        return;
      }

      const cartaoIds = cartoes.map(c => c.id);

      // 3. Buscar transações parceladas (tipo_pagamento contém 'parcelado')
      // Note: O schema de transações não tem a lista de parcelas, 
      // portanto simulamos a lógica de parcelas abertas baseada no valor e data 
      // ou em uma tabela de apoio se disponível.
      const { data: transacoes, error: transError } = await supabase
        .from('transacoes')
        .select('*')
        .in('cartao_id', cartaoIds)
        .ilike('tipo_pagamento', '%parcelado%')
        .eq('status', 'Aprovada')
        .order('data_hora', { ascending: false });

      if (transError || !transacoes) {
        setComprasFiltradas([]);
        return;
      }

      // 4. Mapear transações para o formato esperado pela UI/Modal
      const mapped: CompraParcelada[] = transacoes.map(t => {
        // Extraímos o número de parcelas do campo tipo_pagamento (ex: "Crédito Parcelado 10x")
        const match = t.tipo_pagamento?.match(/(\d+)x/);
        const totalParcelas = match ? parseInt(match[1]) : 1;
        const valorParcela = t.valor / totalParcelas;

        // Simulamos as parcelas (em um sistema real, haveria uma tabela 'transacoes_parcelas')
        const parcelas: CompraParcelada['parcelas'] = [];
        const dataBase = new Date(t.data_hora);

        for (let i = 1; i <= totalParcelas; i++) {
          const dataVencimento = new Date(dataBase);
          dataVencimento.setMonth(dataBase.getMonth() + i);
          
          // Lógica simplificada: se a data de vencimento for menor que hoje, está paga
          const isPaga = dataVencimento < new Date();

          parcelas.push({
            numero: i,
            vencimento: dataVencimento.toLocaleDateString('pt-BR'),
            valor: valorParcela,
            status: isPaga ? 'paga' : 'pendente'
          });
        }

        return {
          id: t.id,
          cooperado: cooperado.nome,
          cpf: cooperado.cpf,
          descricao: t.categoria || 'Compra Geral',
          estabelecimento: t.estabelecimento || 'Estabelecimento',
          dataCompra: new Date(t.data_hora).toLocaleDateString('pt-BR'),
          totalParcelas,
          valorParcela,
          parcelas
        };
      });

      // Filtramos apenas as que possuem parcelas pendentes (regra de negócio solicitada)
      setComprasFiltradas(mapped.filter(c => c.parcelas.some(p => p.status === 'pendente')));

    } catch (err) {
      console.error("Erro ao buscar antecipações:", err);
    } finally {
      setLoading(false);
    }
  }

  const handleAnteciparClick = (compra: CompraParcelada) => {
    setCompraSelecionada(compra);
    setShowAnteciparModal(true);
  };

  return (
    <div className="space-y-6 pt-[24px]">
      {/* Filtro por CPF */}
      <div className="bg-white rounded-lg border border-[#E8EDF2] shadow-sm p-6">
        <div className="max-w-md">
          <label htmlFor="cpfAntecipar" className="text-[#4A5565] text-sm font-parkinsans leading-4 mb-2 block font-bold">
            CPF do Cooperado
          </label>
          <div className="relative">
            <input
              type="text"
              id="cpfAntecipar"
              placeholder="Digite o CPF para buscar compras parceladas"
              value={cpfFiltro}
              onChange={(e) => setCpfFiltro(e.target.value)}
              className="w-full min-h-[40px] px-3 py-2 pr-10 rounded-[8px] outline outline-1 outline-[#D1D5DC] -outline-offset-1 text-sm font-raleway placeholder:text-black/50 placeholder:font-raleway focus:outline-2 focus:outline-[#428177]"
            />
            <SearchNormal1 className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-[#9CA3BF]" />
          </div>
          <p className="text-xs text-gray-500 mt-2 font-medium">
            Digite o CPF completo para visualizar as compras passíveis de antecipação
          </p>
        </div>
      </div>

      {/* Mensagem inicial */}
      {!cpfFiltro && (
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 text-center">
          <SearchNormal1 className="w-12 h-12 text-blue-400 mx-auto mb-3" />
          <h3 className="text-gray-900 mb-2 font-bold">Digite um CPF para começar</h3>
          <p className="text-gray-600 text-sm font-medium">
            Informe o CPF do cooperado para visualizar suas compras parceladas e antecipar parcelas com desconto.
          </p>
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="py-12 text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#428177] mx-auto"></div>
          <p className="text-gray-500 mt-4 font-bold">Buscando transações parceladas...</p>
        </div>
      )}

      {/* Mensagem sem resultados */}
      {cpfFiltro && !loading && comprasFiltradas.length === 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-6 text-center">
          <SearchNormal1 className="w-12 h-12 text-yellow-400 mx-auto mb-3" />
          <h3 className="text-gray-900 mb-2 font-bold">Nenhuma compra parcelada em aberto</h3>
          <p className="text-gray-600 text-sm font-medium">
            Não foram encontradas compras parceladas com parcelas pendentes para este cooperado.
          </p>
        </div>
      )}

      {/* Lista de Compras Parceladas */}
      {cpfFiltro && !loading && comprasFiltradas.length > 0 && (
        <>
          <div className="bg-[#428177]/10 border border-[#428177]/20 rounded-lg px-4 py-3">
            <p className="text-sm text-[#364153] font-medium">
              Encontrada(s) <span className="font-bold text-[#428177]">{comprasFiltradas.length}</span> compra(s) parcelada(s) com saldo em aberto
            </p>
          </div>

          <div className="space-y-4">
            {comprasFiltradas.map((compra) => {
              const parcelasPagas = compra.parcelas.filter(p => p.status === 'paga').length;
              const parcelasPendentes = compra.parcelas.filter(p => p.status === 'pendente').length;
              const valorTotalPendente = parcelasPendentes * compra.valorParcela;

              return (
                <div
                  key={compra.id}
                  className="bg-white rounded-lg border border-[#E8EDF2] shadow-sm hover:shadow-md transition-all"
                >
                  <div className="p-6">
                    {/* Header */}
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <h3 className="text-gray-900 font-parkinsans font-bold mb-1 uppercase tracking-tight">
                          {compra.descricao}
                        </h3>
                        <p className="text-sm text-gray-600 mb-2 font-bold">{compra.estabelecimento}</p>
                        <div className="flex items-center gap-4 text-xs text-gray-500 font-bold">
                          <span>CPF: {compra.cpf}</span>
                          <span>•</span>
                          <span>Compra em: {compra.dataCompra}</span>
                          <span>•</span>
                          <span>ID: {compra.id.substring(0, 8)}</span>
                        </div>
                      </div>
                    </div>

                    {/* Informações do Parcelamento */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4 p-4 bg-gray-50 rounded-lg border border-gray-100">
                      <div>
                        <p className="text-[10px] text-gray-500 mb-1 uppercase font-bold">Total Parcelas</p>
                        <p className="text-sm text-gray-900 font-parkinsans font-bold">
                          {compra.totalParcelas}x
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] text-gray-500 mb-1 uppercase font-bold">Valor Mensal</p>
                        <p className="text-sm text-gray-900 font-parkinsans font-bold">
                          R$ {compra.valorParcela.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] text-gray-500 mb-1 uppercase font-bold">Quitadas</p>
                        <p className="text-sm text-green-600 font-parkinsans font-bold">
                          {parcelasPagas}/{compra.totalParcelas}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] text-gray-500 mb-1 uppercase font-bold">Saldo Devedor</p>
                        <p className="text-sm text-orange-600 font-parkinsans font-bold">
                          R$ {valorTotalPendente.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                        </p>
                      </div>
                    </div>

                    {/* Barra de Progresso */}
                    <div className="mb-4">
                      <div className="flex items-center justify-between text-xs text-gray-600 mb-2 font-bold">
                        <span>Evolução do Pagamento</span>
                        <span>{Math.round((parcelasPagas / compra.totalParcelas) * 100)}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2 shadow-inner">
                        <div
                          className="bg-[#428177] h-2 rounded-full transition-all"
                          style={{ width: `${(parcelasPagas / compra.totalParcelas) * 100}%` }}
                        ></div>
                      </div>
                    </div>

                    {/* Botão de Ação */}
                    <button
                      onClick={() => handleAnteciparClick(compra)}
                      className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-[#428177] text-white rounded-xl hover:bg-[#357063] transition-all font-bold shadow-sm"
                    >
                      <CalendarIcon className="w-5 h-5" />
                      Antecipar {parcelasPendentes} Parcela{parcelasPendentes > 1 ? 's' : ''} Restante{parcelasPendentes > 1 ? 's' : ''}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* Modal de Antecipação */}
      {compraSelecionada && (
        <AnteciparParcelasModal
          show={showAnteciparModal}
          onClose={() => {
            setShowAnteciparModal(false);
            setCompraSelecionada(null);
          }}
          onSuccess={() => {
            // Recarregar dados após sucesso
            const cpfLimpo = cpfFiltro.replace(/\D/g, '');
            fetchComprasParceladas(cpfLimpo);
          }}
          compra={compraSelecionada}
        />
      )}
    </div>
  );
}