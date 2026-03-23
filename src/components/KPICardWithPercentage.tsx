import { InfoCircle } from 'iconsax-react';
import { useState } from 'react';

type KPICardWithPercentageProps = {
  label: string;
  value: string;
  percentage: number;
  total?: string;
  onClick?: () => void;
  description?: string;
  trend?: 'positive' | 'negative' | 'neutral';
};

export function KPICardWithPercentage({ 
  label, 
  value, 
  percentage, 
  total,
  onClick, 
  description,
  trend = 'neutral'
}: KPICardWithPercentageProps) {
  const [showTooltip, setShowTooltip] = useState(false);

  // Definir cor baseada na tendência
  const getColor = () => {
    if (trend === 'positive') return '#428177';
    if (trend === 'negative') return '#EF5350';
    return '#4A90E2';
  };

  const color = getColor();
  const radius = 28;
  const circumference = 2 * Math.PI * radius;
  const safePercentage = isNaN(percentage) ? 0 : percentage;
  const offset = circumference - (safePercentage / 100) * circumference;

  return (
    <div
      onClick={onClick}
      className={`bg-white rounded-lg border border-[#E8EDF2] p-6 shadow-sm hover:shadow-md transition-all ${
        onClick ? 'cursor-pointer hover:border-[#428177]' : ''
      }`}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="text-sm text-gray-600 leading-snug flex-1">{label}</div>
        {description && (
          <div className="relative ml-2">
            <button
              onMouseEnter={() => setShowTooltip(true)}
              onMouseLeave={() => setShowTooltip(false)}
              className="text-gray-400 hover:text-[#428177] transition-colors"
              onClick={(e) => e.stopPropagation()}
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
      
      <div className="flex items-center justify-between">
        <div>
          <div className="text-3xl text-gray-900 font-parkinsans font-extrabold mb-1">{value}</div>
          {total && (
            <div className="text-xs text-gray-500">de {total} total</div>
          )}
        </div>
        
        <div className="relative flex-shrink-0">
          <svg width="60" height="60" className="transform -rotate-90">
            {/* Background circle */}
            <circle
              cx="30"
              cy="30"
              r={radius}
              fill="none"
              stroke="#E8EDF2"
              strokeWidth="5"
            />
            {/* Progress circle */}
            <circle
              cx="30"
              cy="30"
              r={radius}
              fill="none"
              stroke={color}
              strokeWidth="5"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              strokeLinecap="round"
              className="transition-all duration-500"
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-base font-bold" style={{ color }}>
              {percentage}%
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}