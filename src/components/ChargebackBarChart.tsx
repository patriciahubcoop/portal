import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LabelList, Cell } from 'recharts';
import { InfoCircle } from 'iconsax-react';
import { useState } from 'react';

type ChargebackData = {
  name: string;
  count: number;
  value: number;
};

type ChargebackBarChartProps = {
  title: string;
  data: ChargebackData[];
  description?: string;
};

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(value);
};

const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white border border-[#E8EDF2] rounded-xl p-3 shadow-lg">
        <p className="text-sm text-gray-900 font-semibold mb-2">{payload[0].payload.name}</p>
        <p className="text-sm text-[#EF5350]">
          Quantidade: {payload[0].payload.count}
        </p>
        <p className="text-sm text-gray-600">
          Valor: {formatCurrency(payload[0].payload.value)}
        </p>
      </div>
    );
  }
  return null;
};

const renderCustomLabel = ({ x, y, width, value }: any) => {
  return (
    <text 
      x={x + width / 2} 
      y={y - 5} 
      fill="#374151" 
      textAnchor="middle" 
      fontSize={13}
      fontWeight={700}
    >
      {value}
    </text>
  );
};

export function ChargebackBarChart({ title, data, description }: ChargebackBarChartProps) {
  const [showTooltip, setShowTooltip] = useState(false);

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

      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={data} margin={{ left: 10, right: 10, top: 20, bottom: 0 }}>
          <defs>
            <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#EF5350" stopOpacity={1}/>
              <stop offset="100%" stopColor="#EF5350" stopOpacity={0.7}/>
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
          />
          <Tooltip content={<CustomTooltip />} />
          <Bar 
            dataKey="count" 
            name="Quantidade" 
            fill="url(#barGradient)" 
            radius={[8, 8, 0, 0]}
          >
            <LabelList 
              content={renderCustomLabel}
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>

      {/* Legenda com valores totais */}
      <div className="mt-4 pt-4 border-t border-gray-100 grid grid-cols-6 gap-2">
        {data.map((item, index) => (
          <div key={index} className="text-center">
            <div className="text-xs text-gray-600 mb-1">{item.name}</div>
            <div className="text-sm text-gray-900 font-bold">{item.count}</div>
            <div className="text-xs text-gray-500">{formatCurrency(item.value)}</div>
          </div>
        ))}
      </div>
    </div>
  );
}