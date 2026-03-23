import React, { useState } from 'react';
import { InfoCircle } from 'iconsax-react';
import { AreaChart, Area, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts';

interface KPICardProps {
  title: string;
  subtitle?: string;
  value: string | number;
  change?: number;
  changeType?: 'positive' | 'negative' | 'neutral';
  chartType?: 'sparkline' | 'bar' | 'donut';
  chartData?: any[];
  tooltip?: string;
  onClick?: () => void;
}

export const KPICard: React.FC<KPICardProps> = ({
  title,
  subtitle,
  value,
  change,
  changeType = 'neutral',
  chartType,
  chartData,
  tooltip,
  onClick
}) => {
  const [showTooltip, setShowTooltip] = useState(false);

  const getChangeColor = () => {
    if (changeType === 'positive') return 'text-green-600';
    if (changeType === 'negative') return 'text-red-600';
    return 'text-gray-600';
  };

  const getChartColor = () => {
    if (changeType === 'positive') return '#10b981';
    if (changeType === 'negative') return '#ef4444';
    return '#6b7280';
  };

  return (
    <div 
      className={`bg-white p-6 rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-all ${onClick ? 'cursor-pointer' : ''}`}
      onClick={onClick}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-1">
          <span className="text-sm font-medium text-gray-500">{title}</span>
          {subtitle && <span className="text-xs text-gray-400 ml-1">({subtitle})</span>}
          {tooltip && (
            <div className="relative">
              <InfoCircle 
                size={14} 
                className="text-gray-400 cursor-help" 
                onMouseEnter={() => setShowTooltip(true)}
                onMouseLeave={() => setShowTooltip(false)}
              />
              {showTooltip && (
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 p-2 bg-gray-800 text-white text-xs rounded shadow-lg z-10">
                  {tooltip}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="flex items-end justify-between">
        <div>
          <div className="text-2xl font-bold text-gray-900">{value}</div>
          {change !== undefined && (
            <div className={`flex items-center gap-1 mt-1 text-xs font-medium ${getChangeColor()}`}>
              <span>{changeType === 'positive' ? '+' : ''}{change}%</span>
              <span className="text-gray-400 font-normal">vs mês ant.</span>
            </div>
          )}
        </div>

        {chartType === 'sparkline' && chartData && (
          <div className="w-24 h-12">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id={`gradient-${title}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={getChartColor()} stopOpacity={0.3} />
                    <stop offset="95%" stopColor={getChartColor()} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke={getChartColor()}
                  fill={`url(#gradient-${title})`}
                  strokeWidth={2}
                  dot={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
        {chartType === 'donut' && chartData && (
          <div className="w-16 h-16">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={18}
                  outerRadius={28}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color || getChartColor()} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
        {chartType === 'bar' && chartData && (
          <div className="w-24 h-12">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <Bar 
                  dataKey="value" 
                  fill={getChartColor()} 
                  radius={[2, 2, 0, 0]} 
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
};
