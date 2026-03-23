import { InfoCircle } from 'iconsax-react';
import { useState } from 'react';

type SimpleKPICardProps = {
  label: string;
  value: string;
  subtitle?: string;
  percentage?: string;
  trend?: 'positive' | 'negative';
  onClick?: () => void;
  description?: string;
  totalValue?: string;
};

export function SimpleKPICard({ label, value, subtitle, percentage, trend, onClick, description, totalValue }: SimpleKPICardProps) {
  const [showTooltip, setShowTooltip] = useState(false);

  return (
    <div
      onClick={onClick}
      className={`bg-white rounded-lg border border-[#E8EDF2] p-6 shadow-sm hover:shadow-md transition-all ${
        onClick ? 'cursor-pointer hover:border-[#009688]' : ''
      }`}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="text-sm text-gray-600 leading-snug flex-1">{label}</div>
        {description && (
          <div className="relative ml-2">
            <button
              onMouseEnter={() => setShowTooltip(true)}
              onMouseLeave={() => setShowTooltip(false)}
              className="text-gray-400 hover:text-[#009688] transition-colors"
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
      <div className="flex items-baseline gap-2 mb-1">
        <div className="text-3xl text-gray-900 font-parkinsans font-extrabold leading-none">{value}</div>
        {percentage && (
          <div className={`text-base font-bold leading-none ${trend === 'negative' ? 'text-red-500' : 'text-[#009688]'}`}>
            {percentage}
          </div>
        )}
      </div>
      {totalValue && (
        <div className="text-base text-gray-700 font-semibold mb-1">
          {totalValue}
        </div>
      )}
      {subtitle && (
        <div className={`text-xs leading-snug ${trend === 'positive' ? 'text-green-600 font-semibold' : trend === 'negative' ? 'text-red-500' : 'text-gray-500'}`}>
          {subtitle}
        </div>
      )}
    </div>
  );
}