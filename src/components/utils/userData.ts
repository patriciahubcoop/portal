// Tipos de usuários
export type UserType = 'admin' | 'master' | 'cooperativa' | 'pa';

// Estrutura de dados do usuário
export type UserData = {
  username: string;
  password: string;
  nomeCompleto: string;
  iniciais: string;
  tipo: UserType;
  cooperativa?: string;
  pa?: string;
};

// Base de dados de usuários
export const USUARIOS: UserData[] = [
  // Usuário Master
  {
    username: 'hubcoop.master',
    password: 'master',
    nomeCompleto: 'Patrícia Holanda',
    iniciais: 'PH',
    tipo: 'master',
  },
  
  // Usuário Admin (Central)
  {
    username: 'patricia.central',
    password: 'credsis',
    nomeCompleto: 'Patrícia Holanda',
    iniciais: 'PH',
    tipo: 'admin',
  },
  
  // Usuários Cooperativa
  {
    username: 'pat.cooperativa',
    password: 'coopetrativa%26credsis*hub00',
    nomeCompleto: 'Patrícia Holanda',
    iniciais: 'PH',
    tipo: 'cooperativa',
    cooperativa: 'CoopCred',
  },
  {
    username: 'credagro',
    password: 'credagro',
    nomeCompleto: 'Roberto Silva',
    iniciais: 'RS',
    tipo: 'cooperativa',
    cooperativa: 'CredAgro',
  },
  {
    username: 'cooptech',
    password: 'cooptech',
    nomeCompleto: 'Mariana Costa',
    iniciais: 'MC',
    tipo: 'cooperativa',
    cooperativa: 'CoopTech',
  },
  {
    username: 'coopama',
    password: 'coopama',
    nomeCompleto: 'José Almeida',
    iniciais: 'JA',
    tipo: 'cooperativa',
    cooperativa: 'CoopAma',
  },
  {
    username: 'coopsul',
    password: 'coopsul',
    nomeCompleto: 'Fernanda Lima',
    iniciais: 'FL',
    tipo: 'cooperativa',
    cooperativa: 'Coopsul',
  },
  {
    username: 'crediverde',
    password: 'crediverde',
    nomeCompleto: 'Paulo Oliveira',
    iniciais: 'PO',
    tipo: 'cooperativa',
    cooperativa: 'CrediVerde',
  },
  
  // Usuários PA (exemplo com alguns PAs)
  {
    username: 'patricia.pa',
    password: 'pa%26credsis*hub00',
    nomeCompleto: 'Patrícia Holanda',
    iniciais: 'PH',
    tipo: 'pa',
    cooperativa: 'CoopCred',
    pa: 'PA Norte',
  },
  {
    username: 'pa-norte',
    password: 'pa-norte',
    nomeCompleto: 'João Ferreira',
    iniciais: 'JF',
    tipo: 'pa',
    cooperativa: 'CoopTech',
    pa: 'PA Norte',
  },
  {
    username: 'pa-sul',
    password: 'pa-sul',
    nomeCompleto: 'Maria Souza',
    iniciais: 'MS',
    tipo: 'pa',
    cooperativa: 'CredAgro',
    pa: 'PA Sul',
  },
  {
    username: 'pa-leste',
    password: 'pa-leste',
    nomeCompleto: 'Ricardo Mendes',
    iniciais: 'RM',
    tipo: 'pa',
    cooperativa: 'CoopAma',
    pa: 'PA Leste',
  },
  {
    username: 'pa-oeste',
    password: 'pa-oeste',
    nomeCompleto: 'Juliana Rodrigues',
    iniciais: 'JR',
    tipo: 'pa',
    cooperativa: 'Coopsul',
    pa: 'PA Oeste',
  },
];

// Função para buscar usuário por username e password
export function autenticarUsuario(username: string, password: string): UserData | null {
  const usuario = USUARIOS.find(
    u => u.username === username && u.password === password
  );
  return usuario || null;
}

// Função para obter iniciais de um nome
export function getIniciais(nomeCompleto: string): string {
  const nomes = nomeCompleto.trim().split(' ');
  if (nomes.length === 1) {
    return nomes[0].substring(0, 2).toUpperCase();
  }
  return (nomes[0][0] + nomes[nomes.length - 1][0]).toUpperCase();
}