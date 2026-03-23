import { TrendUp, TrendDown } from 'iconsax-react';
import { ReactNode } from 'react';

type MetricCardProps = {
  icon: ReactNode;
  label: string;
  value: string;
  change: string;
  trend: 'up' | 'down';
};

export function MetricCard({ icon, label, value, change, trend }: MetricCardProps) {
  return (
    <div className="bg-white rounded-lg border border-[#E8EDF2] p-6 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-4">
        <div className="p-3 rounded-lg bg-gray-50 text-gray-600">
          {icon}
        </div>
        <div className={`flex items-center gap-1.5 text-sm ${trend === 'up' ? 'text-green-600 font-semibold' : 'text-red-500'}`}>
          {trend === 'up' ? <TrendUp className="w-4 h-4" /> : <TrendDown className="w-4 h-4" />}
          <span>{change}</span>
        </div>
      </div>
      <div className="text-sm text-gray-600 mb-3">{label}</div>
      <div className="text-3xl text-gray-900 mb-1 font-parkinsans font-extrabold">{value}</div>
    </div>
  );
}