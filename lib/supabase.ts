import { createClient } from '@supabase/supabase-js';

// Busca as variáveis de ambiente do arquivo .env.local
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Validação de segurança para te avisar no console se algo estiver errado
if (!supabaseUrl || !supabaseKey) {
  console.error(
    "Erro: Variáveis de ambiente do Supabase não encontradas. Verifique seu arquivo .env.local"
  );
}

// Cria e exporta o cliente único que você usará em todos os componentes
export const supabase = createClient(supabaseUrl, supabaseKey);