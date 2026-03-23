import { PieChart, Pie, Cell, Tooltip } from 'recharts';
import { InfoCircle } from 'iconsax-react';
import { useState } from 'react';

type MotivosData = {
  name: string;
  value: number;
  hasInfo?: boolean;
  infoText?: string;
};

type MotivosQuedaChartProps = {
  title: string;
  data: MotivosData[];
  description?: string;
};

const COLORS = ['#428177', '#4A90E2', '#00BCD4', '#FFA726'];

const formatValue = (value: number) => {
  return new Intl.NumberFormat('pt-BR').format(value);
};

const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white border border-[#E8EDF2] rounded-xl p-3 shadow-lg">
        <p className="text-sm text-gray-900 font-semibold">{payload[0].name}</p>
        <p className="text-sm text-[#428177]">
          {formatValue(payload[0].value)}
        </p>
      </div>
    );
  }
  return null;
};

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

export function MotivosQuedaChart({ title, data, description }: MotivosQuedaChartProps) {
  const [showTooltip, setShowTooltip] = useState(false);
  const [activeInfo, setActiveInfo] = useState<number | null>(null);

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
              <InfoCircle className="w-4 h-4" />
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

      <div className="flex items-center justify-between gap-8">
        {/* Gráfico à esquerda */}
        <div className="flex-shrink-0 w-[280px] h-[280px]">
          <PieChart width={280} height={280}>
            <Pie
              data={data}
              cx={140}
              cy={140}
              labelLine={({
                stroke: '#94A3B8',
                strokeWidth: 1,
                length: 20
              } as any)}
              label={renderOutsideLabel as any}
              outerRadius={80}
              innerRadius={50}
              fill="#8884d8"
              dataKey="value"
              nameKey="name"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </div>

        {/* Legenda à direita */}
        <div className="flex-1 space-y-3 min-w-0">
          {data.map((item, index) => (
            <div key={index} className="flex items-center justify-between py-2">
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <div 
                  className="w-4 h-4 rounded-full flex-shrink-0" 
                  style={{ backgroundColor: COLORS[index % COLORS.length] }}
                ></div>
                <span className="text-base text-gray-700 truncate">{item.name}</span>
                
                {/* Ícone info específico para este item */}
                {item.hasInfo && (
                  <div className="relative ml-1">
                    <button
                      onMouseEnter={() => setActiveInfo(index)}
                      onMouseLeave={() => setActiveInfo(null)}
                      className="text-gray-400 hover:text-[#00BCD4] transition-colors"
                    >
                      <InfoCircle className="w-4 h-4" />
                    </button>
                    {activeInfo === index && item.infoText && (
                      <div className="absolute left-6 top-0 w-56 bg-gray-900 text-white text-xs p-3 rounded-lg shadow-xl z-20">
                        {item.infoText}
                        <div className="absolute -left-1 top-2 w-2 h-2 bg-gray-900 transform rotate-45"></div>
                      </div>
                    )}
                  </div>
                )}
              </div>
              <span className="text-base text-gray-900 font-bold ml-3 flex-shrink-0">
                {formatValue(item.value)}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}