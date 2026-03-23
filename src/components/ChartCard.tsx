import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Label, LabelList } from 'recharts';
import { InfoCircle } from 'iconsax-react';
import { useState } from 'react';

type ChartCardProps = {
  title: string;
  subtitle?: string;
  type?: 'line' | 'bar' | 'donut' | 'area';
  data?: Array<{ name: string; value?: number; previousYear?: number; [key: string]: any }>;
  formatAsCurrency?: boolean;
  description?: string;
  colorScheme?: 'default' | 'risk' | 'status' | 'products' | 'modalidade' | 'custom' | 'modalidade-cartao' | 'faixa' | 'limite-comparacao' | 'horario' | 'categoria' | 'garantia';
  showTrend?: boolean;
  children?: React.ReactNode;
};

const COLORS = ['#428177', '#4A90E2', '#00BCD4', '#FFA726', '#66BB6A', '#EF5350'];
const RISK_COLORS = ['#EF5350', '#FF7043', '#FFA726', '#FFB74D', '#66BB6A', '#428177'];
const STATUS_COLORS = ['#428177', '#66BB6A', '#EF5350']; // Verde (Pagas), Verde Claro (Abertas), Vermelho (Vencidas)
const PRODUCT_COLORS = ['#00BCD4', '#FFD700', '#9E9E9E']; // Turquesa (Essencial), Dourado (Gold), Cinza (Platinum)
const MODALIDADE_COLORS = ['#4A90E2', '#428177', '#FFA726']; // Azul (Débito), Verde (Crédito), Laranja (Parcelado)
const CUSTOM_COLORS = ['#428177', '#00BCD4', '#FFA726', '#EF5350']; // Para esquemas personalizados
const MODALIDADE_CARTAO_COLORS = ['#00BCD4', '#FFD700', '#9E9E9E']; // Turquesa (Essencial), Dourado (Gold), Cinza (Platinum)
const FAIXA_COLORS = ['#428177', '#4A90E2', '#00BCD4', '#FFA726', '#66BB6A']; // Para faixas de limites
const LIMITE_COMPARACAO_COLORS = ['#4A90E2', '#428177']; // Azul (Disponível), Verde (Utilizado)
const HORARIO_COLORS = ['#4A90E2', '#00BCD4', '#428177', '#66BB6A', '#FFA726', '#FF7043', '#9E9E9E'];
const CATEGORIA_COLORS = ['#428177', '#4A90E2', '#00BCD4', '#66BB6A', '#FFA726'];
const GARANTIA_COLORS = ['#428177', '#4A90E2', '#00BCD4', '#66BB6A', '#FFA726'];

const formatValue = (value: number, asCurrency: boolean = false) => {
  if (asCurrency) {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(value);
  }
  return new Intl.NumberFormat('pt-BR').format(value);
};

