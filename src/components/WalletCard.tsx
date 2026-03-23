import { InfoCircle, Apple } from 'iconsax-react';
import { Smartphone } from 'lucide-react';
import { useState } from 'react';

type WalletData = {
  name: string;
  value: number;
  icon: 'apple' | 'google' | 'samsung';
};

type WalletCardProps = {
  title: string;
  data: WalletData[];
  description?: string;
};

export function WalletCard({ title, data, description }: WalletCardProps) {
  const [showTooltip, setShowTooltip] = useState(false);
  const total = data.reduce((sum, item) => sum + item.value, 0);

  const getIcon = (iconType: string) => {
    switch (iconType) {
      case 'apple':
        return <Apple className="w-8 h-8" />;
      case 'google':
        return (
          <svg className="w-8 h-8" viewBox="0 0 24 24" fill="currentColor">
            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
          </svg>
        );
      case 'samsung':
        return <Smartphone className="w-8 h-8" />;
      default:
        return null;
    }
  };

  const getColor = (iconType: string) => {
    switch (iconType) {
      case 'apple':
        return '#000000';
      case 'google':
        return '#4285F4';
      case 'samsung':
        return '#1428A0';
      default:
        return '#009688';
    }
  };

  return (
    <div className="bg-white rounded-lg border border-[#E8EDF2] p-6 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-8">
        <h3 className="text-gray-700 text-sm">{title}</h3>
        {description && (
          <div className="relative">
            <button
              onMouseEnter={() => setShowTooltip(true)}
              onMouseLeave={() => setShowTooltip(false)}
              className="text-gray-400 hover:text-[#009688] transition-colors"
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

      <div className="space-y-6">
        {data.map((item, index) => {
          const percentage = ((item.value / total) * 100).toFixed(1);
          const color = getColor(item.icon);

          return (
            <div key={index} className="flex items-center gap-6">
              {/* Ícone */}
              <div 
                className="flex-shrink-0 w-16 h-16 rounded-lg flex items-center justify-center"
                style={{ backgroundColor: `${color}10` }}
              >
                <div style={{ color }}>
                  {getIcon(item.icon)}
                </div>
              </div>

              {/* Informações */}
              <div className="flex-1 min-w-0">
                <div className="flex items-baseline justify-between mb-2">
                  <span className="text-lg text-gray-900 font-semibold">{item.name}</span>
                  <div className="flex items-baseline gap-3 ml-4">
                    <span className="text-2xl text-gray-900 font-parkinsans font-extrabold">
                      {item.value.toLocaleString('pt-BR')}
                    </span>
                    <span className="text-sm text-gray-500">
                      ({percentage}%)
                    </span>
                  </div>
                </div>

                {/* Barra de Progresso */}
                <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden">
                  <div 
                    className="h-full rounded-full transition-all duration-500"
                    style={{ 
                      width: `${percentage}%`,
                      backgroundColor: color
                    }}
                  ></div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}