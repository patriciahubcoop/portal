import React, { useState, useEffect } from 'react';
import { ArrowLeft } from 'iconsax-react';
import { DetailTable } from '../components/DetailTable';
import { ChartCard } from '../components/ChartCard';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
// CAMINHO MEMORIZADO: Três níveis conforme sua regra
import { supabase } from '../../../lib/supabase';

interface DetailAtivosProps {
  onBack: () => void;
  isCooperativaUser?: boolean;
  cooperativaId?: number | null;
  isPAUser?: boolean;
  paId?: number | null;
}

export const DetailAtivos: React.FC<DetailAtivosProps> = ({ 
  onBack,
  isCooperativaUser = false,
  cooperativaId = null,
  isPAUser = false,
  paId = null
}) => {
  const [cooperados, setCooperados] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [statsAgencia, setStatsAgencia] = useState<any[]>([]);
  const [statsProduto, setStatsProduto] = useState<any[]>([]);

  useEffect(() => {
    fetchData();
  }, [cooperativaId, paId]);

  async function fetchData() {
    try {
      setLoading(true);

      // 1. Busca da Lista Detalhada (Cooperados + Cartões + PAs)
      let query = supabase
        .from('cooperados')
        .select(`
          id,
          nome,
          cpf,
          data_cadastro,
          pa_id,
          pas (nome, responsavel),
          cartoes!inner (
            id,
            tipo,
            status,
            limite_total_concedido,
            limite_disponivel
          )
        `)
        .eq('cartoes.status', 'Ativo'); // Apenas quem tem cartão ativo

      // Filtros de Hierarquia
      if (isPAUser && paId) {
        query = query.eq('pa_id', paId);
      } else if (isCooperativaUser && cooperativaId) {
        query = query.eq('cooperativa_id', cooperativaId);
      }

      const { data, error } = await query;
      if (error) throw error;

      // Formatação para a tabela
      const formattedData = data.map(item => ({
        id: item.id,
        nome: item.nome,
        cpf: item.cpf,
        agencia: item.pas?.nome || 'N/A',
        gerente: item.pas?.responsavel || 'N/A',
        tipoCartao: item.cartoes?.[0]?.tipo || 'N/A',
        status: item.cartoes?.[0]?.status || 'Inativo',
        limiteTotal: item.cartoes?.[0]?.limite_total_concedido || 0,
        limiteUtilizado: (item.cartoes?.[0]?.limite_total_concedido || 0) - (item.cartoes?.[0]?.limite_disponivel || 0),
        dataAdesao: item.data_cadastro
      }));

      setCooperados(formattedData);

      // 2. Processamento dos Dados para Gráficos (Distribuição por Agência)
      const agenciaMap = formattedData.reduce((acc: any, curr) => {
        acc[curr.agencia] = (acc[curr.agencia] || 0) + 1;
        return acc;
      }, {});

      setStatsAgencia(Object.keys(agenciaMap).map(key => ({
        agencia: key,
        cooperados: agenciaMap[key]
      })).sort((a, b) => b.cooperados - a.cooperados).slice(0, 8));

      // 3. Processamento para Gráficos (Distribuição por Produto)
      const produtoMap = formattedData.reduce((acc: any, curr) => {
        acc[curr.tipoCartao] = (acc[curr.tipoCartao] || 0) + 1;
        return acc;
      }, {});

      const total = formattedData.length;
      setStatsProduto(Object.keys(produtoMap).map(key => ({
        tipo: key,
        quantidade: produtoMap[key],
        percentual: ((produtoMap[key] / total) * 100).toFixed(1)
      })));

    } catch (err) {
      console.error("Erro ao carregar detalhamento de ativos:", err);
    } finally {
      setLoading(false);
    }
  }

  const columns = [
    { key: 'nome', label: 'Nome do Cooperado' },
    { key: 'cpf', label: 'CPF' },
    { key: 'agencia', label: 'Agência' },
    { key: 'gerente', label: 'Gerente' },
    {
      key: 'tipoCartao',
      label: 'Tipo de Cartão',
      render: (value: string) => (
        <span
          className={`px-2 py-1 rounded text-xs font-bold ${
            value === 'Platinum' || value === 'Black'
              ? 'bg-purple-100 text-purple-800'
              : value === 'Gold'
              ? 'bg-yellow-100 text-yellow-800'
              : 'bg-gray-100 text-gray-800'
          }`}
        >
          {value}
        </span>
      )
    },
    {
      key: 'status',
      label: 'Status',
      render: (value: string) => (
        <span className="px-2 py-1 rounded text-xs bg-green-100 text-green-800 font-bold">
          {value}
        </span>
      )
    },
    {
      key: 'limiteTotal',
      label: 'Limite Total',
      render: (value: number) => `R$ ${value.toLocaleString('pt-BR')}`
    },
    {
      key: 'limiteUtilizado',
      label: 'Utilizado',
      render: (value: number) => `R$ ${value.toLocaleString('pt-BR')}`
    },
    {
      key: 'dataAdesao',
      label: 'Data Adesão',
      render: (value: string) => new Date(value).toLocaleDateString('pt-BR')
    }
  ];

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center gap-4">
        <button
          onClick={onBack}
          className="p-2 hover:bg-gray-100 rounded-lg transition-all"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h2 className="text-xl font-bold text-gray-900">Cooperados Ativos - Detalhamento</h2>
          <p className="text-sm text-gray-600 mt-1">Análise completa dos cooperados com cartões ativos na base</p>
        </div>
      </div>

      {loading ? (
        <div className="py-20 text-center text-gray-500 font-bold">Processando dados da base...</div>
      ) : (
        <>
          {/* Gráficos Reais */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <ChartCard title="Distribuição por Agência" subtitle="Top 8 agências com mais ativos">
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={statsAgencia}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="agencia" angle={-45} textAnchor="end" height={100} fontSize={12} />
                  <YAxis />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }}
                  />
                  <Bar dataKey="cooperados" fill="#00a86b" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title="Distribuição por Tipo de Produto" subtitle="Mix de carteira atual">
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={statsProduto}
                    cx="50%"
                    cy="50%"
                    labelLine={true}
                    label={(entry) => `${entry.tipo}: ${entry.percentual}%`}
                    outerRadius={100}
                    dataKey="quantidade"
                  >
                    {statsProduto.map((_, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={['#00a86b', '#fbbf24', '#a855f7', '#1f2937'][index % 4]}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>

          {/* Tabela detalhada Real */}
          <DetailTable
            title="Lista Completa de Cooperados Ativos"
            columns={columns}
            data={cooperados}
            onExport={() => alert('Exportando base de ativos...')}
          />
        </>
      )}
    </div>
  );
};