const CustomTooltip = ({ active, payload, asCurrency }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white border border-[#E8EDF2] rounded-xl p-3 shadow-lg">
        <p className="text-sm text-gray-900 font-semibold mb-2">{payload[0].payload.name}</p>
        {payload.map((entry: any, index: number) => (
          <p key={index} className="text-sm" style={{ color: entry.color }}>
            <span className="font-semibold">{entry.name}:</span> {formatValue(entry.value, asCurrency)}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

const renderCustomLabel = (showTrend: boolean) => ({ x, y, width, value, asCurrency, index, data }: any) => {
  // Detectar tendência para colorir somente se showTrend for true
  let color = '#374151';
  if (showTrend && data && index > 0) {
    const current = value;
    const previous = data[index - 1].value;
    if (current > previous) color = '#428177';
    else if (current < previous) color = '#EF5350';
  }

  return (
    <text 
      x={x + width / 2} 
      y={y - 5} 
      fill={color} 
      textAnchor="middle" 
      fontSize={13}
      fontWeight={700}
    >
      {formatValue(value, asCurrency)}
    </text>
  );
};

// Renderizar labels fora do gráfico donut
const renderOutsideLabel = ({ cx, cy, midAngle, outerRadius, percent }: any) => {
  const RADIAN = Math.PI / 180;
  const radius = outerRadius + 45;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);

  return (
    <text 
      x={x} 
      y={y} 
      fill="#374151" 
      textAnchor={x > cx ? 'start' : 'end'} 
      dominantBaseline="central"
      fontSize={13}
      fontWeight={700}
    >
      {`${(percent * 100).toFixed(1)}%`}
    </text>
  );
};

// Renderizar labels para linha com cores de tendência
const renderLineLabel = (data: any[]) => ({ x, y, value, index }: any) => {
  let color = '#374151';
  if (index > 0) {
    const current = value;
    const previous = data[index - 1].value;
    if (current > previous) color = '#428177';
    else if (current < previous) color = '#EF5350';
  }

  return (
    <text 
      x={x} 
      y={y} 
      dy={-10} 
      fill={color} 
      fontSize={13} 
      fontWeight={700}
      textAnchor="middle"
    >
      {value.toLocaleString('pt-BR')}
    </text>
  );
};

export function ChartCard({ title, subtitle, type, data, formatAsCurrency = false, description, colorScheme = 'default', showTrend = false, children }: ChartCardProps) {
  const [showTooltip, setShowTooltip] = useState(false);

  // Selecionar esquema de cores
  const colors = colorScheme === 'risk' ? RISK_COLORS : 
                 colorScheme === 'status' ? STATUS_COLORS : 
                 colorScheme === 'products' ? PRODUCT_COLORS :
                 colorScheme === 'modalidade' ? MODALIDADE_COLORS :
                 colorScheme === 'custom' ? CUSTOM_COLORS :
                 colorScheme === 'modalidade-cartao' ? MODALIDADE_CARTAO_COLORS :
                 colorScheme === 'faixa' ? FAIXA_COLORS :
                 colorScheme === 'limite-comparacao' ? LIMITE_COMPARACAO_COLORS :
                 colorScheme === 'horario' ? HORARIO_COLORS :
                 colorScheme === 'categoria' ? CATEGORIA_COLORS :
                 colorScheme === 'garantia' ? GARANTIA_COLORS :
                 COLORS;
  
  // Detectar tendência nos dados (para gráficos de linha/área)
  const getTrendColor = () => {
    if (!showTrend || !data || data.length < 2) return '#428177';
    const firstValue = data[0].value ?? 0;
    const lastValue = data[data.length - 1].value ?? 0;
    if (lastValue > firstValue) return '#428177'; // Verde - crescimento
    if (lastValue < firstValue) return '#EF5350'; // Vermelho - queda
    return '#FFA726'; // Laranja - estável
  };

  const trendColor = getTrendColor();

  // Calcular domínio do eixo Y para gráficos de linha
  const getYAxisDomain = () => {
    if (!data) return undefined;
    if (type === 'line' || type === 'area') {
      const values = data.map(d => d.value ?? 0);
      const previousYearValues = data.filter(d => d.previousYear !== undefined).map(d => d.previousYear!);
      const allValues = [...values, ...previousYearValues];
      const min = allValues.length > 0 ? Math.min(...allValues) : 0;
      const max = allValues.length > 0 ? Math.max(...allValues) : 100;
      const padding = (max - min) * 0.1;
      return [Math.floor(min - padding), Math.ceil(max + padding)];
    }
    return undefined;
  };

  return (
    <div className="bg-white rounded-lg border border-[#E8EDF2] p-6 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-gray-700 text-sm font-semibold">{title}</h3>
          {subtitle && <p className="text-xs text-gray-500 mt-0.5">{subtitle}</p>}
        </div>
        {description && (
          <div className="relative">
            <button
              onMouseEnter={() => setShowTooltip(true)}
              onMouseLeave={() => setShowTooltip(false)}
              className="text-gray-400 hover:text-[#428177] transition-colors"
            >
              <InfoCircle className="w-3.5 h-3.5" />
            </button>
            {showTooltip && (
              <div className="absolute right-0 top-6 w-64 bg-gray-900 text-white text-xs p-3 rounded-lg shadow-xl z-10">
                {description}
                <div className="absolute right-4 -top-1 w-2 h-2 bg-gray-900 transform rotate-45"></div>
              </div>
            )}
          </div>
        )}
      </div>
      
      {children ? (
        <div className="w-full h-full min-h-[280px]">
          {children}
        </div>
      ) : type === 'donut' && data ? (
        <div className="space-y-3">
          {data.map((item, index) => (
            <div key={index} className="flex items-center justify-between p-4 bg-gradient-to-r from-gray-50 to-transparent rounded-lg border-l-4" style={{ borderLeftColor: colors[index % colors.length] }}>
              <div className="flex items-center gap-3 min-w-0">
                <div 
                  className="w-3 h-3 rounded-full flex-shrink-0" 
                  style={{ backgroundColor: colors[index % colors.length] }}
                ></div>
                <span className="text-sm text-gray-900 font-semibold truncate">{item.name}</span>
              </div>
              <div className="flex items-baseline gap-2 ml-4">
                <span className="text-xl text-gray-900 font-parkinsans font-extrabold flex-shrink-0">
                  {formatValue(item.value ?? 0, formatAsCurrency)}
                </span>
                <span className="text-xs text-gray-500">
                  ({(((item.value ?? 0) / data.reduce((sum, d) => sum + (d.value ?? 0), 0)) * 100).toFixed(1)}%)
                </span>
              </div>
            </div>
          ))}
        </div>
      ) : data ? (
        <ResponsiveContainer width="100%" height={280}>
          {type === 'line' ? (
            <LineChart data={data} margin={{ left: 10, right: 10, top: 20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E8EDF2" vertical={false} />
              <XAxis 
                dataKey="name" 
                stroke="#94A3B8" 
                style={{ fontSize: '12px' }}
                tick={{ fill: '#94A3B8' }}
              />
              <YAxis 
                stroke="#94A3B8" 
                style={{ fontSize: '12px' }}
                tick={{ fill: '#94A3B8' }}
                tickFormatter={(value) => formatValue(value, formatAsCurrency)}
                domain={getYAxisDomain()}
              />
              <Tooltip content={<CustomTooltip asCurrency={formatAsCurrency} />} />
              <Legend 
                wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }}
                iconType="line"
              />
              {data.some(d => d.previousYear !== undefined) && (
                <Line
                  type="monotone"
                  dataKey="previousYear"
                  name="Ano Anterior"
                  stroke="#94A3B8"
                  strokeWidth={2}
                  strokeDasharray="5 5"
                  dot={{ fill: '#94A3B8', strokeWidth: 2, r: 3 }}
                  activeDot={{ r: 5 }}
                />
              )}
              <Line
                type="monotone"
                dataKey="value"
                name="Ano Atual"
                stroke={showTrend ? trendColor : '#428177'}
                strokeWidth={3}
                dot={{ fill: showTrend ? trendColor : '#428177', strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          ) : type === 'area' ? (
            <AreaChart data={data} margin={{ left: 10, right: 10, top: 20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={showTrend ? trendColor : '#428177'} stopOpacity={0.3}/>
                  <stop offset="95%" stopColor={showTrend ? trendColor : '#428177'} stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorPreviousYear" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#94A3B8" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="#94A3B8" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#E8EDF2" vertical={false} />
              <XAxis 
                dataKey="name" 
                stroke="#94A3B8" 
                style={{ fontSize: '12px' }}
                tick={{ fill: '#94A3B8' }}
              />
              <YAxis 
                stroke="#94A3B8" 
                style={{ fontSize: '12px' }}
                tick={{ fill: '#94A3B8' }}
                tickFormatter={(value) => formatValue(value, formatAsCurrency)}
                domain={getYAxisDomain()}
              />
              <Tooltip content={<CustomTooltip asCurrency={formatAsCurrency} />} />
              <Legend 
                wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }}
                iconType="line"
              />
              {data.some(d => d.previousYear !== undefined) && (
                <Area
                  type="monotone"
                  dataKey="previousYear"
                  name="Ano Anterior"
                  stroke="#94A3B8"
                  strokeWidth={2}
                  strokeDasharray="5 5"
                  fill="url(#colorPreviousYear)"
                  dot={{ fill: '#94A3B8', strokeWidth: 2, r: 3 }}
                />
              )}
              <Area
                type="monotone"
                dataKey="value"
                name="Ano Atual"
                stroke={showTrend ? trendColor : '#428177'}
                strokeWidth={3}
                fill="url(#colorValue)"
                dot={{ fill: showTrend ? trendColor : '#428177', strokeWidth: 2, r: 4 }}
              />
            </AreaChart>
          ) : (
            <BarChart data={data} margin={{ left: 10, right: 10, top: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E8EDF2" vertical={false} />
              <XAxis 
                dataKey="name" 
                stroke="#94A3B8" 
                style={{ fontSize: '12px' }}
                tick={{ fill: '#94A3B8' }}
              />
              <YAxis 
                stroke="#94A3B8" 
                style={{ fontSize: '12px' }}
                tick={{ fill: '#94A3B8' }}
                tickFormatter={(value) => formatValue(value, formatAsCurrency)}
              />
              <Tooltip content={<CustomTooltip asCurrency={formatAsCurrency} />} />
              {/* Detectar se há múltiplas séries (disponivel, utilizado, etc.) */}
              {data.some(d => d.disponivel !== undefined || d.utilizado !== undefined) ? (
                <>
                  <Legend 
                    wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }}
                  />
                  {data.some(d => d.disponivel !== undefined) && (
                    <Bar dataKey="disponivel" name="Disponível" fill={LIMITE_COMPARACAO_COLORS[0]} radius={[8, 8, 0, 0]} barSize={40} />
                  )}
                  {data.some(d => d.utilizado !== undefined) && (
                    <Bar dataKey="utilizado" name="Utilizado" fill={LIMITE_COMPARACAO_COLORS[1]} radius={[8, 8, 0, 0]} barSize={40} />
                  )}
                </>
              ) : (
                <Bar dataKey="value" name="Valor" radius={[8, 8, 0, 0]} barSize={80}>
                  {data.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                  ))}
                  <LabelList 
                    content={(props) => renderCustomLabel(showTrend)({ ...props, asCurrency: formatAsCurrency, data })}
                  />
                </Bar>
              )}
            </BarChart>
          )}
        </ResponsiveContainer>
      ) : (
        <div className="flex items-center justify-center h-[280px] text-gray-400 text-sm">
          Sem dados para exibir
        </div>
      )}
    </div>
  );
}