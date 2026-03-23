// Lista de todos os PAs (baseados em pontos cardinais)
export const TODOS_PAS = [
  "PA Norte",
  "PA Sul",
  "PA Leste",
  "PA Oeste",
  "PA Nordeste",
  "PA Noroeste",
  "PA Sudeste",
  "PA Sudoeste"
];

// Mapeamento de PAs por Cooperativa
// Todas as cooperativas podem ter todos os 8 PAs
export const PA_POR_COOPERATIVA: Record<string, string[]> = {
  "CoopCred": TODOS_PAS,
  "CredAgro": TODOS_PAS, 
  "CoopTech": TODOS_PAS,
  "CoopAma": TODOS_PAS,
  "Coopsul": TODOS_PAS,
  "CrediVerde": TODOS_PAS
};

// Lista de todas cooperativas
export const TODAS_COOPERATIVAS = [
  "CoopCred",
  "CredAgro", 
  "CoopTech",
  "CoopAma",
  "Coopsul",
  "CrediVerde"
];

// Função para obter PAs de uma cooperativa
export function getPAsPorCooperativa(cooperativa: string): string[] {
  return PA_POR_COOPERATIVA[cooperativa] || TODOS_PAS;
}

// Função para obter a cooperativa de um PA
// Como todos os PAs estão disponíveis para todas as cooperativas,
// essa função retorna undefined (não há mapeamento único)
export function getCooperativaPorPA(pa: string): string | undefined {
  return undefined;
}
