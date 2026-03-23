// Função helper para gerar dados de 12 meses com comparação ano anterior
export const generate12MonthsData = (
  baseValue: number,
  variation: number = 0.1,
  previousYearFactor: number = 0.85
): Array<{ name: string; value: number; previousYear: number }> => {
  const months = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
  
  return months.map((month, index) => {
    // Variação aleatória mas controlada
    const randomVariation = 1 + (Math.random() * variation - variation / 2);
    const seasonalFactor = 1 + Math.sin((index / 12) * Math.PI * 2) * 0.15; // Sazonalidade
    
    const currentValue = Math.round(baseValue * randomVariation * seasonalFactor);
    const previousValue = Math.round(currentValue * previousYearFactor * (1 + (Math.random() * 0.1 - 0.05)));
    
    return {
      name: month,
      value: currentValue,
      previousYear: previousValue
    };
  });
};

// Função para gerar dados com crescimento
export const generate12MonthsGrowth = (
  startValue: number,
  endValue: number,
  previousYearFactor: number = 0.85
): Array<{ name: string; value: number; previousYear: number }> => {
  const months = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
  const increment = (endValue - startValue) / 11;
  
  return months.map((month, index) => {
    const currentValue = Math.round(startValue + (increment * index) + (Math.random() * increment * 0.3 - increment * 0.15));
    const previousValue = Math.round(currentValue * previousYearFactor * (1 + (Math.random() * 0.1 - 0.05)));
    
    return {
      name: month,
      value: currentValue,
      previousYear: previousValue
    };
  });
};

// Função para gerar dados com tendência decrescente
export const generate12MonthsDecline = (
  startValue: number,
  endValue: number,
  previousYearFactor: number = 1.15
): Array<{ name: string; value: number; previousYear: number }> => {
  const months = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
  const decrement = (startValue - endValue) / 11;
  
  return months.map((month, index) => {
    const currentValue = Math.round(startValue - (decrement * index) + (Math.random() * decrement * 0.2 - decrement * 0.1));
    const previousValue = Math.round(currentValue * previousYearFactor * (1 + (Math.random() * 0.1 - 0.05)));
    
    return {
      name: month,
      value: currentValue,
      previousYear: previousValue
    };
  });
};
