import { ArrowLeft, DocumentText, Card as CardIcon, Wallet, CloseCircle, Edit, Trash, Warning2 } from 'iconsax-react';
import { useState, useEffect } from 'react';
import { supabase } from '../../../lib/supabase';
import { BlockProductsModal } from '../BlockProductsModal';

type DetalhesCooperadoProps = {
  cooperadoId: string; // UUID
  onBack: () => void;
  onViewFaturas?: (userId: string, cpf?: string) => void;
};

type Cooperado = {
  id: string;
  nome: string;
  email: string;
  cpf: string;
  telefone: string;
  dataNascimento: string;
  endereco: string;
  cidade: string;
  estado: string;
  cep: string;
  cooperativa: string;
  pa: string;
  tipo: string;
  funcao: string;
  dataCadastro: string;
  status: string;
};

type Cartao = {
  id: string;
  numero: string;
  tipo: string;
  bandeira: string;
  status: string;
  limite: number;
  disponivel: number;
};

type FaturaAtrasada = {
  id: string;
  vencimento: string;
  valor: number;
  diasAtraso: number;
};

type Transacao = {
  id: string;
  data: string;
  descricao: string;
  tipo: string;
  valor: number;
};

const fmtBRL = (v: number) => v.toLocaleString('pt-BR', { minimumFractionDigits: 2 });
const fmtCPF = (cpf: string) => cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');

