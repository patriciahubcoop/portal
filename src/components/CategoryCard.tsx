import { TrendUp, ShieldTick, Setting2, ArrowRight } from 'iconsax-react';

type CategoryCardProps = {
  title: string;
  subtitle: string;
  color: 'green' | 'blue' | 'cyan';
  items: string[];
  onClick: () => void;
};

const colorConfig = {
  green: {
    bg: 'bg-[#428177]',
    iconBg: 'bg-[#428177]',
    border: 'border-[#428177]'
  },
  blue: {
    bg: 'bg-[#4A90E2]',
    iconBg: 'bg-[#4A90E2]',
    border: 'border-[#4A90E2]'
  },
  cyan: {
    bg: 'bg-[#00BCD4]',
    iconBg: 'bg-[#00BCD4]',
    border: 'border-[#00BCD4]'
  }
};

const iconMap = {
  green: TrendUp,
  blue: ShieldTick,
  cyan: Setting2
};

export function CategoryCard({ title, subtitle, color, items, onClick }: CategoryCardProps) {
  const Icon = iconMap[color];
  const colors = colorConfig[color];

  return (
    <div className="bg-white rounded-lg border border-[#E8EDF2] shadow-sm overflow-hidden hover:shadow-md transition-all group cursor-pointer" onClick={onClick}>
      {/* Barra colorida superior */}
      <div className={`h-1.5 ${colors.bg}`} />
      
      <div className="p-6">
        {/* Ícone e Título */}
        <div className="flex items-start gap-4 mb-6">
          <div className={`p-3 rounded-lg ${colors.iconBg} text-white flex-shrink-0`}>
            <Icon className="w-6 h-6" />
          </div>
          <div className="flex-1">
            <h3 className="text-gray-900 mb-2">{title}</h3>
            <p className="text-sm text-gray-600 leading-relaxed">{subtitle}</p>
          </div>
        </div>

        {/* Lista de itens */}
        <ul className="space-y-3 mb-6">
          {items.map((item, index) => (
            <li key={index} className="flex items-center gap-3 text-sm text-gray-700">
              <div className="w-1.5 h-1.5 rounded-full bg-gray-400 flex-shrink-0" />
              <span>{item}</span>
            </li>
          ))}
        </ul>

        {/* Botão de ação */}
        <button className="w-full flex items-center justify-center gap-2 py-2.5 text-sm text-[#428177] hover:text-[#00BCD4] transition-all group-hover:translate-x-1">
          <span>Ver detalhes</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}