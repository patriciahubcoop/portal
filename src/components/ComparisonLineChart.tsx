import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LabelList } from 'recharts';
import { InfoCircle } from 'iconsax-react';
import { useState } from 'react';

type ComparisonLineChartProps = {
  title: string;
  currentYearData: Array<{ name: string; value: number }>;
  previousYearData: Array<{ name: string; value: number }>;
  formatAsCurrency?: boolean;
  description?: string;
  annotations?: Array<{ month: string; text: string }>;
};

const formatValue = (value: number, asCurrency: boolean = false) => {
  if (asCurrency) {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value);
  }
  return new Intl.NumberFormat('pt-BR').format(value);
};

const CustomTooltip = ({ active, payload, asCurrency }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white border border-[#E8EDF2] rounded-xl p-3 shadow-lg">
        <p className="text-sm text-gray-900 font-semibold mb-2">{payload[0].payload.name}</p>
        {payload[0].payload.current && (
          <p className="text-sm text-[#428177]">
            Atual: {formatValue(payload[0].payload.current, asCurrency)}
          </p>
        )}
        {payload[0].payload.previous && (
          <p className="text-sm text-gray-500">
            Ano anterior: {formatValue(payload[0].payload.previous, asCurrency)}
          </p>
        )}
      </div>
    );
  }
  return null;
};

// Renderizar labels com cores de tendência
const renderLineLabel = (data: any[]) => ({ x, y, value, index }: any) => {
  let color = '#374151';
  if (index > 0) {
    const current = value;
    const previous = data[index - 1].current;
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

export function ComparisonLineChart({ 
  title, 
  currentYearData, 
  previousYearData, 
  formatAsCurrency = false,
  description,
  annotations = []
}: ComparisonLineChartProps) {
  const [showTooltip, setShowTooltip] = useState(false);

  // Combinar dados
  const combinedData = currentYearData.map((item, index) => ({
    name: item.name,
    current: item.value,
    previous: previousYearData[index]?.value || 0
  }));

  return (
    <div className="bg-white rounded-xl border border-[#E8EDF2] p-5">
      <div className="flex items-start justify-between mb-4">
        <h3 className="text-gray-700 text-xs">{title}</h3>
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

      <div className="relative">
        <ResponsiveContainer width="100%" height={240}>
          <AreaChart data={combinedData} margin={{ left: 10, right: 10, top: 40, bottom: 0 }}>
            <defs>
              <linearGradient id="colorCurrent" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#428177" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#428177" stopOpacity={0}/>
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
            />
            <Tooltip content={<CustomTooltip asCurrency={formatAsCurrency} />} />
            
            {/* Linha do ano anterior (transparente ao fundo) */}
            <Area
              type="monotone"
              dataKey="previous"
              stroke="#94A3B8"
              strokeWidth={2}
              strokeDasharray="5 5"
              fill="none"
              dot={false}
            />
            
            {/* Área do ano atual (destaque) */}
            <Area
              type="monotone"
              dataKey="current"
              stroke="#428177"
              strokeWidth={3}
              fill="url(#colorCurrent)"
              dot={{ fill: '#428177', strokeWidth: 2, r: 4 }}
            >
              <LabelList 
                content={renderLineLabel(combinedData)}
              />
            </Area>
          </AreaChart>
        </ResponsiveContainer>

        {/* Anotações (campanhas/eventos) */}
        {annotations.map((annotation, index) => {
          const monthIndex = combinedData.findIndex(d => d.name === annotation.month);
          if (monthIndex === -1) return null;
          
          const xPos = (monthIndex / (combinedData.length - 1)) * 100;
          
          return (
            <div
              key={index}
              className="absolute top-4 bg-white border-2 border-[#428177] rounded-lg px-3 py-2 shadow-lg text-xs text-gray-900 font-semibold"
              style={{ 
                left: `${xPos}%`,
                transform: 'translateX(-50%)',
                maxWidth: '150px'
              }}
            >
              {annotation.text}
              <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-[#428177]"></div>
            </div>
          );
        })}
      </div>

      {/* Legenda */}
      <div className="flex items-center justify-center gap-6 mt-4 pt-4 border-t border-gray-100">
        <div className="flex items-center gap-2">
          <div className="w-4 h-0.5 bg-[#428177]"></div>
          <span className="text-sm text-gray-600">Ano Atual</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-0.5 bg-[#94A3B8] border-dashed border-t-2 border-[#94A3B8]"></div>
          <span className="text-sm text-gray-600">Ano Anterior</span>
        </div>
      </div>
    </div>
  );
}