export function DetalhesCooperado({ cooperadoId, onBack, onViewFaturas }: DetalhesCooperadoProps) {
  const [cooperado, setCooperado] = useState<Cooperado | null>(null);
  const [cartoes, setCartoes] = useState<Cartao[]>([]);
  const [faturasAtrasadas, setFaturasAtrasadas] = useState<FaturaAtrasada[]>([]);
  const [transacoes, setTransacoes] = useState<Transacao[]>([]);
  const [resumo, setResumo] = useState({ faturasAbertas: 0, valorEmAberto: 0, limiteTotal: 0, limiteDisponivel: 0 });
  const [loading, setLoading] = useState(true);

  const [showFaturasAtrasadasModal, setShowFaturasAtrasadasModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isBlockModalOpen, setIsBlockModalOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => { if (cooperadoId) fetchAll(); }, [cooperadoId]);

  const fetchAll = async () => {
    setLoading(true);
    try {
      await Promise.all([
        fetchCooperado(),
        fetchCartoes(),
      ]);
    } finally {
      setLoading(false);
    }
  };

  const fetchCooperado = async () => {
    const { data, error } = await supabase
      .from('cooperados')
      .select(`
        id, nome, email, cpf, telefone, data_nascimento,
        endereco, cidade, estado, cep, tipo, funcao,
        status, data_cadastro,
        cooperativas(nome),
        pas(nome)
      `)
      .eq('id', cooperadoId)
      .single();

    if (error) { console.error('Erro cooperado:', error.message); return; }

    setCooperado({
      id: data.id,
      nome: data.nome,
      email: data.email ?? '',
      cpf: data.cpf,
      telefone: data.telefone ?? '',
      dataNascimento: data.data_nascimento ? new Date(data.data_nascimento + 'T00:00:00').toLocaleDateString('pt-BR') : '—',
      endereco: data.endereco ?? '',
      cidade: data.cidade ?? '',
      estado: data.estado ?? '',
      cep: data.cep ?? '',
      cooperativa: (data as any).cooperativas?.nome ?? '—',
      pa: (data as any).pas?.nome ?? '—',
      tipo: data.tipo ?? '—',
      funcao: data.funcao ?? '—',
      dataCadastro: data.data_cadastro ? new Date(data.data_cadastro + 'T00:00:00').toLocaleDateString('pt-BR') : '—',
      status: data.status ?? 'ativo',
    });
  };

  const fetchCartoes = async () => {
    const { data, error } = await supabase
      .from('cartoes')
      .select('id, numero_mascarado, tipo, bandeira, status, bloqueado, limite_total, limite_disponivel')
      .eq('cooperado_id', cooperadoId);

    if (error) { console.error('Erro cartões:', error.message); return; }

    const mapped: Cartao[] = (data || []).map(c => ({
      id: c.id,
      numero: c.numero_mascarado,
      tipo: c.tipo ?? '—',
      bandeira: c.bandeira ?? '—',
      status: c.bloqueado ? 'Bloqueado' : (c.status ?? 'ativo'),
      limite: Number(c.limite_total ?? 0),
      disponivel: Number(c.limite_disponivel ?? 0),
    }));
    setCartoes(mapped);

    // Resumo financeiro a partir dos cartões
    const limiteTotal = mapped.reduce((s, c) => s + c.limite, 0);
    const limiteDisponivel = mapped.reduce((s, c) => s + c.disponivel, 0);

    // Busca faturas
    const cartaoIds = mapped.map(c => c.id);
    if (cartaoIds.length > 0) {
      const { data: faturas } = await supabase
        .from('faturas')
        .select('id, data_vencimento, valor_total, valor_pago, status, dias_atraso')
        .in('cartao_id', cartaoIds);

      const abertas = (faturas || []).filter(f => f.status !== 'paga');
      const vencidas = abertas.filter(f => f.status === 'vencida' && (f.dias_atraso ?? 0) > 0);
      const valorEmAberto = abertas.reduce((s, f) => s + (Number(f.valor_total) - Number(f.valor_pago ?? 0)), 0);

      setResumo({ faturasAbertas: abertas.length, valorEmAberto, limiteTotal, limiteDisponivel });
      setFaturasAtrasadas(vencidas.map(f => ({
        id: f.id,
        vencimento: new Date(f.data_vencimento + 'T00:00:00').toLocaleDateString('pt-BR'),
        valor: Number(f.valor_total) - Number(f.valor_pago ?? 0),
        diasAtraso: f.dias_atraso ?? 0,
      })));

      // Transações recentes
      const { data: trans } = await supabase
        .from('transacoes')
        .select('id, data_hora, estabelecimento, categoria, valor, status')
        .in('cartao_id', cartaoIds)
        .order('data_hora', { ascending: false })
        .limit(10);

      setTransacoes((trans || []).map(t => ({
        id: t.id,
        data: new Date(t.data_hora).toLocaleDateString('pt-BR'),
        descricao: t.estabelecimento ?? t.categoria ?? '—',
        tipo: t.status === 'estornada' ? 'Crédito' : 'Débito',
        valor: t.status === 'estornada' ? Number(t.valor) : -Number(t.valor),
      })));
    } else {
      setResumo({ faturasAbertas: 0, valorEmAberto: 0, limiteTotal, limiteDisponivel });
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      const { error } = await supabase.from('cooperados').delete().eq('id', cooperadoId);
      if (error) throw error;
      setShowDeleteModal(false);
      onBack();
    } catch (err: any) {
      alert('Erro ao excluir: ' + err.message);
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-8 h-8 border-4 border-[#428177] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!cooperado) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
        <p className="text-gray-500">Cooperado não encontrado.</p>
        <button onClick={onBack} className="px-4 py-2 bg-[#428177] text-white rounded-lg">Voltar</button>
      </div>
    );
  }

  const hasOverdue = faturasAtrasadas.length > 0;
  const valorTotalAtrasado = faturasAtrasadas.reduce((s, f) => s + f.valor, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={onBack}
            className="inline-flex items-center justify-center w-10 h-10 rounded-lg hover:bg-gray-100 transition-colors">
            <ArrowLeft className="w-5 h-5 text-gray-600" />
          </button>
          <div>
            <h2 className="text-gray-900 font-parkinsans font-bold">Detalhes do Cooperado</h2>
            <p className="text-sm text-gray-500 font-raleway mt-1">Visualize e gerencie as informações do cooperado</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => alert('Funcionalidade de edição em breve')}
            className="flex items-center gap-2 px-4 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm font-raleway">
            <Edit className="w-4 h-4" />Editar
          </button>
          <button onClick={() => setShowDeleteModal(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm font-raleway">
            <Trash className="w-4 h-4" />Excluir
          </button>
        </div>
      </div>

      {/* Alerta faturas atrasadas */}
      {hasOverdue && (
        <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 flex items-start gap-3">
          <div className="w-5 h-5 bg-red-500 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
            <span className="text-white text-xs font-bold">!</span>
          </div>
          <p className="text-sm text-red-800 font-medium">
            Este cooperado possui {faturasAtrasadas.length} fatura(s) em atraso no valor total de R$ {fmtBRL(valorTotalAtrasado)}
          </p>
        </div>
      )}

      {/* Cards de informações */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Dados Pessoais */}
        <div className="bg-white rounded-lg border border-[#E8EDF2] p-6 shadow-sm">
          <h3 className="font-parkinsans font-bold text-gray-900 mb-4">Dados Pessoais</h3>
          <div className="space-y-3">
            <div>
              <label className="text-xs text-gray-500 uppercase tracking-wide">Nome Completo</label>
              <p className="text-gray-900 mt-1">{cooperado.nome}</p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs text-gray-500 uppercase tracking-wide">CPF</label>
                <p className="text-gray-900 font-mono text-sm mt-1">{fmtCPF(cooperado.cpf)}</p>
              </div>
              <div>
                <label className="text-xs text-gray-500 uppercase tracking-wide">Data de Nascimento</label>
                <p className="text-gray-900 text-sm mt-1">{cooperado.dataNascimento}</p>
              </div>
            </div>
            <div>
              <label className="text-xs text-gray-500 uppercase tracking-wide">Email</label>
              <p className="text-gray-900 mt-1">{cooperado.email || '—'}</p>
            </div>
            <div>
              <label className="text-xs text-gray-500 uppercase tracking-wide">Telefone</label>
              <p className="text-gray-900 mt-1">{cooperado.telefone || '—'}</p>
            </div>
          </div>
        </div>

        {/* Endereço */}
        <div className="bg-white rounded-lg border border-[#E8EDF2] p-6 shadow-sm">
          <h3 className="font-parkinsans font-bold text-gray-900 mb-4">Endereço</h3>
          <div className="space-y-3">
            <div>
              <label className="text-xs text-gray-500 uppercase tracking-wide">Logradouro</label>
              <p className="text-gray-900 mt-1">{cooperado.endereco || '—'}</p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs text-gray-500 uppercase tracking-wide">Cidade</label>
                <p className="text-gray-900 mt-1">{cooperado.cidade || '—'}</p>
              </div>
              <div>
                <label className="text-xs text-gray-500 uppercase tracking-wide">Estado</label>
                <p className="text-gray-900 mt-1">{cooperado.estado || '—'}</p>
              </div>
            </div>
            <div>
              <label className="text-xs text-gray-500 uppercase tracking-wide">CEP</label>
              <p className="text-gray-900 mt-1">{cooperado.cep || '—'}</p>
            </div>
          </div>
        </div>

        {/* Informações da Cooperativa */}
        <div className="bg-white rounded-lg border border-[#E8EDF2] p-6 shadow-sm">
          <h3 className="font-parkinsans font-bold text-gray-900 mb-4">Informações da Cooperativa</h3>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs text-gray-500 uppercase tracking-wide">Cooperativa</label>
                <p className="text-gray-900 mt-1">{cooperado.cooperativa}</p>
              </div>
              <div>
                <label className="text-xs text-gray-500 uppercase tracking-wide">PA</label>
                <p className="text-gray-900 mt-1">{cooperado.pa}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs text-gray-500 uppercase tracking-wide">Tipo</label>
                <p className="mt-1">
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-gray-100 text-gray-700">{cooperado.tipo}</span>
                </p>
              </div>
              <div>
                <label className="text-xs text-gray-500 uppercase tracking-wide">Função</label>
                <p className="mt-1">
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-green-100 text-green-700">{cooperado.funcao}</span>
                </p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs text-gray-500 uppercase tracking-wide">Data de Cadastro</label>
                <p className="text-gray-900 text-sm mt-1">{cooperado.dataCadastro}</p>
              </div>
              <div>
                <label className="text-xs text-gray-500 uppercase tracking-wide">Status</label>
                <p className="mt-1">
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-green-100 text-green-700">{cooperado.status}</span>
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Resumo Financeiro */}
        <div className="bg-white rounded-lg border border-[#E8EDF2] p-6 shadow-sm">
          <h3 className="font-parkinsans font-bold text-gray-900 mb-4">Resumo Financeiro</h3>
          <div className="space-y-4">
            {[
              { label: 'Faturas em Aberto', value: resumo.faturasAbertas, format: false },
              { label: 'Valor em Aberto', value: resumo.valorEmAberto, format: true },
              { label: 'Limite Total', value: resumo.limiteTotal, format: true },
              { label: 'Limite Disponível', value: resumo.limiteDisponivel, format: true, green: true },
            ].map((item, i, arr) => (
              <div key={item.label} className={`flex items-center justify-between ${i < arr.length - 1 ? 'pb-3 border-b border-gray-100' : ''}`}>
                <span className="text-sm text-gray-600">{item.label}</span>
                <span className={`font-parkinsans font-bold ${(item as any).green ? 'text-[#428177]' : 'text-gray-900'}`}>
                  {item.format ? `R$ ${fmtBRL(item.value as number)}` : item.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Ações */}
      <div className="bg-white rounded-lg border border-[#E8EDF2] p-6 shadow-sm">
        <h3 className="font-parkinsans font-bold text-gray-900 mb-4">Ações Disponíveis</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <button onClick={() => onViewFaturas?.(cooperado.id, cooperado.cpf)}
            className="flex items-center gap-3 px-5 py-4 bg-[#428177] text-white rounded-lg hover:bg-[#356860] transition-colors">
            <DocumentText className="w-6 h-6" />
            <div className="text-left"><div className="font-parkinsans font-bold">Fatura</div><div className="text-xs opacity-90">Ver todas faturas</div></div>
          </button>
          <button onClick={() => hasOverdue ? setShowFaturasAtrasadasModal(true) : onViewFaturas?.(cooperado.id, cooperado.cpf)}
            className="flex items-center gap-3 px-5 py-4 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors">
            <DocumentText className="w-6 h-6" />
            <div className="text-left"><div className="font-parkinsans font-bold">Faturas Atrasadas</div><div className="text-xs text-gray-500">{faturasAtrasadas.length} em atraso</div></div>
          </button>
          <button className="flex items-center gap-3 px-5 py-4 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors">
            <CardIcon className="w-6 h-6" />
            <div className="text-left"><div className="font-parkinsans font-bold">Cartões</div><div className="text-xs text-gray-500">{cartoes.filter(c => c.status !== 'Bloqueado').length} ativos</div></div>
          </button>
          <button className="flex items-center gap-3 px-5 py-4 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors">
            <Wallet className="w-6 h-6" />
            <div className="text-left"><div className="font-parkinsans font-bold">Histórico</div><div className="text-xs text-gray-500">Ver transações</div></div>
          </button>
          <button onClick={() => setIsBlockModalOpen(true)}
            className="flex items-center gap-3 px-5 py-4 border-2 border-red-600 text-red-600 rounded-lg hover:bg-red-50 transition-colors">
            <Warning2 className="w-6 h-6" />
            <div className="text-left"><div className="font-parkinsans font-bold">Bloqueios</div><div className="text-xs">Bloquear produtos</div></div>
          </button>
        </div>
      </div>

      {/* Tabela Cartões */}
      <div className="bg-white rounded-lg border border-[#E8EDF2] shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="font-parkinsans font-bold text-gray-900">Cartões do Cooperado</h3>
        </div>
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50">
              {['Número','Tipo','Bandeira','Status','Limite','Disponível'].map(h => (
                <th key={h} className="px-6 py-4 text-left text-xs text-gray-600 uppercase tracking-wide">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {cartoes.map((c, i) => (
              <tr key={c.id} className={`border-b border-gray-100 hover:bg-gray-50 transition-colors ${i === cartoes.length-1 ? 'border-b-0' : ''}`}>
                <td className="px-6 py-4"><span className="text-gray-900 font-mono text-sm">{c.numero}</span></td>
                <td className="px-6 py-4"><span className="text-gray-900">{c.tipo}</span></td>
                <td className="px-6 py-4"><span className="text-gray-900">{c.bandeira}</span></td>
                <td className="px-6 py-4">
                  <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm ${c.status === 'Bloqueado' ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>{c.status}</span>
                </td>
                <td className="px-6 py-4"><span className="text-gray-900 font-parkinsans font-bold">R$ {fmtBRL(c.limite)}</span></td>
                <td className="px-6 py-4"><span className="text-[#428177] font-parkinsans font-bold">R$ {fmtBRL(c.disponivel)}</span></td>
              </tr>
            ))}
            {cartoes.length === 0 && (
              <tr><td colSpan={6} className="px-6 py-8 text-center text-gray-500">Nenhum cartão encontrado.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Tabela Transações */}
      <div className="bg-white rounded-lg border border-[#E8EDF2] shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="font-parkinsans font-bold text-gray-900">Últimas Transações</h3>
        </div>
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50">
              {['Data','Descrição','Tipo','Valor'].map((h, i) => (
                <th key={h} className={`px-6 py-4 text-xs text-gray-600 uppercase tracking-wide ${i === 3 ? 'text-right' : 'text-left'}`}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {transacoes.map((t, i) => (
              <tr key={t.id} className={`border-b border-gray-100 hover:bg-gray-50 transition-colors ${i === transacoes.length-1 ? 'border-b-0' : ''}`}>
                <td className="px-6 py-4"><span className="text-gray-900 text-sm">{t.data}</span></td>
                <td className="px-6 py-4"><span className="text-gray-900">{t.descricao}</span></td>
                <td className="px-6 py-4">
                  <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm ${t.tipo === 'Crédito' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>{t.tipo}</span>
                </td>
                <td className="px-6 py-4 text-right">
                  <span className={`font-parkinsans font-bold ${t.valor > 0 ? 'text-green-600' : 'text-gray-900'}`}>
                    {t.valor > 0 ? '+' : ''}R$ {fmtBRL(Math.abs(t.valor))}
                  </span>
                </td>
              </tr>
            ))}
            {transacoes.length === 0 && (
              <tr><td colSpan={4} className="px-6 py-8 text-center text-gray-500">Nenhuma transação encontrada.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Modal Faturas Atrasadas */}
      {showFaturasAtrasadasModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full shadow-xl">
            <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
              <div>
                <h3 className="text-gray-900 font-parkinsans font-bold">Faturas em Atraso</h3>
                <p className="text-sm text-gray-600 mt-1">{cooperado.nome} — {fmtCPF(cooperado.cpf)}</p>
              </div>
              <button onClick={() => setShowFaturasAtrasadasModal(false)} className="text-gray-400 hover:text-gray-600">
                <CloseCircle className="w-6 h-6" />
              </button>
            </div>
            <div className="px-6 py-6 space-y-6">
              <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 flex items-start gap-3">
                <div className="w-5 h-5 bg-red-500 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-white text-xs font-bold">!</span>
                </div>
                <div>
                  <p className="text-sm text-red-800 font-medium">{faturasAtrasadas.length} fatura(s) em atraso</p>
                  <p className="text-xs text-red-700 mt-1">É possível gerar um boleto único consolidado para facilitar o pagamento.</p>
                </div>
              </div>
              <div className="space-y-3">
                <h4 className="text-sm font-parkinsans font-bold text-gray-700 uppercase tracking-wide">Faturas Vencidas</h4>
                {faturasAtrasadas.map(f => (
                  <div key={f.id} className="bg-gray-50 border border-gray-200 rounded-lg px-4 py-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="flex items-center gap-3">
                          <span className="text-sm font-bold text-gray-900">{f.id.slice(0,8)}…</span>
                          <span className="px-2 py-0.5 bg-red-100 text-red-700 text-xs rounded-full">{f.diasAtraso} dias de atraso</span>
                        </div>
                        <p className="text-xs text-gray-600 mt-1">Vencimento: {f.vencimento}</p>
                      </div>
                      <p className="text-gray-900 font-parkinsans font-bold">R$ {fmtBRL(f.valor)}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="bg-[#428177]/10 border border-[#428177]/30 rounded-lg px-4 py-4 flex items-center justify-between">
                <span className="text-gray-700 font-parkinsans font-bold">Valor Total em Atraso</span>
                <span className="text-[#428177] font-parkinsans font-extrabold text-xl">R$ {fmtBRL(valorTotalAtrasado)}</span>
              </div>
            </div>
            <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between gap-3">
              <button onClick={() => { setShowFaturasAtrasadasModal(false); onViewFaturas?.(cooperado.id, cooperado.cpf); }}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 text-sm">
                Ver Todas as Faturas
              </button>
              <button onClick={() => { alert('Gerando boleto único...'); setShowFaturasAtrasadasModal(false); }}
                className="flex items-center gap-2 px-6 py-2.5 bg-[#428177] text-white rounded-lg hover:bg-[#356860] font-parkinsans font-bold">
                <DocumentText className="w-5 h-5" />Gerar Boleto Único
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Excluir */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full shadow-xl">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-gray-900 font-parkinsans font-bold">Confirmar Exclusão</h3>
            </div>
            <div className="px-6 py-6">
              <p className="text-gray-700">Tem certeza que deseja excluir o cooperado <strong>{cooperado.nome}</strong>?</p>
              <p className="text-sm text-red-600 mt-2">Esta ação não pode ser desfeita.</p>
            </div>
            <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-end gap-3">
              <button onClick={() => setShowDeleteModal(false)} disabled={deleting}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 text-sm disabled:opacity-50">
                Cancelar
              </button>
              <button onClick={handleDelete} disabled={deleting}
                className="px-6 py-2.5 bg-red-600 text-white rounded-lg hover:bg-red-700 font-parkinsans font-bold disabled:opacity-50">
                {deleting ? 'Excluindo…' : 'Excluir Cooperado'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Bloqueio */}
      {isBlockModalOpen && (
        <BlockProductsModal
          isOpen={isBlockModalOpen}
          onClose={() => setIsBlockModalOpen(false)}
          userId={cooperado.id}
          userName={cooperado.nome}
          produtos={cartoes.map(c => ({ tipo: 'Cartão', numero: c.numero, funcao: c.tipo, status: c.status }))}
          onBlockConfirm={(selectedProducts, reason) => {
            alert(`Bloqueando: ${selectedProducts.join(', ')}\nMotivo: ${reason}`);
            setIsBlockModalOpen(false);
          }}
        />
      )}
    </div>
  );
}
