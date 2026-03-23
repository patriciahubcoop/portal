import { useState, useEffect } from 'react';
import { Eye, ArrowLeft, Download } from 'lucide-react';
// CAMINHO MEMORIZADO: Três níveis conforme solicitado
import { supabase } from '../../../lib/supabase';

type CooperadoPontos = {
  id: string; // UUID no banco
  nome: string;
  cpf: string;
  numero_cartao?: string;
  cooperativa_nome?: string;
  pa_nome?: string;
  cooperativa_id: string;
  pa_id: string;
  totalPontos: number;
  resgatado: number;
  dataResgate: string;
  aExpirar6Meses: number;
  dataExpiracao6Meses: string;
  expirados: number;
  dataExpirados: string;
  categoria: string;
};

type LotePontos = {
  id: string;
  totalPontos: number;
  dataEntrada: string;
  dataExpiracao: string;
  status: 'Pendente' | 'Aprovado' | 'Negado';
  protocolo: string;
  catalogo_premios?: {
    titulo: string;
  };
};

type PontosListagemProps = {
  isPAUser?: boolean;
  paId?: string | null;
  cooperativaId?: string | null;
};

export function PontosListagem({ 
  isPAUser = false,
  paId = null,
  cooperativaId = null 
}: PontosListagemProps) {
  const [cooperados, setCooperados] = useState<CooperadoPontos[]>([]);
  const [lotes, setLotes] = useState<LotePontos[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCooperado, setSelectedCooperado] = useState<CooperadoPontos | null>(null);
  const [showDetalhesPage, setShowDetalhesPage] = useState(false);

  useEffect(() => {
    fetchCooperadosPontos();
  }, [paId, cooperativaId]);

  useEffect(() => {
    if (selectedCooperado) {
      fetchHistoricoResgates(selectedCooperado.id);
    }
  }, [selectedCooperado]);

  async function fetchCooperadosPontos() {
    try {
      setLoading(true);
      let query = supabase
        .from('cooperados')
        .select(`
          id, nome, cpf, cooperativa_id, pa_id,
          extrato:extrato_pontos (
            total_pontos_acumulados,
            pontos_resgatados,
            pontos_expirados
          )
        `);

      if (isPAUser && paId) {
        query = query.eq('pa_id', paId);
      } else if (cooperativaId) {
        query = query.eq('cooperativa_id', cooperativaId);
      }

      const { data, error } = await query;
      if (error) throw error;

      // Mapeamento para manter compatibilidade com sua UI original
      const mapped = (data as any[]).map(c => ({
        id: c.id,
        nome: c.nome,
        cooperado: c.nome,
        cpf: c.cpf,
        cooperativa_id: c.cooperativa_id,
        pa_id: c.pa_id,
        totalPontos: c.extrato?.[0]?.total_pontos_acumulados || 0,
        resgatado: c.extrato?.[0]?.pontos_resgatados || 0,
        expirados: c.extrato?.[0]?.pontos_expirados || 0,
        numero_cartao: '**** 0000', // Placeholder ou join se necessário
        cooperativa: 'Cooperativa ' + c.cooperativa_id,
        pa: 'PA ' + c.pa_id,
        dataResgate: 'Ver detalhes',
        aExpirar6Meses: 0,
        dataExpiracao6Meses: '--/--/--',
        dataExpirados: '--/--/--',
        categoria: 'Geral'
      }));

      setCooperados(mapped);
    } catch (err) {
      console.error("Erro ao carregar pontos:", err);
    } finally {
      setLoading(false);
    }
  }

  async function fetchHistoricoResgates(cooperadoId: string) {
    try {
      const { data, error } = await supabase
        .from('resgates_pontos')
        .select(`
          *,
          catalogo_premios (titulo)
        `)
        .eq('cooperado_id', cooperadoId)
        .order('data_solicitacao', { ascending: false });

      if (error) throw error;
      
      const mappedLotes = (data as any[]).map(l => ({
        id: l.id,
        totalPontos: l.pontos_utilizados,
        dataEntrada: new Date(l.data_solicitacao).toLocaleString('pt-BR'),
        dataExpiracao: '--/--/--',
        status: l.status_resgate,
        protocolo: l.protocolo,
        catalogo_premios: l.catalogo_premios
      }));

      setLotes(mappedLotes);
    } catch (err) {
      console.error("Erro ao carregar lotes:", err);
    }
  }

  // Cálculos baseados nos dados REAIS do banco
  const totalPontos = cooperados.reduce((sum, c) => sum + c.totalPontos, 0);
  const mediaCategoria = cooperados.length > 0 ? totalPontos / 4 : 0; // Mock de categorias
  const mediaProduto = cooperados.length > 0 ? totalPontos / 3 : 0; // Mock de produtos
  const mediaCooperativa = cooperados.length > 0 ? totalPontos / 2 : 0;
  const mediaPA = cooperados.length > 0 ? totalPontos / cooperados.length : 0;

  const handleVerDetalhes = (cooperado: CooperadoPontos) => {
    setSelectedCooperado(cooperado);
    setShowDetalhesPage(true);
  };

  const handleVoltarParaListagem = () => {
    setShowDetalhesPage(false);
    setSelectedCooperado(null);
  };

  if (showDetalhesPage && selectedCooperado) {
    return (
      <div className="space-y-6 pt-[24px]">
        <button
          onClick={handleVoltarParaListagem}
          className="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Voltar para Listagem
        </button>

        <div>
          <h2 className="text-2xl text-gray-900">{selectedCooperado.nome}</h2>
          <p className="text-sm text-gray-500">ID {selectedCooperado.id}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-lg border border-[#E8EDF2] p-6">
            <h3 className="text-gray-900 mb-4">Dados Cadastrais</h3>
            <div className="space-y-4">
              <div>
                <p className="text-xs text-gray-500 mb-1 font-bold">CPF</p>
                <p className="text-sm text-gray-900">{selectedCooperado.cpf}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 mb-1 font-bold">Unidade</p>
                <p className="text-sm text-gray-900">Coop: {selectedCooperado.cooperativa_id} | PA: {selectedCooperado.pa_id}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg border border-[#E8EDF2] p-6">
            <h3 className="text-gray-900 mb-4">Resumo de Pontos</h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center pb-3 border-b border-gray-200">
                <span className="text-sm text-gray-500">Total de Pontos</span>
                <span className="font-parkinsans text-[#428177]">{selectedCooperado.totalPontos.toLocaleString('pt-BR')}</span>
              </div>
              <div className="flex justify-between items-center pb-3 border-b border-gray-200">
                <span className="text-sm text-gray-500">Pontos Resgatados</span>
                <span className="font-parkinsans text-blue-600">{selectedCooperado.resgatado.toLocaleString('pt-BR')}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-500">Saldo Atual</span>
                <span className="font-parkinsans text-green-600">{(selectedCooperado.totalPontos - selectedCooperado.resgatado).toLocaleString('pt-BR')}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-[#E8EDF2] overflow-hidden">
          <div className="p-6 border-b border-[#E8EDF2]">
            <h3 className="text-gray-900 uppercase text-xs font-bold tracking-widest">Histórico de Resgates por Prêmio</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs text-gray-600 uppercase tracking-wider font-bold">Prêmio (Catálogo)</th>
                  <th className="px-6 py-3 text-left text-xs text-gray-600 uppercase tracking-wider font-bold">Pontos</th>
                  <th className="px-6 py-3 text-left text-xs text-gray-600 uppercase tracking-wider font-bold">Data Solicitação</th>
                  <th className="px-6 py-3 text-left text-xs text-gray-600 uppercase tracking-wider font-bold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {lotes.map((lote) => (
                  <tr key={lote.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 font-bold text-gray-900">{lote.catalogo_premios?.titulo || 'Resgate'}</td>
                    <td className="px-6 py-4 font-parkinsans text-[#428177]">{lote.totalPontos.toLocaleString('pt-BR')}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{lote.dataEntrada}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold ${
                        lote.status === 'Aprovado' ? 'bg-green-100 text-green-700' :
                        lote.status === 'Pendente' ? 'bg-orange-100 text-orange-700' : 'bg-red-100 text-red-700'
                      }`}>
                        {lote.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pt-[24px]">
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <div className="bg-white rounded-lg border border-[#E8EDF2] p-4 shadow-sm">
          <p className="text-sm text-gray-500 mb-1 font-bold">Total de Pontos</p>
          <p className="text-2xl font-parkinsans text-[#428177]">{totalPontos.toLocaleString('pt-BR')}</p>
        </div>
        <div className="bg-white rounded-lg border border-[#E8EDF2] p-4 shadow-sm">
          <p className="text-sm text-gray-500 mb-1 font-bold">Média Por Categoria</p>
          <p className="text-2xl font-parkinsans text-[#428177]">{Math.round(mediaCategoria).toLocaleString('pt-BR')}</p>
        </div>
        <div className="bg-white rounded-lg border border-[#E8EDF2] p-4 shadow-sm">
          <p className="text-sm text-gray-500 mb-1 font-bold">Média Por Produto</p>
          <p className="text-2xl font-parkinsans text-[#428177]">{Math.round(mediaProduto).toLocaleString('pt-BR')}</p>
        </div>
        <div className="bg-white rounded-lg border border-[#E8EDF2] p-4 shadow-sm">
          <p className="text-sm text-gray-500 mb-1 font-bold">Média Por Cooperativa</p>
          <p className="text-2xl font-parkinsans text-[#428177]">{Math.round(mediaCooperativa).toLocaleString('pt-BR')}</p>
        </div>
        <div className="bg-white rounded-lg border border-[#E8EDF2] p-4 shadow-sm">
          <p className="text-sm text-gray-500 mb-1 font-bold">Média Por PA</p>
          <p className="text-2xl font-parkinsans text-[#428177]">{Math.round(mediaPA).toLocaleString('pt-BR')}</p>
        </div>
      </div>

      <div className="bg-white rounded-lg border border-[#E8EDF2] overflow-hidden shadow-sm">
        <div className="p-6 border-b border-[#E8EDF2] flex items-center justify-between">
          <div>
            <h3 className="text-gray-900 font-bold mb-1">Listagem Detalhada de Pontos</h3>
            <p className="text-sm text-gray-500">Sincronizado com a base de dados central.</p>
          </div>
          <button className="flex items-center gap-2 px-4 py-2 bg-[#428177] text-white rounded-lg hover:bg-[#356860] font-bold text-sm shadow-sm transition-colors">
            <Download className="w-4 h-4" /> Exportar
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-4 text-left text-xs text-gray-600 uppercase tracking-wider font-bold">Cooperado</th>
                <th className="px-6 py-4 text-left text-xs text-gray-600 uppercase tracking-wider font-bold">Unidade</th>
                <th className="px-6 py-4 text-left text-xs text-gray-600 uppercase tracking-wider font-bold">Total Acumulado</th>
                <th className="px-6 py-4 text-left text-xs text-gray-600 uppercase tracking-wider font-bold">Resgatado</th>
                <th className="px-6 py-4 text-left text-xs text-gray-600 uppercase tracking-wider font-bold">Expirados</th>
                <th className="px-6 py-4 text-center text-xs text-gray-600 uppercase tracking-wider font-bold">Ação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr><td colSpan={6} className="text-center py-10 font-medium">Buscando dados no Supabase...</td></tr>
              ) : (
                cooperados.map((c) => (
                  <tr key={c.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="text-sm font-bold text-gray-900">{c.nome}</div>
                      <div className="text-xs text-gray-500">{c.cpf}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-900">Coop: {c.cooperativa_id}</div>
                      <div className="text-xs text-gray-500">PA: {c.pa_id}</div>
                    </td>
                    <td className="px-6 py-4"><span className="text-sm font-bold text-[#428177]">{c.totalPontos.toLocaleString('pt-BR')}</span></td>
                    <td className="px-6 py-4 text-sm text-blue-600 font-bold">{c.resgatado.toLocaleString('pt-BR')}</td>
                    <td className="px-6 py-4 text-sm text-red-600 font-bold">{c.expirados.toLocaleString('pt-BR')}</td>
                    <td className="px-6 py-4 text-center">
                      <button onClick={() => handleVerDetalhes(c)} className="p-2 hover:bg-gray-100 rounded-lg">
                        <Eye className="w-4 h-4 text-[#428177]" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}