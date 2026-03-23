import { useState } from 'react';
import logoImage from '../../assets/logo.png';
import { User, Lock, Loader2 } from 'lucide-react'; // Adicionado Loader2 para feedback visual
import { supabase } from '../../../lib/supabase'; // Importando o cliente que você criou
import { UserData } from '../utils/userData';

type LoginProps = {
  onLogin: (userData: UserData) => void;
  onMasterLogin: (userData: UserData) => void;
  onCooperativaLogin: (cooperativaNome: string, userData: UserData) => void;
  onPALogin: (paNome: string, cooperativaNome: string, userData: UserData) => void;
  onRecuperarSenha: () => void;
};

export function Login({ onLogin, onMasterLogin, onCooperativaLogin, onPALogin, onRecuperarSenha }: LoginProps) {
  const [username, setUsername] = useState(''); // No Supabase, isso geralmente é o e-mail
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    
    try {
      // 1. Tenta autenticar no Supabase
      // Importante: No Supabase, o identificador padrão é o e-mail.
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email: username, 
        password: password,
      });
      
      if (authError) throw authError;

      if (data.user) {
        // 2. Busca os metadados ou perfil do usuário para saber o "tipo" (admin, master, etc)
        // Você pode salvar essas infos no 'user_metadata' do Supabase Auth ou em uma tabela 'profiles'
        const metadata = data.user.user_metadata;
        
        const userData: UserData = {
          id: data.user.id,
          nome: metadata.nome || 'Usuário',
          email: data.user.email || '',
          tipo: metadata.tipo || 'admin', // master, pa, cooperativa, admin
          cooperativa: metadata.cooperativa,
          pa: metadata.pa,
        };

        // 3. Redirecionar baseado no tipo de usuário real do banco
        if (userData.tipo === 'master') {
          onMasterLogin(userData);
        } else if (userData.tipo === 'pa' && userData.pa && userData.cooperativa) {
          onPALogin(userData.pa, userData.cooperativa, userData);
        } else if (userData.tipo === 'cooperativa' && userData.cooperativa) {
          onCooperativaLogin(userData.cooperativa, userData);
        } else {
          onLogin(userData);
        }
      }
    } catch (err: any) {
      console.error("Erro no login:", err.message);
      setError('E-mail ou senha incorretos');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white flex p-4 gap-4 font-sans">
      {/* Painel Esquerdo - Brand */}
      <div className="hidden md:flex relative bg-[#458377] rounded-[16px] flex-[0_0_45%] overflow-hidden flex-col">
        <div className="p-8">
          <img src={logoImage} alt="Hubcoop Logo" className="h-8 w-auto object-contain brightness-0 invert" />
        </div>
      </div>

      {/* Painel Direito - Login Form */}
      <div className="flex-1 flex items-center justify-center">
        <div className="w-full max-w-[480px] px-8">
          <div className="text-center mb-12">
            <h1 className="text-[#1E293B] text-[22px] font-normal mb-3">Bem vindo</h1>
            <p className="text-[#64748B] text-[16px] font-normal">Informe seus dados para continuar</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="username" className="block text-[#475569] text-[14px] mb-2 text-left font-normal">
                E-mail de Acesso
              </label>
              <div className="relative">
                <div className="absolute left-4 top-1/2 -translate-y-1/2">
                  <User className="w-[18px] h-[18px] text-[#94A3B8]" strokeWidth={1.5} />
                </div>
                <input
                  id="username"
                  type="email"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full h-[46px] pl-11 pr-4 border border-[#CBD5E1] rounded-[8px] bg-white focus:outline-none focus:ring-1 focus:ring-[#458377] focus:border-[#458377] text-[#1E293B] text-[15px] transition-colors"
                  placeholder="seu@email.com"
                  required
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-[#475569] text-[14px] mb-2 text-left font-normal">
                Senha
              </label>
              <div className="relative">
                <div className="absolute left-4 top-1/2 -translate-y-1/2">
                  <Lock className="w-[18px] h-[18px] text-[#94A3B8]" strokeWidth={1.5} />
                </div>
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full h-[46px] pl-11 pr-4 border border-[#CBD5E1] rounded-[8px] bg-white focus:outline-none focus:ring-1 focus:ring-[#458377] focus:border-[#458377] text-[#1E293B] text-[15px] transition-colors"
                  required
                />
              </div>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-[8px] text-sm">
                {error}
              </div>
            )}

            <div className="pt-4">
              <button
                type="submit"
                disabled={isLoading}
                className="w-full h-[46px] bg-[#458377] hover:bg-[#386b61] text-white rounded-[8px] transition-colors text-[15px] font-medium flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Autenticando...
                  </>
                ) : (
                  'Acessar'
                )}
              </button>
            </div>
          </form>

          <div className="text-center mt-8">
            <button
              onClick={onRecuperarSenha}
              className="text-[#458377] hover:text-[#386b61] text-[15px] transition-colors font-normal"
            >
              Esqueceu a senha?
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}